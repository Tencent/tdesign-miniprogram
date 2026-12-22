import { Marked } from 'marked';
import StablePrefixLexer, { findStableCut } from '../utils/stable-prefix';

// Jest 26 无法解析 marked 的 ESM 入口，改用同版本的 UMD（CommonJS）构建
jest.mock('marked', () => jest.requireActual('marked/lib/marked.umd.js'));
jest.mock('marked-cjk-friendly/dist/index.js', () => () => ({ tokenizer: {} }));

const OPTIONS = { gfm: true, pedantic: false, breaks: true };
const KEY = JSON.stringify(OPTIONS);

const lexFull = (source) => [...new Marked(OPTIONS).lexer(source)];

/** 按字符逐步追加，模拟流式分片，每一步都与一次性解析比较 */
function streamAndCompare(doc) {
  const lexer = new StablePrefixLexer();
  for (let end = 1; end <= doc.length; end += 1) {
    const text = doc.slice(0, end);
    const split = lexer.lexSplit(text, KEY, (source) => lexFull(source));
    const merged = split ? split.prefix.concat(split.tail) : lexFull(text);
    expect(JSON.stringify(merged)).toBe(JSON.stringify(lexFull(text)));
  }
}

describe('findStableCut', () => {
  it(': cuts after a blank line before a non-empty line at column zero', () => {
    const md = 'para one\n\nnext';
    expect(findStableCut(md)).toBe(md.indexOf('next'));
  });

  it(': does not cut when there is no blank line', () => {
    expect(findStableCut('para one\nnext')).toBe(0);
  });

  it(': does not cut when the tail only contains blank lines', () => {
    expect(findStableCut('para one\n\n')).toBe(0);
  });

  it(': does not cut before a first character that may continue a list', () => {
    expect(findStableCut('- a\n\n2. b')).toBe(0);
    expect(findStableCut('- a\n\n-')).toBe(0);
    expect(findStableCut('- a\n\n1')).toBe(0);
    expect(findStableCut('- a\n\n  indented')).toBe(0);
  });

  it(': cuts before a line starting with a letter', () => {
    const md = '- a\n\nt';
    expect(findStableCut(md)).toBe(md.indexOf('t'));
  });

  it(': ignores blank lines inside a fenced code block', () => {
    const md = '```\ncode\n\nmore\n```\n\ntext';
    expect(findStableCut(md)).toBe(md.indexOf('text'));
    expect(findStableCut('```\ncode\n\nmore')).toBe(0);
  });

  it(': does not cut when reference definitions, HTML blocks or nested fences are present', () => {
    expect(findStableCut('para\n\n[x]: https://a.b\n\ntext')).toBe(0);
    expect(findStableCut('<pre>\n\nx\n</pre>\n\ntext')).toBe(0);
    expect(findStableCut('1. a\n\n    ```js\n    x\n    ```\n\ntext')).toBe(0);
  });
});

describe('StablePrefixLexer', () => {
  it(': lexes the stable prefix once and only the tail on later chunks', () => {
    const lexed = [];
    const lexer = new StablePrefixLexer();
    const spy = (source) => {
      lexed.push(source);
      return lexFull(source);
    };
    const doc = 'a\n\nb\n\nc';
    lexer.lexSplit(doc, KEY, spy);
    lexer.lexSplit(`${doc} d`, KEY, spy);
    expect(lexed).toEqual(['a\n\nb\n\n', 'c', 'c d']);
  });

  it(': discards the cache when options change', () => {
    const lexer = new StablePrefixLexer();
    const doc = 'a\n\nb';
    lexer.lexSplit(doc, KEY, lexFull);
    const other = lexer.lexSplit(doc, 'other-key', lexFull);
    expect(other.prefix.length).toBe(lexFull('a\n\n').length);
  });

  it(': rebuilds the cache when content no longer starts with the cached prefix', () => {
    const lexer = new StablePrefixLexer();
    lexer.lexSplit('a\n\nb', KEY, lexFull);
    const next = lexer.lexSplit('z\n\nq', KEY, lexFull);
    expect(JSON.stringify(next.prefix)).toBe(JSON.stringify(lexFull('z\n\n')));
  });

  it(': returns null when there is no splittable segment', () => {
    expect(new StablePrefixLexer().lexSplit('just text', KEY, lexFull)).toBeNull();
  });
});

describe('streamed result equals one-shot parse', () => {
  const documents = [
    '# 标题\n\n第一段，包含**加粗**与`code`。\n\n第二段 [链接](https://example.com)。',
    '- 第一项\n- 第二项\n\n- 松散列表项\n\n  续行内容\n\n后续段落',
    '1. 步骤一\n\n2. 步骤二\n\n3. 步骤三\n\n结束语',
    '> 引用第一行\n> 引用第二行\n\n引用之后的段落',
    '```js\nconst a = 1;\n\nconst b = 2;\n```\n\n代码之后的文字',
    '| 列 A | 列 B |\n| --- | --- |\n| 1 | 2 |\n\n表格之后',
    '段落\n---\n\n下一段',
    '中文强调 **粗体。**后续文字\n\n第二段',
  ];

  documents.forEach((doc, index) => {
    it(`: document ${index + 1} matches one-shot parse at every chunk`, () => {
      streamAndCompare(doc);
    });
  });
});
