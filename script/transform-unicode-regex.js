/**
 * 构建期把 ES2018 Unicode 属性转义（\p{L} 等）展开为显式码点区间。
 *
 * 部分安卓微信基础库不支持属性转义，加载 marked 时抛 SyntaxError，整条 require 链断开导致组件注册失败
 * （#4694 / #4740）。用 regexpu-core，保证逐码点等价；展开结果保留 u 标志。
 * 仅构建期使用，不进产物。
 */
const fs = require('fs');
const path = require('path');
const { Transform } = require('stream');

const rewritePattern = require('regexpu-core');

const UNICODE_PROPERTY_ESCAPE = /\\[pP]\{[A-Za-z_]+\}/;
// 限定左界，避免从每个 `/` 起尝试匹配：sourceMappingURL 注释里的 `../` 会触发回溯爆炸（实测单文件 22s）
const REGEX_LITERAL = /(?:^|(?<=[=:(,;[{ ]))(\/(?:\\\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n])+?\/)([dgimsuvy]+)/gm;
const REGEXPU_OPTIONS = { unicodePropertyEscapes: 'transform' };

/**
 * 转义展开结果中的 `/`，避免提前结束正则字面量。
 * regexpu 会生成 `[!-/:-@...]` 这类含 `/` 的区间，字面量形式必须先转义。
 * @param {string} pattern 展开后的正则体
 * @returns {string} 可安全嵌入字面量的正则体
 */
function escapeSlashes(pattern) {
  let output = '';
  let backslashRun = 0;
  for (let i = 0; i < pattern.length; i += 1) {
    const char = pattern[i];
    if (char === '\\') {
      output += char;
      backslashRun += 1;
    } else {
      output += char === '/' && backslashRun % 2 === 0 ? '\\/' : char;
      backslashRun = 0;
    }
  }
  return output;
}

// 字符串/模板字符串中的形式 "\\p{X}"（运行时为 \p{X}）
const STRING_FORM_ESCAPE = /\\\\([pP])\{([A-Za-z_]+)\}/g;
const classBodyCache = new Map();

/**
 * 生成 ASCII 转义文本，运行时为 \uXXXX 或 \u{X}。
 * @param {number} cp 码点
 * @returns {string} 源码中的转义写法
 */
function codePointEscape(cp) {
  const hex = cp.toString(16).toUpperCase();
  return cp > 0xffff ? `\\\\u{${hex}}` : `\\\\u${hex.padStart(4, '0')}`;
}

/**
 * 生成属性对应的字符类内容（不含外层方括号），用于嵌入已有字符类。
 * 区间由 Node 自身 \p{X} 逐码点探测得到，结果按名字缓存。
 * @param {string} name 属性名，如 L / N / Pi
 * @returns {string} 字符类内容
 */
function propertyClassBody(name) {
  if (classBodyCache.has(name)) return classBodyCache.get(name);
  const probe = new RegExp(`^\\p{${name}}$`, 'u');
  const parts = [];
  let start = -1;
  let prev = -1;
  const flush = () => {
    if (start < 0) return;
    parts.push(start === prev ? codePointEscape(start) : `${codePointEscape(start)}-${codePointEscape(prev)}`);
    start = -1;
  };
  for (let cp = 0; cp <= 0x10ffff; cp += 1) {
    const surrogate = cp >= 0xd800 && cp <= 0xdfff;
    if (!surrogate && probe.test(String.fromCodePoint(cp))) {
      if (start < 0) start = cp;
      prev = cp;
    } else {
      flush();
    }
  }
  flush();
  const body = parts.join('');
  classBodyCache.set(name, body);
  return body;
}

/**
 * 把字符串形式的属性转义替换为字符类内容，只处理字符类中的 \p{X}。
 * @param {string} source 源码
 * @returns {string} 替换后的源码
 */
function expandStringForms(source) {
  return source.replace(STRING_FORM_ESCAPE, (match, kind, name) => {
    if (kind === 'P') {
      throw new Error(`[transform-unicode-regex] 暂不支持字符串形式的否定属性 \\\\P{${name}}`);
    }
    return propertyClassBody(name);
  });
}

/**
 * 展开源码中的属性转义：带 u 标志的正则字面量交给 regexpu-core，字符串形式替换为字符类内容。
 * @param {string} source 源码
 * @param {string} [filePath] 仅用于错误信息
 * @returns {string} 展开后的源码
 */
function expandSource(source, filePath = '<inline>') {
  if (!UNICODE_PROPERTY_ESCAPE.test(source)) return source;

  const withStringForms = expandStringForms(source);
  const output = withStringForms.replace(REGEX_LITERAL, (match, literal, flags) => {
    const body = literal.slice(1, -1);
    if (!flags.includes('u') || !UNICODE_PROPERTY_ESCAPE.test(body)) return match;
    const expanded = rewritePattern(body, 'u', REGEXPU_OPTIONS);
    return match.replace(literal, `/${escapeSlashes(expanded)}/`);
  });

  const leftover = output.match(UNICODE_PROPERTY_ESCAPE);
  if (leftover) {
    throw new Error(
      `[transform-unicode-regex] 未能展开全部 Unicode 属性转义（${leftover[0]}）: ${filePath}\n` +
        '请确认该属性转义位于带 u 标志的正则字面量或字符类中。',
    );
  }
  return output;
}

/**
 * 就地展开单个文件。
 * @param {string} filePath
 * @returns {boolean} 是否发生了改写
 */
function transformFile(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
  if (!UNICODE_PROPERTY_ESCAPE.test(source)) return false;
  const output = expandSource(source, filePath);
  if (output === source) return false;
  fs.writeFileSync(filePath, output);
  return true;
}

/**
 * gulp 插件：对象模式流，逐文件展开。
 * @returns {import('stream').Transform} gulp 插件流
 */
function transformUnicodeRegex() {
  return new Transform({
    objectMode: true,
    transform(file, enc, callback) {
      if (file.isNull() || !file.isBuffer()) {
        callback(null, file);
        return;
      }
      try {
        const source = file.contents.toString('utf8');
        if (!UNICODE_PROPERTY_ESCAPE.test(source)) {
          callback(null, file);
          return;
        }
        const output = expandSource(source, file.path);
        if (output !== source) {
          file.contents = Buffer.from(output, 'utf8');
          console.log(`[transform-unicode-regex] 已展开 ${path.basename(file.path)}`);
        }
        callback(null, file);
      } catch (error) {
        callback(error);
      }
    },
  });
}

/**
 * 递归收集目录下的 js/mjs/cjs 文件。
 * @param {string} target 文件或目录
 * @param {string[]} files 累积结果
 * @returns {string[]} 文件列表
 */
function walk(target, files) {
  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    fs.readdirSync(target, { withFileTypes: true }).forEach((entry) => {
      walk(path.join(target, entry.name), files);
    });
    return files;
  }
  if (/\.(js|mjs|cjs)$/.test(target)) files.push(target);
  return files;
}

/**
 * 构建后校验：产物中不允许残留 Unicode 属性转义，否则真机会在加载时白屏。
 * @param {string} target 产物目录或文件
 * @returns {number} 被检查的文件数
 */
function assertNoUnicodePropertyEscapes(target) {
  const files = walk(target, []);
  const dirty = files.filter((file) => UNICODE_PROPERTY_ESCAPE.test(fs.readFileSync(file, 'utf8')));
  if (dirty.length > 0) {
    throw new Error(`[transform-unicode-regex] 以下产物仍包含 Unicode 属性转义，真机会加载失败：\n${dirty.join('\n')}`);
  }
  return files.length;
}

module.exports = {
  transformFile,
  transformUnicodeRegex,
  assertNoUnicodePropertyEscapes,
};
