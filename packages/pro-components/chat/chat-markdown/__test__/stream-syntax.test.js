import completeUnclosedInlineSyntax from '../utils/stream-syntax';

describe('completeUnclosedInlineSyntax', () => {
  describe('links', () => {
    it.each([
      ['[text', '[text]()'],
      ['[text]', '[text]()'],
      ['[text](url', '[text](url)'],
    ])(': completes unclosed link %p', (source, expected) => {
      expect(completeUnclosedInlineSyntax(source)).toBe(expected);
    });
  });

  describe('images', () => {
    it.each(['![alt', '![alt]', '![alt](url', '![alt][ref'])(': hides unfinished image %p', (source) => {
      expect(completeUnclosedInlineSyntax(source)).toBe('');
    });

    it.each([
      ['!', ''],
      ['text !', 'text '],
      ['你好!', '你好!'],
    ])(': distinguishes image opener from a plain exclamation mark %p', (source, expected) => {
      expect(completeUnclosedInlineSyntax(source)).toBe(expected);
    });
  });

  describe('escapes and inline code', () => {
    it.each([String.raw`\[literal`, String.raw`\![alt`, String.raw`\!`])(
      ': leaves escaped syntax untouched %p',
      (source) => {
        expect(completeUnclosedInlineSyntax(source)).toBe(source);
      },
    );

    it.each(['`!`', '`[text`', '`![alt`', '``**code``'])(': leaves syntax inside code spans untouched %p', (source) => {
      expect(completeUnclosedInlineSyntax(source)).toBe(source);
    });

    it(': ignores backticks inside a closed code fence', () => {
      const source = ['```js', 'const value = `code`;', '```', 'plain text'].join('\n');
      expect(completeUnclosedInlineSyntax(source)).toBe(source);
    });
  });

  describe('inline code completion', () => {
    it.each([
      ['`code', '`code`'],
      ['``code', '``code``'],
      ['``code`', '``code``'],
      ['`code``', '`code`` `'],
    ])(': completes code span with matching backtick length %p', (source, expected) => {
      expect(completeUnclosedInlineSyntax(source)).toBe(expected);
    });
  });

  describe('emphasis', () => {
    it.each([
      ['文字**加粗', '文字**加粗**'],
      ['文字*斜体', '文字*斜体*'],
      ['***加粗斜体', '***加粗斜体***'],
      ['**加粗*', '**加粗**'],
      ['中文**粗体。**后续**', '中文**粗体。**后续'],
    ])(': completes unclosed emphasis %p', (source, expected) => {
      expect(completeUnclosedInlineSyntax(source)).toBe(expected);
    });

    it.each([
      ['**', ''],
      ['文字**', '文字'],
    ])(': hides emphasis that only has an opener %p', (source, expected) => {
      expect(completeUnclosedInlineSyntax(source)).toBe(expected);
    });

    it.each([String.raw`文字\*\*加粗`, '文字~~删除'])(
      ': leaves escaped asterisks and strikethrough untouched %p',
      (source) => {
        expect(completeUnclosedInlineSyntax(source)).toBe(source);
      },
    );
  });

  describe('complete syntax', () => {
    it.each([
      ['[inline](https://example.com)', {}],
      ['![inline](https://example.com/image.png)', {}],
      ['[id]', { id: { href: 'https://example.com' } }],
      ['![id]', { id: { href: 'https://example.com/image.png' } }],
      ['[text][id]', { id: { href: 'https://example.com' } }],
      ['![alt][id]', { id: { href: 'https://example.com/image.png' } }],
      ['[text][pending]', {}],
      ['![alt][pending]', {}],
    ])(': keeps complete or resolved reference syntax %p', (source, links) => {
      expect(completeUnclosedInlineSyntax(source, links)).toBe(source);
    });
  });
});
