import { hasLeakedInlineFormatting, maskInlineCodes, restoreMaskedInlineCodes } from '../utils/marked-fallback';

const codespan = (text) => ({ type: 'codespan', raw: `\`${text}\``, text });

describe('maskInlineCodes', () => {
  it(': replaces paired inline code with placeholders', () => {
    const { source, masks } = maskInlineCodes('a`b`c');

    expect(masks).toHaveLength(1);
    expect(masks[0]).toMatchObject({ raw: '`b`', text: 'b' });
    expect(source).toBe(`a${masks[0].marker}c`);
  });

  it(': uses distinct placeholders for multiple inline codes', () => {
    const { source, masks } = maskInlineCodes('`a` `b`');

    expect(masks.map((mask) => mask.raw)).toEqual(['`a`', '`b`']);
    expect(source).toBe(`${masks[0].marker} ${masks[1].marker}`);
  });

  it(': normalizes multi-line and space-padded code content', () => {
    expect(maskInlineCodes('`  a\nb  `').masks[0].text).toBe(' a b ');
  });

  it.each(['```js\nconst a = `b`;\n```', String.raw`a\`b\`c`, 'a`b'])(
    ': skips code fences, escapes and unclosed backticks %p',
    (markdown) => {
      expect(maskInlineCodes(markdown)).toEqual({ source: markdown, masks: [] });
    },
  );
});

describe('restoreMaskedInlineCodes', () => {
  it(': restores placeholders into text and codespan nodes', () => {
    const { source, masks } = maskInlineCodes('a`b`c');
    const tokens = [{ type: 'text', raw: source, text: source }];

    restoreMaskedInlineCodes(tokens, masks);

    expect(tokens).toEqual([
      { type: 'text', raw: 'a', text: 'a' },
      { type: 'codespan', raw: '`b`', text: 'b' },
      { type: 'text', raw: 'c', text: 'c' },
    ]);
  });

  it(': keeps the tail marker on the last restored node', () => {
    const { source, masks } = maskInlineCodes('a`b`c');
    const tokens = [{ type: 'text', raw: source, text: source, isTail: true, tailContent: '▋' }];

    restoreMaskedInlineCodes(tokens, masks);

    expect(tokens[2]).toMatchObject({ type: 'text', raw: 'c', isTail: true, tailContent: '▋' });
    expect(tokens[0].isTail).toBeUndefined();
  });

  it(': restores raw and text on other node types', () => {
    const { masks } = maskInlineCodes('`b`');
    const tokens = [{ type: 'strong', raw: 'x`b`y', text: 'x`b`y' }];

    restoreMaskedInlineCodes(tokens, masks);

    expect(tokens[0]).toEqual({ type: 'strong', raw: 'x`b`y', text: 'x`b`y' });
  });

  it(': restores placeholders nested inside table cells', () => {
    const { masks } = maskInlineCodes('`b`');
    const tokens = [
      {
        type: 'table',
        header: [{ tokens: [{ type: 'text', raw: masks[0].marker, text: masks[0].marker }] }],
        rows: [],
      },
    ];

    restoreMaskedInlineCodes(tokens, masks);

    expect(tokens[0].header[0].tokens).toEqual([{ type: 'codespan', raw: '`b`', text: 'b' }]);
  });
});

describe('hasLeakedInlineFormatting', () => {
  const leaked = [{ type: 'text', raw: 'a~~b~~', text: 'a~~b~~' }, codespan('c')];

  it(': detects unparsed formatting next to inline code on the same level', () => {
    expect(hasLeakedInlineFormatting(leaked)).toBe(true);
  });

  it(': does not treat leftover formatting as a leak when there is no inline code', () => {
    expect(hasLeakedInlineFormatting([{ type: 'text', raw: 'a**', text: 'a**' }])).toBe(false);
  });

  it.each([
    ['child tokens', [{ type: 'paragraph', tokens: leaked }]],
    ['list items', [{ type: 'list', items: [{ type: 'list_item', tokens: leaked }] }]],
    ['table cells', [{ type: 'table', header: [{ tokens: leaked }], rows: [] }]],
  ])(': recursively checks %s', (_, tokens) => {
    expect(hasLeakedInlineFormatting(tokens)).toBe(true);
  });

  it(': does not treat correctly parsed formatting as a leak', () => {
    expect(
      hasLeakedInlineFormatting([
        {
          type: 'paragraph',
          tokens: [
            { type: 'text', raw: 'a', text: 'a' },
            { type: 'strong', raw: '**b**', text: 'b', tokens: [{ type: 'text', raw: 'b', text: 'b' }] },
            codespan('c'),
          ],
        },
      ]),
    ).toBe(false);
  });
});
