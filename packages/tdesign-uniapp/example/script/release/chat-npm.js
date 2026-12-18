const fs = require('fs');
const path = require('path');

const { transformFile } = require('../../../../../script/transform-unicode-regex');

// chat 源码使用裸包名导入（与 IDE / TypeScript 解析一致），发布与同步时改写为目标目录内的相对路径，
// 使产物自包含，不依赖使用方安装 marked。
// entry 为包内入口；marked-cjk-friendly 只声明了 exports，因此通过 package.json 解析包目录。
const NPM_DEPS = {
  marked: { entry: 'lib/marked.esm.js', target: 'marked/index.js' },
  'marked-cjk-friendly': { entry: 'dist/index.js', target: 'marked-cjk-friendly/index.js' },
};

const BARE_IMPORT = /(from\s+['"])(marked-cjk-friendly|marked)(['"])/g;

function compileDep(name) {
  const { entry, target } = NPM_DEPS[name];
  const pkgJsonPath = require.resolve(`${name}/package.json`);
  const { version } = require(pkgJsonPath);
  const source = fs
    .readFileSync(path.join(path.dirname(pkgJsonPath), entry), 'utf8')
    .replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n');
  return { target, version, entry, source };
}

/**
 * 判断一段源码是否引用了需要内联的 chat 依赖。
 * @param {string} source
 */
function needsChatNpm(source) {
  return /from\s+['"](marked|marked-cjk-friendly)['"]/.test(source);
}

/**
 * 把 chat 依赖编译到目标目录的 npm/ 下（每个目标各一份），并展开 \p{} 转义。
 * @param {string} targetDir 当前复制目标的根目录
 * @returns {string} 相对 targetDir 的 npm 目录
 */
function vendorChatNpm(targetDir) {
  Object.keys(NPM_DEPS).forEach((name) => {
    const { target, version, entry, source } = compileDep(name);
    const targetPath = path.join(targetDir, 'npm', target);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, `/* 构建生成：${name}@${version} (${entry})，请勿手动修改 */\n${source}`);
    transformFile(targetPath);
  });
  return path.join(targetDir, 'npm');
}

/**
 * 把裸包名导入改写为从 fileTargetPath 指向 targetDir/npm 的相对路径，并确保依赖已编译到 targetDir。
 * @param {string} source 源码
 * @param {string} fileTargetPath 文件的写入路径
 * @param {string} targetDir 复制目标根目录
 * @returns {string} 改写后的源码
 */
function rewriteChatNpmImports(source, fileTargetPath, targetDir) {
  vendorChatNpm(targetDir);
  return source.replace(BARE_IMPORT, (match, prefix, name, suffix) => {
    const abs = path.join(targetDir, 'npm', NPM_DEPS[name].target);
    let rel = path.relative(path.dirname(fileTargetPath), abs).split(path.sep).join('/');
    if (!rel.startsWith('.')) rel = `./${rel}`;
    return `${prefix}${rel}${suffix}`;
  });
}

module.exports = {
  needsChatNpm,
  rewriteChatNpmImports,
};
