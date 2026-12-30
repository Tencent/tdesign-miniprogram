import path from 'path';
import simulate from 'miniprogram-simulate';

// Jest 26 无法解析 marked 的 ESM 入口，改用同版本的 UMD（CommonJS）构建
jest.mock('marked', () => jest.requireActual('marked/lib/marked.umd.js'));
jest.mock('marked-cjk-friendly/dist/index.js', () => () => ({ tokenizer: {} }));

describe('chat-markdown', () => {
  const ChatMarkdown = load(path.resolve(__dirname, '../chat-markdown'));

  const render = (data = {}) => {
    const id = simulate.load({
      template: `<t-chat-markdown
        class="markdown"
        content="{{content}}"
        options="{{options}}"
        streaming="{{streaming}}"
      />`,
      data,
      usingComponents: {
        't-chat-markdown': ChatMarkdown,
      },
    });
    const comp = simulate.render(id);
    comp.attach(document.createElement('parent-wrapper'));
    return comp;
  };

  const getNodes = (comp) => comp.querySelector('.markdown').data.nodes;
  const getBlockTypes = (comp) =>
    getNodes(comp)
      .map((node) => node.type)
      .filter((type) => type !== 'space');

  const findTailToken = (tokens) => {
    for (let i = tokens.length - 1; i >= 0; i -= 1) {
      const token = tokens[i];
      if (token.isTail) return token;
      const children = [
        ...(token.tokens || []),
        ...(token.items || []).flatMap((item) => item.tokens || []),
        ...(token.rows || []).flatMap((row) => row.flatMap((cell) => cell.tokens || [])),
      ];
      const matched = children.length ? findTailToken(children) : null;
      if (matched) return matched;
    }
    return null;
  };

  describe('props', () => {
    it(': content renders markdown into block and inline nodes', () => {
      const comp = render({ content: '# Title\n\n**bold** and `code`\n\n- item' });

      expect(getBlockTypes(comp)).toEqual(['heading', 'paragraph', 'list']);
      expect(getNodes(comp)[0].depth).toBe(1);
      expect(getNodes(comp)[2].tokens.map((token) => token.type)).toEqual(['strong', 'text', 'codespan']);
    });

    it(': content re-parses when updated', async () => {
      const comp = render({ content: 'first' });
      expect(getNodes(comp)[0].tokens[0].raw).toBe('first');

      comp.setData({ content: 'second' });
      await simulate.sleep(10);
      expect(getNodes(comp)[0].tokens[0].raw).toBe('second');
    });

    it(': options controls GFM table parsing', () => {
      const table = '| a | b |\n| --- | --- |\n| 1 | 2 |';

      expect(getBlockTypes(render({ content: table }))).toEqual(['table']);
      // 显式传入 options 时缺省的 gfm 视为关闭，表格不解析
      expect(getBlockTypes(render({ content: table, options: { gfm: false } }))).toEqual(['paragraph']);
    });

    it(': GFM tasks render as ordinary list items without task markers', () => {
      const content = '✅ 任务列表：\n\n- [ ] 未完成任务\n- [x] 已完成任务';
      const comp = render({ content });
      const { textContent } = comp.querySelector('.markdown').dom;

      expect(getBlockTypes(comp)).toEqual(['paragraph', 'list']);
      expect(textContent).toContain('未完成任务');
      expect(textContent).toContain('已完成任务');
      expect(textContent).not.toMatch(/\[[ x]\]/);
    });

    it(': keeps literal task markers when GFM is disabled', () => {
      const comp = render({ content: '- [ ] 未完成任务\n- [x] 已完成任务', options: { gfm: false } });
      const { textContent } = comp.querySelector('.markdown').dom;

      expect(textContent).toContain('[ ] 未完成任务');
      expect(textContent).toContain('[x] 已完成任务');
    });

    it(': fixes inline code nested inside emphasis', () => {
      const comp = render({ content: 'a**`code`**' });
      const { tokens } = getNodes(comp)[0];

      expect(tokens.map((token) => token.type)).toEqual(['text', 'strong']);
      expect(tokens[1].tokens[0]).toEqual({ type: 'codespan', raw: '`code`', text: 'code' });
    });
  });

  describe('streaming', () => {
    it(': tail injects the cursor into the last visible node', () => {
      const comp = render({ content: 'text `code`', streaming: { hasNextChunk: true, tail: true } });

      expect(findTailToken(getNodes(comp))).toMatchObject({ type: 'codespan', tailContent: '▋' });
    });

    it(': removes the cursor and restores full content when hasNextChunk ends', async () => {
      const content = 'first\n\nsecond';
      const comp = render({ content, streaming: { hasNextChunk: true, tail: true } });
      expect(findTailToken(getNodes(comp))).toBeTruthy();

      comp.setData({ streaming: { hasNextChunk: false } });
      await simulate.sleep(10);

      expect(findTailToken(getNodes(comp))).toBeNull();
      expect(getNodes(comp)).toEqual(getNodes(render({ content })));
    });

    it(': completeSyntax completes unclosed link only when enabled', () => {
      const content = 'see [link';
      const withoutCompletion = render({ content, streaming: { hasNextChunk: true } });
      expect(JSON.stringify(getNodes(withoutCompletion))).toContain('[link');

      const withCompletion = render({ content, streaming: { hasNextChunk: true, completeSyntax: true } });
      expect(getNodes(withCompletion)[0].tokens).toEqual([
        { type: 'text', raw: 'see ', text: 'see ', escaped: false },
        {
          type: 'link',
          raw: '[link]()',
          href: '',
          title: null,
          text: 'link',
          tokens: [{ type: 'text', raw: 'link', text: 'link', escaped: false }],
        },
      ]);
    });

    it(': chunked content matches the one-shot parse result', async () => {
      const content = 'first **bold**.\n\nsecond `code`';
      const comp = render({ content: '', streaming: { hasNextChunk: true } });

      ['first **bold**', 'first **bold**.\n\n', content].forEach((chunk) => {
        comp.setData({ content: chunk });
      });
      await simulate.sleep(10);

      expect(getNodes(comp)).toEqual(getNodes(render({ content })));
    });
  });
});
