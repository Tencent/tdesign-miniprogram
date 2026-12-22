/**
 * 流式稳定前缀缓存。
 *
 * 流式输出时每个分片都会让整段 markdown 重新 lex，长文本下开销随长度线性增长。
 * 本模块把已经"确定闭合"的前缀切出来只解析一次，之后每次只解析尾部并与缓存拼接。
 *
 * 切分点必须满足：切分后两段分别解析再拼接，与整段一次性解析的结果一致。
 * 因此只在下列情况切分，其余一律返回 0（不切分，走完整解析）：
 * - 切分位置前是空行，且位于代码围栏之外；
 * - 空行之后的第一个非空行顶格、且首字符不会延续列表 / 引用 / 缩进块（数字、- + * > [ < 与空白）；
 *   这些首字符在流式阶段可能还未输完（如 "1" 之后才是 "1."），切分会不稳定，因此排除；
 * - 整段文本不含会跨空行的结构：HTML 原始块（pre / script / style / textarea / 注释）、
 *   引用式定义 `[x]: url`（会影响全文的链接解析）、缩进 4 格以上的代码围栏（列表内代码块）。
 */

const UNSAFE_CROSS_BLANK = /<(pre|script|style|textarea)(\s|>|$)|<!--/i;
const REFERENCE_DEFINITION = /^ {0,3}\[[^\]\n]+\]:/m;
const DEEP_INDENTED_FENCE = /^[ \t]{4,}(`{3,}|~{3,})/m;
const FENCE_OPEN = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const FENCE_CLOSE = /^ {0,3}(`{3,}|~{3,})[ \t]*$/;
const BLANK_LINE = /^[ \t]*$/;
const AMBIGUOUS_BLOCK_START = /^[\d\-+*>[<\s]/;

/**
 * 返回可安全切分的位置（切分点为一个顶格非空行的行首）；不存在时返回 0。
 * 切分点之前的内容 = 一组已闭合的块，之后的内容 = 尾部。
 */
export function findStableCut(markdown: string): number {
  if (UNSAFE_CROSS_BLANK.test(markdown) || REFERENCE_DEFINITION.test(markdown) || DEEP_INDENTED_FENCE.test(markdown)) {
    return 0;
  }

  let cut = 0;
  let inFence = false;
  let fenceChar = '';
  let fenceLength = 0;
  let sawBlank = false;
  let lineStart = 0;
  const { length } = markdown;

  while (lineStart < length) {
    const newline = markdown.indexOf('\n', lineStart);
    const lineEnd = newline === -1 ? length : newline;
    const line = markdown.slice(lineStart, lineEnd);

    if (inFence) {
      const close = line.match(FENCE_CLOSE);
      if (close?.[1].startsWith(fenceChar) && close[1].length >= fenceLength) inFence = false;
      sawBlank = false;
    } else if (BLANK_LINE.test(line)) {
      sawBlank = true;
    } else {
      if (sawBlank && !AMBIGUOUS_BLOCK_START.test(line)) cut = lineStart;
      sawBlank = false;

      const open = line.match(FENCE_OPEN);
      // 反引号围栏的信息串不能含反引号，否则是行内代码而非围栏
      if (open && (open[1].startsWith('~') || !open[2].includes('`'))) {
        const [, marker] = open;
        inFence = true;
        [fenceChar] = marker;
        fenceLength = marker.length;
      }
    }

    if (newline === -1) break;
    lineStart = newline + 1;
  }

  return cut;
}

export interface StableLexResult<T> {
  /** 稳定前缀的 tokens（跨调用复用，调用方不应修改） */
  prefix: T[];
  /** 尾部 tokens（每次新解析，可安全修改） */
  tail: T[];
}

interface StableCacheEntry<T> {
  key: string;
  text: string;
  cut: number;
  tokens: T[];
}

/**
 * 增量词法分析器。`key` 用于区分解析配置，配置变化时丢弃缓存。
 * 返回 null 表示当前文本无可用稳定段，调用方应走完整解析。
 */
export default class StablePrefixLexer<T = any> {
  private cache: StableCacheEntry<T> | null = null;

  reset() {
    this.cache = null;
  }

  lexSplit(markdown: string, key: string, lex: (source: string) => T[]): StableLexResult<T> | null {
    const cut = findStableCut(markdown);
    if (cut === 0) {
      this.reset();
      return null;
    }

    let { cache } = this;
    if (!cache || cache.key !== key || cut < cache.cut || !markdown.startsWith(cache.text)) {
      cache = { key, text: '', cut: 0, tokens: [] };
    }
    if (cut > cache.cut) {
      // 切分点之间的文本同样以顶格空行边界相接，可单独解析后拼接
      cache = {
        key,
        text: markdown.slice(0, cut),
        cut,
        tokens: cache.tokens.concat(lex(markdown.slice(cache.cut, cut))),
      };
    }
    this.cache = cache;

    return { prefix: cache.tokens, tail: lex(markdown.slice(cut)) };
  }
}
