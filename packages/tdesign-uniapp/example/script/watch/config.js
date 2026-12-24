const path = require('path');

const { PACKAGES_ROOT, toGlobPattern } = require('../release/config');

// 大仓模式：TDESIGN_STARTER_APPS_ROOT 指向 tdesign-uniapp-starter/apps；
// 不设置时保持原有的同级独立仓库布局，向后兼容
const STARTER_APPS_ROOT = process.env.TDESIGN_STARTER_APPS_ROOT;
const resolveStarter = (name) =>
  STARTER_APPS_ROOT
    ? path.resolve(STARTER_APPS_ROOT, name)
    : path.resolve(PACKAGES_ROOT, `../../tdesign-uniapp-${name}`);

const VUE3_CLI_ROOT = path.resolve(__dirname, '../..');
const VUE2_CLI_ROOT = resolveStarter('starter-vue2-cli');
const VUE2_HX_ROOT = resolveStarter('starter-vue2-hx');
const VUE3_HX_ROOT = resolveStarter('starter-vue3-hx');

const config = {
  vue3CliRoot: VUE3_CLI_ROOT,
  vue2CliRoot: VUE2_CLI_ROOT,
  vue2HxRoot: VUE2_HX_ROOT,
  vue3HxRoot: VUE3_HX_ROOT,

  componentTargetDirInVue3Cli: path.resolve(VUE3_CLI_ROOT, 'src/_tdesign'),
  componentChatTargetDirInVue3Cli: path.resolve(VUE3_CLI_ROOT, 'src/_tdesign-chat'),
  componentTargetDirInVue2Cli: path.resolve(VUE2_CLI_ROOT, 'src/_tdesign'),
  componentChatTargetDirInVue2Cli: path.resolve(VUE2_CLI_ROOT, 'src/_tdesign-chat'),
  componentTargetDirInVue2Hx: path.resolve(VUE2_HX_ROOT, 'uni_modules/tdesign-uniapp/components'),
  componentChatTargetDirInVue2Hx: path.resolve(VUE2_HX_ROOT, 'uni_modules/tdesign-uniapp-chat/components'),
  componentTargetDirInVue3Hx: path.resolve(VUE3_HX_ROOT, 'uni_modules/tdesign-uniapp/components'),
  componentChatTargetDirInVue3Hx: path.resolve(VUE3_HX_ROOT, 'uni_modules/tdesign-uniapp-chat/components'),

  pagesMoreDirInVue3Cli: path.resolve(VUE3_CLI_ROOT, 'src/pages-more'),
  pagesMoreDirInVue2Cli: path.resolve(VUE2_CLI_ROOT, 'src/pages-more'),
  pagesMoreDirInVue2Hx: path.resolve(VUE2_HX_ROOT, 'pages-more'),
  pagesMoreDirInVue3Hx: path.resolve(VUE3_HX_ROOT, 'pages-more'),

  infraDirInVue2Cli: path.resolve(VUE2_CLI_ROOT, 'src'),
  infraDirInVue2Hx: VUE2_HX_ROOT,
  infraDirInVue3Hx: VUE3_HX_ROOT,

  sourceDir: path.resolve(PACKAGES_ROOT, 'uniapp-components'),
  chatSourceDir: path.resolve(PACKAGES_ROOT, 'uniapp-pro-components/chat'),

  sourceGlob: toGlobPattern(path.resolve(PACKAGES_ROOT, 'uniapp-components/**/*')),
  chatSourceGlob: toGlobPattern(path.resolve(PACKAGES_ROOT, 'uniapp-pro-components/chat/**/*')),
  baseAndChatSourceGlob: toGlobPattern(path.resolve(PACKAGES_ROOT, '{uniapp-components,uniapp-pro-components}/**/*')),

  // pages.json 也需要同步到各示例工程，否则新增组件（如 comment）不会出现在入口列表
  demoPagesGlob: [
    toGlobPattern(path.resolve(VUE3_CLI_ROOT, 'src/{pages,components,mixins,style}/**/*')),
    toGlobPattern(path.resolve(VUE3_CLI_ROOT, 'src/pages.json')),
  ],
};

module.exports = {
  config,
};
