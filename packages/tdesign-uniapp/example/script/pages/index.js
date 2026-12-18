const path = require('path');

const { writeFileSync, readFileSync, hyphenate } = require('t-comm');

const pagesJson = path.resolve(__dirname, '../../src/pages.json');

const { components } = require('../utils/components.js');

const { DEFAULT_PAGES, SHOW_SKYLINE_PAGES } = require('./config');

const {
  base,
  skylineBase,
  nav,
  skylineNav,
  display,
  skylineDisplay,
  form,
  skylineForm,
  ux,
  skylineUx,
  chat,
  skylineChat,
  other,
  skylineOther,
} = components;

const getComponentPages = (list, isSkyline) =>
  list
    .reduce((acc, item) => [...acc, ...(item.childArr || []).filter((page) => !page.hide)], [])
    .map((item) => {
      const name = hyphenate(item.name);
      const pagePathBaseComponent = `pages-more/${isSkyline ? `${name}/skyline` : `${name}`}/${name}`;
      const { path } = item;
      return {
        name,
        path: path ? path.replace(/^\//, '') : pagePathBaseComponent,
      };
    });

const getPageRoot = (pagePath) => pagePath.slice(0, pagePath.lastIndexOf('/'));

// 一个组件一个分包；同一目录下的子页面（如 side-bar/base/index）一并放进分包
const buildSubPackages = (groups, mainPagePaths) => {
  const pageMap = new Map();
  groups.forEach((group) => {
    (group.childArr || []).forEach((item) => {
      const camelName = hyphenate(item.name);
      const pagePath = item.path ? item.path.replace(/^\//, '') : `pages-more/${camelName}/${camelName}`;
      const root = getPageRoot(pagePath);
      if (!pageMap.has(root)) pageMap.set(root, new Set());
      pageMap.get(root).add(pagePath.slice(root.length + 1));
    });
  });
  mainPagePaths.forEach((pagePath) => {
    pageMap.forEach((pages, root) => {
      if (pagePath.startsWith(`${root}/`)) pages.add(pagePath.slice(root.length + 1));
    });
  });
  return [...pageMap].map(([root, pages]) => ({
    root,
    pages: [...pages].sort().map((path) => ({ path })),
  }));
};

function main() {
  const allGroups = [base, nav, display, form, ux, chat, other];

  const skylineList = SHOW_SKYLINE_PAGES
    ? [skylineChat, skylineBase, skylineNav, skylineForm, skylineDisplay, skylineUx, skylineOther]
    : [];

  const allComponentPages = getComponentPages(allGroups, false);
  const skylinePages = getComponentPages(skylineList, true);

  const subPackages = buildSubPackages(
    allGroups,
    DEFAULT_PAGES.map((item) => item.path),
  );
  const subPackageRoots = new Set(subPackages.map((pkg) => pkg.root));
  const isInSubPackage = (pagePath) => [...subPackageRoots].some((root) => pagePath.startsWith(`${root}/`));
  const mainPages = DEFAULT_PAGES.filter((item) => !isInSubPackage(item.path));
  const mainComponentPages = allComponentPages.filter((item) => !isInSubPackage(item.path));

  const rawData = readFileSync(pagesJson, true);
  rawData.pages = [
    ...mainPages,
    ...mainComponentPages.map((item) => ({
      path: item.path,
    })),
    ...skylinePages.map((item) => ({
      path: item.path,
      style: {
        renderer: 'skyline',
        componentFramework: 'glass-easel',
      },
    })),
  ];
  rawData.subPackages = subPackages;

  rawData.condition = {
    current: 0,
    list: [
      ...allComponentPages.map((item) => ({
        name: item.name,
        pathName: item.path,
      })),
      ...subPackages.reduce(
        (acc, item) => [
          ...acc,
          ...item.pages.map((page) => ({
            name: page.path,
            pathName: `${item.root}/${page.path}`,
          })),
        ],
        [],
      ),
    ],
  };

  // 首页预载 form / ux / chat 中已拆成分包的部分
  const preloadCandidates = new Set(buildSubPackages([form, ux, chat], []).map((item) => item.root));
  rawData.preloadRule = {
    'pages/home/home': {
      network: 'all',
      packages: subPackages.map((item) => item.root).filter((root) => preloadCandidates.has(root)),
    },
  };

  writeFileSync(pagesJson, `${JSON.stringify(rawData, null, 2)}\n`, false);
  console.log('[pages.json] Wrote!');
}

main();
