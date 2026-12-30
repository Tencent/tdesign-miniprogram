import { injectTailToTokens, resolveTailContent } from '../utils/tail-cursor';

describe('resolveTailContent', () => {
  it(': returns null when tail is disabled or false', () => {
    expect(resolveTailContent()).toBeNull();
    expect(resolveTailContent(false)).toBeNull();
  });

  it(': uses the default cursor or a custom content', () => {
    expect(resolveTailContent(true)).toBe('▋');
    expect(resolveTailContent({ content: '' })).toBe('▋');
    expect(resolveTailContent({ content: '...' })).toBe('...');
  });
});

describe('injectTailToTokens', () => {
  it(': marks the last visible inline code', () => {
    const tokens = [
      { type: 'text', raw: 'prefix ', text: 'prefix ' },
      { type: 'codespan', raw: '`code`', text: 'code' },
    ];

    expect(injectTailToTokens(tokens, '...')).toBe(true);
    expect(tokens).toEqual([
      { type: 'text', raw: 'prefix ', text: 'prefix ' },
      { type: 'codespan', raw: '`code`', text: 'code', isTail: true, tailContent: '...' },
    ]);
  });

  it(': skips trailing whitespace-only text', () => {
    const tokens = [
      { type: 'text', raw: 'content', text: 'content' },
      { type: 'text', raw: '  ', text: '  ' },
    ];

    expect(injectTailToTokens(tokens, '...')).toBe(true);
    expect(tokens[0]).toMatchObject({ isTail: true, tailContent: '...' });
    expect(tokens[1].isTail).toBeUndefined();
  });

  it(': descends into text wrapper nodes and marks the rendered child', () => {
    const tokens = [
      {
        type: 'text',
        raw: 'item',
        text: 'item',
        tokens: [{ type: 'text', raw: 'item', text: 'item' }],
      },
    ];

    expect(injectTailToTokens(tokens, '...')).toBe(true);
    expect(tokens[0].isTail).toBeUndefined();
    expect(tokens[0].tokens[0]).toMatchObject({ isTail: true, tailContent: '...' });
  });

  it(': descends into list item tokens', () => {
    const tokens = [
      {
        type: 'list',
        items: [
          { type: 'list_item', tokens: [{ type: 'text', raw: 'first', text: 'first' }] },
          { type: 'list_item', tokens: [{ type: 'text', raw: 'last', text: 'last' }] },
        ],
      },
    ];

    expect(injectTailToTokens(tokens, '...')).toBe(true);
    expect(tokens[0].items[0].tokens[0].isTail).toBeUndefined();
    expect(tokens[0].items[1].tokens[0]).toMatchObject({ isTail: true, tailContent: '...' });
  });

  it(': descends into the last table cell', () => {
    const cell = (text) => ({ text, tokens: [{ type: 'text', raw: text, text }] });
    const tokens = [
      {
        type: 'table',
        header: [cell('h1'), cell('h2')],
        rows: [[cell('a1'), cell('a2')]],
      },
    ];

    expect(injectTailToTokens(tokens, '...')).toBe(true);
    expect(tokens[0].rows[0][1].tokens[0]).toMatchObject({ isTail: true, tailContent: '...' });
    expect(tokens[0].header[1].tokens[0].isTail).toBeUndefined();
  });

  it(': marks a code block as a leaf node directly', () => {
    const tokens = [{ type: 'code', raw: 'code', text: 'code' }];

    expect(injectTailToTokens(tokens, '...')).toBe(true);
    expect(tokens[0]).toEqual({ type: 'code', raw: 'code', text: 'code', isTail: true, tailContent: '...' });
  });

  it(': does not mark anything when there is no visible content', () => {
    expect(injectTailToTokens([], '...')).toBe(false);
    expect(injectTailToTokens([{ type: 'space', raw: '\n\n' }], '...')).toBe(false);

    const tokens = [{ type: 'text', raw: '', text: '' }];
    expect(injectTailToTokens(tokens, '...')).toBe(false);
    expect(tokens[0].isTail).toBeUndefined();
  });
});
