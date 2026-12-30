const fs = require('fs');
const path = require('path');

const { processLess } = require('./less');
const { processTs } = require('./typescript');
const { expandSource } = require('../../../../../script/transform-unicode-regex');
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

  const compiled = lessResult || tsResult;
  if (/\.(js|mjs|cjs)$/.test(targetPath)) {
    const sourcePath = compiled ? targetPath : filePath;
    const source = fs.readFileSync(sourcePath, 'utf8');
    const expanded = expandSource(source, sourcePath);
    // chat 依赖以裸包名导入，在发布和同步的写入出口内联并改写为相对路径。
    const output = needsChatNpm(expanded) ? rewriteChatNpmImports(expanded, targetPath, config.targetDir) : expanded;
    if (output !== source) {
      fs.writeFileSync(targetPath, output);
    } else if (!compiled) {
      fs.copyFileSync(filePath, targetPath);
    }
  } else if (!compiled) {
    fs.copyFileSync(filePath, targetPath);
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
