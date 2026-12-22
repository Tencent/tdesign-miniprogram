import { Marked, type MarkedExtension, type TokensList } from 'marked';
import markedCjkFriendly from 'marked-cjk-friendly/dist/index.js';

type Tokenize = (...args: unknown[]) => unknown;

let cjkExtensionResolved = false;
let cjkExtension: MarkedExtension | undefined;

/**
 * CJK 友好的强调扩展：CommonMark 下中文标点紧邻 `**` 时无法闭合，流式输出时会在加粗与字面量之间闪烁。
 * 失败时退化为 marked 内置行为：工厂抛错则不注册；tokenizer 抛错则返回 false，交回内置实现。
 */
function getCjkFriendlyExtension(): MarkedExtension | undefined {
  if (cjkExtensionResolved) return cjkExtension;
  cjkExtensionResolved = true;

  let tokenizer: Record<string, Tokenize> | undefined;
  try {
    tokenizer = markedCjkFriendly().tokenizer as Record<string, Tokenize> | undefined;
  } catch (_error) {
    return undefined;
  }
  if (!tokenizer) return undefined;

  const safeTokenizer: Record<string, Tokenize> = {};
  Object.keys(tokenizer).forEach((name) => {
    const tokenize = tokenizer[name];
    safeTokenizer[name] = function safeTokenize(this: unknown, ...args: unknown[]) {
      try {
        return tokenize.apply(this, args);
      } catch (_error) {
        return false;
      }
    };
  });
  cjkExtension = { tokenizer: safeTokenizer } as MarkedExtension;
  return cjkExtension;
}

export interface LexMarkdownOptions extends Record<string, unknown> {
  /** 是否启用 CJK 友好强调，默认 true；仅作用于本组件，不传给 marked */
  cjkFriendly?: boolean;
}

/**
 * 传入 options 时，缺省的 gfm / breaks / pedantic 视为 false，与旧版 `new Lexer(options)` 保持一致；
 * 未传 options 时沿用 marked 默认值。否则 `{ breaks: true }` 这类部分配置会被动开启 GFM 表格等语法。
 */
const LEGACY_LEXER_DEFAULTS = { gfm: false, breaks: false, pedantic: false };

/**
 * 使用 CJK 友好扩展对 Markdown 源码做词法分析。
 * 注册顺序：marked 的 use() 中后注册的 tokenizer 先执行、返回 false 才回退，
 * 因此 CJK 扩展先注册，保证调用方传入的 tokenizer / extensions 能覆盖它。
 * 注意：`new Marked()` 不接受 undefined 参数，因此只传入有效的参数。
 */
export default function lexMarkdown(source: string, options?: LexMarkdownOptions): TokensList {
  const { cjkFriendly = true, ...markedOptions }: LexMarkdownOptions = options ?? {};
  const extensions: MarkedExtension[] = [];
  const cjk = cjkFriendly === false ? undefined : getCjkFriendlyExtension();
  if (cjk) extensions.push(cjk);
  if (options) extensions.push({ ...LEGACY_LEXER_DEFAULTS, ...markedOptions } as MarkedExtension);
  return new Marked(...extensions).lexer(source);
}
