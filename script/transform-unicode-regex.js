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

const { parseSync, traverse } = require('@babel/core');
const rewritePattern = require('regexpu-core');

const REGEX_CANDIDATE = /\\[pP]\{|\bRegExp\b/;
const REGEX_PROPERTY_ESCAPE = /(?<!\\)(?:\\{2})*(\\[pP]\{[\w=]+\})/;
const PATTERN_TOKEN = /\\([pP]\{[\w=]+\})|\\[\s\S]?|[[\]]/g;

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

const classBodyCache = new Map();

function propertyClassBody(property) {
  if (classBodyCache.has(property)) return classBodyCache.get(property);
  const pattern = rewritePattern(property, 'u', { unicodePropertyEscapes: 'transform' });
  const fragment = pattern.startsWith('[') ? pattern.slice(1, -1) : pattern;
  // \0 不能与插值或后续字面片段以数字连写。
  const body = fragment.replace(/\\(?:\\|0)/g, (escape) => (escape === '\\0' ? '\\x00' : escape));
  classBodyCache.set(property, body);
  return body;
}

function isGlobalIdentifier(nodePath, name) {
  return nodePath.isIdentifier({ name }) && !nodePath.scope.getBinding(name);
}

function isRegExpCall(call) {
  if (!call.isCallExpression() && !call.isNewExpression() && !call.isOptionalCallExpression()) return false;
  const callee = call.get('callee');
  return (
    isGlobalIdentifier(callee, 'RegExp') ||
    (callee.isMemberExpression({ computed: false }) &&
      isGlobalIdentifier(callee.get('object'), 'globalThis') &&
      callee.get('property').isIdentifier({ name: 'RegExp' }))
  );
}

function getTemplate(argument) {
  if (argument.isTemplateLiteral()) return { template: argument, raw: false };
  if (!argument.isTaggedTemplateExpression()) return null;
  const tag = argument.get('tag');
  if (
    tag.isMemberExpression({ computed: false }) &&
    isGlobalIdentifier(tag.get('object'), 'String') &&
    tag.get('property').isIdentifier({ name: 'raw' })
  ) {
    return { template: argument.get('quasi'), raw: true };
  }
  return null;
}

function readQuasis(template, raw) {
  return template.node.quasis.map((quasi) => quasi.value[raw ? 'raw' : 'cooked']);
}

function readStaticString(argument) {
  if (argument.isStringLiteral()) return argument.node.value;
  if (argument.isBinaryExpression({ operator: '+' })) {
    const left = readStaticString(argument.get('left'));
    const right = readStaticString(argument.get('right'));
    if (left !== undefined && right !== undefined) return left + right;
  }
  const info = getTemplate(argument);
  if (info) {
    const quasis = readQuasis(info.template, info.raw);
    const values = info.template.get('expressions').map(readStaticString);
    if (values.every((value) => value !== undefined)) {
      return values.reduce((output, value, i) => output + value + quasis[i + 1], quasis[0]);
    }
  }
  return undefined;
}

function scanPattern(pattern, replaceProperty) {
  let inClass = false;
  let incompleteEscape = false;
  const output = pattern.replace(PATTERN_TOKEN, (token, property) => {
    if (token === '[') inClass = true;
    if (token === ']') inClass = false;
    if (token === '\\') incompleteEscape = true;
    return property && replaceProperty ? replaceProperty(token, inClass) : token;
  });
  return { inClass, incompleteEscape, output };
}

// 只识别直接返回 RegExp、且仅把形参插入字符类外的本地函数，如 marked-cjk-friendly 的 buildRDelimDel。
function getFragmentHelper(call) {
  const callee = call.get('callee');
  if (!call.isCallExpression() || !callee.isIdentifier()) return null;
  const binding = call.scope.getBinding(callee.node.name);
  if (!binding?.constant || !binding.path.isFunctionDeclaration()) return null;
  const [statement, ...otherStatements] = binding.path.get('body.body');
  if (otherStatements.length || !statement?.isReturnStatement()) return null;
  const regexp = statement.get('argument');
  if (!isRegExpCall(regexp)) return null;
  const [pattern, flagsNode] = regexp.get('arguments');
  const info = pattern && getTemplate(pattern);
  if (!info || !flagsNode) return null;

  const quasis = readQuasis(info.template, info.raw);
  const expressions = info.template.get('expressions');
  const params = binding.path.get('params');
  const indexes = expressions.map((expression) =>
    params.findIndex(
      (param) =>
        param.isIdentifier() &&
        expression.isIdentifier({ name: param.node.name }) &&
        expression.scope.getBinding(param.node.name)?.identifier === param.node,
    ),
  );
  const hasUnsafeSlot = quasis.slice(0, -1).some((quasi) => {
    const { inClass, incompleteEscape } = scanPattern(quasi);
    return inClass || incompleteEscape;
  });
  if (hasUnsafeSlot || indexes.includes(-1)) return null;
  return { indexes: new Set(indexes), flags: readStaticString(flagsNode) };
}

function createPatternSite(argument, flags, options) {
  if (flags !== undefined && !/[uv]/.test(flags)) return null;
  const pattern = readStaticString(argument);
  const template = pattern === undefined && getTemplate(argument);
  const quasis = template ? readQuasis(template.template, template.raw) : [];
  const property = [pattern, ...quasis].map((value) => value?.match(REGEX_PROPERTY_ESCAPE)?.[1]).find(Boolean);
  if (!property) return null;
  return { node: argument.node, pattern, template, quasis, property, flags, ...options };
}

function findPatternSites(source, filePath) {
  if (!REGEX_CANDIDATE.test(source)) return [];
  let ast;
  try {
    ast = parseSync(source, {
      filename: filePath,
      sourceType: 'unambiguous',
      configFile: false,
      babelrc: false,
      parserOpts: { allowReturnOutsideFunction: true },
    });
  } catch (error) {
    const position = error.loc ? `:${error.loc.line}:${error.loc.column + 1}` : '';
    throw new Error(`[transform-unicode-regex] ${filePath}${position} JavaScript 解析失败：${error.message}`, {
      cause: error,
    });
  }

  const sites = [];
  traverse(ast, {
    RegExpLiteral({ node }) {
      const { pattern, flags } = node;
      const property = pattern.match(REGEX_PROPERTY_ESCAPE)?.[1];
      if (property && /[uv]/.test(flags)) sites.push({ node, pattern, flags, property, literal: true });
    },
    'CallExpression|NewExpression|OptionalCallExpression': (call) => {
      const args = call.get('arguments');
      if (args.length === 0 || args.some((argument) => argument.isSpreadElement())) return;
      if (isRegExpCall(call)) {
        const [pattern, flagArgument] = args;
        const flags = flagArgument ? readStaticString(flagArgument) : '';
        const site = createPatternSite(pattern, flags, { flagsNode: flagArgument?.node });
        if (site) sites.push(site);
        return;
      }
      const helper = getFragmentHelper(call);
      if (!helper) return;
      helper.indexes.forEach((index) => {
        if (!args[index]) return;
        const site = createPatternSite(args[index], helper.flags);
        if (site) sites.push(site);
      });
    },
  });
  return sites;
}

function describeSite(filePath, { node, property, flags }) {
  const { line, column } = node.loc.start;
  return `${filePath}:${line}:${column + 1}（${property}，flags: ${flags ?? '动态'}）`;
}

function expandPattern(pattern, flags) {
  let outputFlags = flags;
  const expanded = rewritePattern(pattern, flags, {
    unicodePropertyEscapes: 'transform',
    unicodeSetsFlag: 'transform',
    onNewFlags(newFlags) {
      outputFlags = newFlags;
    },
  });
  const leftover = expanded.match(REGEX_PROPERTY_ESCAPE);
  if (leftover) throw new Error(`仍残留 ${leftover[1]}`);
  return { expanded, outputFlags };
}

function quoteString(value) {
  return JSON.stringify(value).replace(/[\u2028\u2029]/g, (char) => (char === '\u2028' ? '\\u2028' : '\\u2029'));
}

function expandSite({ node, pattern, flags, flagsNode, literal, template, quasis }, edit) {
  if (flags === undefined) throw new Error('无法静态确定 RegExp flags');
  // regexpu 会改写 v 标志，片段或插值无法独立变更完整模式的 flags。
  if (flags.includes('v') && (template || (!literal && !flagsNode))) {
    throw new Error('带 v 标志的模式必须是可完整转换的静态正则');
  }
  if (!template) {
    const { expanded, outputFlags } = expandPattern(pattern, flags);
    edit(node, literal ? `/${escapeSlashes(expanded)}/${outputFlags}` : quoteString(expanded));
    if (!literal && outputFlags !== flags) edit(flagsNode, quoteString(outputFlags));
    return;
  }

  // 不求值插值：只展开首段内能确认位于字符类中的属性，避免插值改变后续语法上下文。
  if (quasis.slice(1).some((quasi) => REGEX_PROPERTY_ESCAPE.test(quasi))) {
    throw new Error('属性转义出现在模板插值之后，无法安全确定正则上下文');
  }
  const { output } = scanPattern(quasis[0], (property, inClass) => {
    if (!inClass) throw new Error('动态模板仅支持字符类内的属性转义');
    const body = propertyClassBody(property);
    // 保留 String.raw 标签和插值求值顺序；新增的反引号用正则十六进制转义表示。
    return template.raw ? body.replace(/`/g, '\\x60') : body;
  });
  const [firstQuasi] = template.template.node.quasis;
  if (template.raw) {
    edit(firstQuasi, output);
  } else {
    edit(
      firstQuasi,
      quoteString(output)
        .slice(1, -1)
        .replace(/`|\$\{/g, '\\$&'),
    );
  }
}

/** 在内存中转换 JavaScript 源码；不改写一般字符串。 */
function expandSource(source, filePath = '<inline>') {
  const edits = [];
  findPatternSites(source, filePath).forEach((site) => {
    try {
      expandSite(site, ({ start, end }, replacement) => edits.push({ start, end, replacement }));
    } catch (error) {
      throw new Error(`[transform-unicode-regex] ${describeSite(filePath, site)} ${error.message}`, { cause: error });
    }
  });
  let offset = 0;
  let output = '';
  edits
    .sort((a, b) => a.start - b.start)
    .forEach(({ start, end, replacement }) => {
      output += source.slice(offset, start) + replacement;
      offset = end;
    });
  return output + source.slice(offset);
}

/**
 * 就地展开单个文件。
 * @param {string} filePath
 * @returns {boolean} 是否发生了改写
 */
function transformFile(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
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
  const dirty = files.flatMap((file) =>
    findPatternSites(fs.readFileSync(file, 'utf8'), file).map((site) => describeSite(file, site)),
  );
  if (dirty.length > 0) {
    throw new Error(`[transform-unicode-regex] 以下产物仍包含 Unicode 属性转义，真机会加载失败：\n${dirty.join('\n')}`);
  }
  return files.length;
}

module.exports = {
  expandSource,
  transformFile,
  transformUnicodeRegex,
  assertNoUnicodePropertyEscapes,
};
