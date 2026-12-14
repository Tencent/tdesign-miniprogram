import lexMarkdown from '../utils/marked-lexer';

// Jest 26 无法解析 marked 的 ESM 入口，改用同版本的 UMD（CommonJS）构建
jest.mock('marked', () => jest.requireActual('marked/lib/marked.umd.js'));
jest.mock('marked-cjk-friendly/dist/index.js', () => () => ({
  tokenizer: {
    emStrong(src) {
      const match = /^\*\*(.+?)\*\*/.exec(src);
      if (!match) return undefined;
      return { type: 'strong', raw: match[0], text: 'CJK', tokens: [{ type: 'text', raw: 'CJK', text: 'CJK' }] };
    },
  },
}));

const SOURCE = '**a**';
const TABLE = '| a | b |\n|---|---|\n| 1 | 2 |';

const createStrongTokenizer = (text) => ({
  emStrong(src) {
    const match = /^\*\*(.+?)\*\*/.exec(src);
    if (!match) return undefined;
    return { type: 'strong', raw: match[0], text, tokens: [{ type: 'text', raw: text, text }] };
  },
});

const firstStrongText = (tokens) => tokens[0].tokens.find((token) => token.type === 'strong').text;

describe('marked-lexer', () => {
  it(': enables the CJK friendly extension by default', () => {
    expect(firstStrongText(lexMarkdown(SOURCE, { gfm: true }))).toBe('CJK');
  });

  it(': does not register the CJK extension when cjkFriendly is false', () => {
    expect(firstStrongText(lexMarkdown(SOURCE, { gfm: true, cjkFriendly: false }))).toBe('a');
  });

  it(': lets a caller-provided tokenizer override the CJK extension', () => {
    expect(firstStrongText(lexMarkdown(SOURCE, { tokenizer: createStrongTokenizer('USER') }))).toBe('USER');
  });

  it(': uses an isolated Marked instance per call so user extensions do not leak', () => {
    lexMarkdown(SOURCE, { tokenizer: createStrongTokenizer('USER') });
    expect(firstStrongText(lexMarkdown(SOURCE))).toBe('CJK');
  });

  it(': keeps marked defaults (GFM table) when options are omitted', () => {
    expect(lexMarkdown(TABLE).map((token) => token.type)).toEqual(['table']);
  });

  it(': treats omitted gfm as false when partial options are passed', () => {
    expect(lexMarkdown(TABLE, { breaks: true }).map((token) => token.type)).toEqual(['paragraph']);
  });
});
