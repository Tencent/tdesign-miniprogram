import { Marked } from 'marked';
import markedCjkFriendly from 'marked-cjk-friendly';

let cjkExtensionResolved = false;
let cjkExtension;

// CJK 强调扩展：中文标点紧邻 ** 时 CommonMark 无法闭合，流式输出会闪烁。加载失败时回退 marked 内置行为。
function getCjkFriendlyExtension() {
  if (cjkExtensionResolved) return cjkExtension;
  cjkExtensionResolved = true;

  let tokenizer;
  try {
    tokenizer = markedCjkFriendly().tokenizer;
  } catch (_error) {
    return undefined;
  }
  if (!tokenizer) return undefined;

  const safeTokenizer = {};
  Object.keys(tokenizer).forEach((name) => {
    const tokenize = tokenizer[name];
    // 返回 false 交回 marked 内置实现；抛错会中断整篇解析
    safeTokenizer[name] = function safeTokenize(...args) {
      try {
        return tokenize.apply(this, args);
      } catch (_error) {
        return false;
      }
    };
  });
  cjkExtension = { tokenizer: safeTokenizer };
  return cjkExtension;
}

// 传 options 时缺省 gfm/breaks/pedantic 为 false，避免 { breaks: true } 这类部分配置被动开启 GFM 表格
const LEGACY_LEXER_DEFAULTS = { gfm: false, breaks: false, pedantic: false };

// CJK 扩展先注册，调用方才可覆盖它（marked 后注册的 tokenizer 先执行）；new Marked() 不接受 undefined 参数
export function lexMarkdown(source, options) {
  const { cjkFriendly = true, ...markedOptions } = options ?? {};
  const extensions = [];
  const cjk = cjkFriendly === false ? undefined : getCjkFriendlyExtension();
  if (cjk) extensions.push(cjk);
  if (options) extensions.push({ ...LEGACY_LEXER_DEFAULTS, ...markedOptions });
  return new Marked(...extensions).lexer(source);
}
