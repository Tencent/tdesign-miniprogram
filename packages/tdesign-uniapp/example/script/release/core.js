const fs = require('fs');
const path = require('path');

const { processLess } = require('./less');
const { processTs } = require('./typescript');
const { transformFile } = require('../../../../../script/transform-unicode-regex');
const { needsChatNpm, rewriteChatNpmImports } = require('./chat-npm');

async function copy({ relativePath, filePath, config }) {
  // 兼容 Windows：glob 返回 / 分隔的路径，统一用 / 分割
  const normalizedRelativePath = relativePath.split(path.sep).join('/');
  const isDemo = normalizedRelativePath.split('/')[1] === '_example';

  let targetPath = path.resolve(config.targetDir, relativePath);

  if (isDemo && config.demoDir) {
    targetPath = path.resolve(config.demoDir, relativePath.replace(`${path.sep}_example`, '').replace('/_example', ''));
  }

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });

  let lessResult = false;
  if (!isDemo) {
    lessResult = await processLess(filePath, targetPath);
  }

  // 对 .ts 文件进行编译（排除 .d.ts）
  let tsResult = false;
  if (!lessResult) {
    tsResult = processTs(filePath, targetPath);
  }

  if (!lessResult && !tsResult) {
    fs.copyFileSync(filePath, targetPath);
  }

  if (/\.(js|mjs|cjs)$/.test(targetPath)) {
    // chat 依赖以裸包名导入：在写入出口编译到目标目录的 npm/ 并改写为相对路径，源码树保持干净
    const source = fs.readFileSync(targetPath, 'utf8');
    if (needsChatNpm(source)) {
      fs.writeFileSync(targetPath, rewriteChatNpmImports(source, targetPath, config.targetDir));
    }
    // 与小程序端 gulp 构建保持一致：产物中的正则 Unicode 属性转义（\p{L} 等）在小程序/uni-app
    // 部分真机引擎上会抛 SyntaxError，导致 marked 加载失败、组件注册失败（issue #4694 / #4740）。
    // 在唯一的写入出口统一展开，release 与 watch 两条链路都会覆盖。
    transformFile(targetPath);
  }

  const cwd = path.resolve(__dirname, '../../../../../');

  return {
    targetPath,
    isDemo,
    relativeTargetByCwd: path.relative(cwd, targetPath),
    relativeSourceByCwd: path.relative(cwd, filePath),
  };
}

module.exports = {
  copy,
};
