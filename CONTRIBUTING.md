# CONTRIBUTING

`tdesign-miniprogram` 是一个 Monorepo，承载 TDesign 微信小程序、Uniapp 相关基础组件、高阶组件、示例项目与文档站点的源码。

> `packages/components` 是微信小程序基础组件源码，承载基础组件框架相关的代码逻辑、示例代码和测试用例。

> `packages/pro-components` 是微信小程序高阶组件源码，承载 Chat 相关高阶组件的代码逻辑、示例代码和测试用例。

> `packages/uniapp-components` 是 Uniapp 基础组件源码，承载基础组件框架相关的代码逻辑和示例代码。

> `packages/uniapp-pro-components` 是 Uniapp 高阶组件源码，承载 Chat 相关高阶组件的代码逻辑和示例代码。

> `packages/common` 是子仓库，承载多语言包、框架无关的逻辑。

> `packages/tdesign-miniprogram` 是微信小程序基础组件（内置 Chat 高阶组件）的站点、示例小程序、测试与打包入口。

> `packages/tdesign-miniprogram-chat` 是微信小程序 Chat 文档站点的源码。

> `packages/tdesign-uniapp` 是 Uniapp 基础组件的站点、示例项目与打包入口。

> `packages/tdesign-uniapp-chat` 是 Uniapp Chat 高阶组件的站点与打包入口。

大部分情况下，您参与贡献的开发过程，都只需要关注 `packages/components`、`packages/pro-components`、`packages/uniapp-components`、`packages/uniapp-pro-components` 和 `packages/common` 的相关代码。

## 进行开发

请使用 `node 22` 与 `pnpm 11` 版本进行开发。

### 1.初始化子仓库

```bash
pnpm run init
```

### 2.安装依赖

```bash
pnpm install
```

### 3.本地运行项目

按需启动对应项目或站点的开发服务：

```bash
# 微信小程序组件与示例小程序（构建并监听）
pnpm run dev

# 微信小程序文档站点
pnpm run site:dev

# 微信小程序 Chat 文档站点
pnpm run site-chat:dev

# Uniapp 示例项目与文档站点
pnpm run uniapp dev

# Uniapp Chat 文档站点
pnpm run uniapp:chat site:dev
```

微信小程序开发：完成以上步骤后，`_example` 目录中会生成示例小程序，使用[微信开发者工具](https://mp.weixin.qq.com/debug/wxadoc/dev/devtools/download.html)导入根目录 `_example` 文件夹即可预览。

微信小程序文档站点开发：`pnpm run site:dev` 启动后，浏览器访问 <http://127.0.0.1:19000> 即可调试文档内容；`pnpm run site-chat:dev` 启动后访问 <http://127.0.0.1:19001>。

> 为保证 `_example` 示例小程序的正常运行，请使用已开通「微信同声传译」插件使用权限的小程序 AppID；若无法使用该插件，请在 `packages/tdesign-miniprogram/example/app.json` 文件中移除 `plugins` 配置，以免小程序无法正常运行。

## 目录结构

```text
.
├── _example                    // 供微信开发者工具导入的示例小程序（构建产物）
├── docs                        // 仓库图片资源
├── script                      // 构建与脚本
├── snippets                    // 示例代码片段
└── packages
    ├── common                  // 子仓库（tdesign-common）
    │   ├── docs                // 公共文档内容
    │   ├── js                  // 框架无关的公共逻辑与工具函数
    │   ├── scripts             // 公共脚本
    │   ├── style               // 多端公共样式与 Design Token
    │   │   ├── mobile
    │   │   └── web
    │   └── test
    ├── components              // 微信小程序基础组件
    │   ├── componentA
    │   │   ├── __test__        // 组件测试用例
    │   │   ├── _example        // 组件示例与 demo 页面
    │   │   ├── README.md       // 组件文档
    │   │   ├── README.en-US.md // 组件英文文档
    │   │   ├── componentA.json
    │   │   ├── componentA.less // 组件样式
    │   │   ├── componentA.ts
    │   │   ├── componentA.wxml
    │   │   ├── props.ts
    │   │   └── type.ts
    │   └── common              // 组件公共逻辑与样式
    ├── pro-components          // 微信小程序高阶组件（Chat）
    ├── tdesign-miniprogram     // 小程序组件库入口、示例小程序、测试与文档站点
    │   ├── example             // 示例小程序源码
    │   ├── miniprogram_dist    // 组件构建产物
    │   ├── site                // 小程序文档站点
    │   │   ├── docs            // 站点文档内容
    │   │   ├── pages           // 站点页面
    │   │   └── site.config.mjs // 站点路由配置
    │   └── test                // 测试配置与测试产物
    ├── tdesign-miniprogram-chat // 小程序 Chat 文档站点
    ├── uniapp-components       // Uniapp 基础组件
    ├── uniapp-pro-components   // Uniapp 高阶组件（Chat）
    ├── tdesign-uniapp          // Uniapp 组件库入口、示例项目与文档站点
    └── tdesign-uniapp-chat     // Uniapp Chat 组件库入口与文档站点
```

### 组件开发

- 在 `packages/components`（Uniapp 为 `packages/uniapp-components`）路径下创建组件文件夹，及对应的 `wxml`、`ts`、`less`、`json`、`props.ts`、`type.ts`、`README.md`、`README.en-US.md` 等文件（Uniapp 组件源码为 `.vue` 文件）
- 在组件文件夹内创建 `_example`，主示例页面与组件同名，例如 `packages/components/button/_example/button.wxml`（配套 `button.ts`、`button.less`、`button.json`；Uniapp 主示例页面为 `_example/${组件名}.vue`），各 demo 放在 `_example/<demo>/` 目录下。构建时会拷贝到 `packages/tdesign-miniprogram/example/pages/${组件名}/` 目录
- 在 `packages/tdesign-miniprogram/example/app.json` 的 `pages` 中注册组件主示例页（如 `pages/button/button`），并在示例小程序首页列表 `packages/tdesign-miniprogram/example/pages/home/data/*.ts` 中补充该组件
- 进行组件开发与示例页开发，并同步更新组件的 `README.md` 与 `README.en-US.md`；修改组件样式变量后，可运行 `pnpm run api:css <组件名>`（Uniapp 为 `pnpm run api:css:uni <组件名>`）更新文档中的 CSS Variables 表格
- 新组件示例页二维码需要联系 PMC 生成

### 组件页路由配置

每一个组件都有自己的路由，页面配置都是一个 `Markdown` 文件，如 `packages/components/button/README.md`，具体路径可参考 `packages/tdesign-miniprogram/site/site.config.mjs`。如果有新增组件，直接按照模板添加即可

```js
{
  title: '基础',
  titleEn: 'Base',
  type: 'component', // 组件文档
  children: [
    {
      title: 'Button 按钮',
      titleEn: 'Button',
      name: 'button',
      meta: { docType: 'base' },
      path: '/miniprogram/components/button',
      component: () => import('@/button/README.md'),
      componentEn: () => import('@/button/README.en-US.md'),
    },
    ...
  ],
},
```

### Markdown 文件的 demo 引用

组件文档中的 `demo` 对应组件 `_example` 目录下的同名子目录，如 `button` 组件文档中的 `{{ base }}` 对应 `packages/components/button/_example/base`，`button` 组件页面的展示顺序由 `packages/components/button/README.md` 内的引用顺序决定。

每个 demo 目录需包含 `index.wxml`、`index.js`、`index.wxss`、`index.json`，文档中的 `{{ demo }}` 会被替换为对应示例的代码块。引用下方可补充 demo 描述（可不填）：

```markdown
{{ base }}
[demo 描述（可不填）]
```

### 官方文档开发

官方文档的代码目录在 `packages/tdesign-miniprogram/site`（小程序 Chat 文档站点为 `packages/tdesign-miniprogram-chat/site`）。

本地运行 `pnpm run site:dev` 启动文档站点开发服务，启动后浏览器访问 <http://127.0.0.1:19000>；运行 `pnpm run site-chat:dev` 启动小程序 Chat 文档站点开发服务，启动后访问 <http://127.0.0.1:19001>。站点文档内容位于 `packages/tdesign-miniprogram/site/docs`（部分通用文档来自 `packages/common/docs`，如 MCP 文档），组件文档位于各组件目录下的 `README.md` 与 `README.en-US.md`，并通过 `packages/tdesign-miniprogram/site/site.config.mjs` 引入。

### 单元测试

单元测试和集成测试采用 [miniprogram-simulate](https://github.com/wechat-miniprogram/miniprogram-simulate) + [jest](https://jestjs.io/docs/en/getting-started.html)，测试配置位于 `packages/tdesign-miniprogram/test`（包含 `jest.config.js` 与测试脚本）。

用例需要在 `packages/components`（Chat 高阶组件为 `packages/pro-components/chat`）路径下的组件目录中新建 `__test__` 目录，并新建对应测试文件，例如 `packages/components/radio/__test__/index.test.js`。

可在仓库根目录运行：

```bash
# 运行测试
pnpm run test

# 运行单元测试
pnpm run test:unit

# 更新快照
pnpm run test:snap-update

# 生成 demo 测试文件（demo.test.js）
pnpm run test:demo

# 生成覆盖率报告
pnpm run cover
```

测试报告与覆盖率产物输出到 `packages/tdesign-miniprogram/test/unit`（`report/test-report.html`、`coverage/`）。

## 子仓库相关

TDesign 的项目都会以子仓库的形式引入 `tdesign-common` 公共仓库。

公共仓库中包含：

- `style`：多端公共样式与 Design Token（`style/mobile`、`style/web`）
- `js`：组件库公用函数与多语言包（`js/global-config/mobile/locale`）
- `docs`：组件文档的内容结构
- `scripts`：公共脚本（如生成组件文档 CSS Variables 表格的 `scripts/generate-css-vars.mjs`）

本仓库中的多语言包由子仓库同步而来，更新子仓库多语言后执行：

```bash
pnpm run update:locale
```

该命令会将 `packages/common/js/global-config/mobile/locale/*.ts` 复制到 `packages/components/locale` 与 `packages/uniapp-components/locale`。

大部分的功能和改动都只需要调整基础组件的代码（即 `packages/components`、`packages/uniapp-components` 中的代码）即可，但涉及公共多语言包、公共文档或公共脚本等调整时，需要改动子仓库的代码。

### 涉及子仓库的开发

1. Fork 并克隆子仓库 https://github.com/Tencent/tdesign-common
2. 按照 tdesign-common 的分支规范（小程序相关使用 `feature/mp/*`，如 `feature/mp/button`）新建分支，并进行开发
3. 提交子仓库的 PR，等待代码合入
4. 子仓库 PR 合入后，在主仓库中更新子仓库指向：

   ```bash
   git submodule update --init --remote
   ```

   更新完成后，将主仓库中的子仓库指向变更连同本次改动一起提交

### 组件库 UI

TDesign 的组件样式遵循 `BEM` 命名规范，相关规范见 [CSS 命名规范](https://github.com/Tencent/tdesign-common/blob/main/css-naming.md) 与 [组件名称命名规则](https://github.com/Tencent/tdesign-common/blob/main/naming.md)。

本仓库的小程序与 Uniapp 组件分别在各自组件目录维护 `.less` 样式文件（如 `packages/components/button/button.less`、`packages/uniapp-components/button/button.less`），并引用各自 `common/style/base.less` 中的变量与 mixin：

- 小程序：`packages/components/common/style`
- Uniapp：`packages/uniapp-components/common/style`

构建脚本会自动将组件目录下的 `.less` 编译为同名 `.wxss` 产物，无需在 `ts` 中手动引入。

## 分支规范

### 分支

遵循使用 `git flow` 规范，新组件分支从 `develop checkout`：[https://nvie.com/posts/a-successful-git-branching-model/](https://nvie.com/posts/a-successful-git-branching-model/)。

如果是贡献组件，则从 `develop checkout` 分支如：`feature/button`。如果同时需要在子仓库 `tdesign-common` 中开发，请按子仓库的分支规范（小程序相关使用 `feature/mp/*`）在其仓库中新建分支。

> 关于 fork

以下内容处理 `fork` 仓库后，远端仓库的更新如何同步到 `fork` 仓库。

```bash
# 建立 upstream remote
git remote add upstream git@github.com:Tencent/tdesign-miniprogram.git

# 更新 upstream
git fetch upstream develop

# 合并 upstream develop 到本地
git checkout develop

git merge upstream/develop
```

### 提交说明

项目使用基于 angular 提交规范：[https://github.com/conventional-changelog/commitlint/tree/master/@commitlint/config-conventional](https://github.com/conventional-changelog/commitlint/tree/master/@commitlint/config-conventional)

每次提交会自动触发提交验证：

- 使用工具 `commitizen`（`git-cz`）协助规范 `git commit` 信息
- `fix` & `feat` 的提交会被用来生成 `changelog`
- 提交会触发 `git pre-commit` 检查，执行 `lint-staged` 格式化并修复提示的 `eslint` 错误，同时通过 `commitlint` 校验提交信息

## 开发规范

### 前缀规范

组件和 `CSS` 前缀以 `t-` 开头，无论 `JS` 还是 `CSS` 都使用变量定义前缀（如 `script/config.js` 中的 `CONFIG_PREFIX`、样式中的 `@prefix`），方便后续替换

### JavaScript 规范

遵循 Airbnb `JavaScript` 编码规范：[standards/javascript](https://github.com/airbnb/javascript)

小程序相关代码（`packages/components`、`packages/pro-components`、`packages/tdesign-miniprogram/example`）使用 `pnpm run lint` 检查、`pnpm run lint:fix` 自动修复；Uniapp 相关代码使用 `pnpm run lint:uniapp` 检查、`pnpm run lint:fix:uniapp` 自动修复。

### CSS 规范

组件样式使用 `LESS` 开发，需要遵循 TDesign 的 [CSS 命名规范](https://github.com/Tencent/tdesign-common/blob/main/css-naming.md) 与 [组件名称命名规则](https://github.com/Tencent/tdesign-common/blob/main/naming.md)。

## 发布

发布版本，需要确认当前需要升级到什么版本，参考：[About semantic versioning](https://docs.npmjs.com/about-semantic-versioning)

版本发布由维护方通过 `release/*` 分支的 PR 发起（如 `release/tdesign-miniprogram/1.18.1`）。各包版本号记录在对应的 `packages/*/package.json` 中（`tdesign-miniprogram`、`@tdesign/uniapp`、`@tdesign/uniapp-chat`），更新日志位于对应包的 `CHANGELOG.md`，发布 tag 形如 `tdesign-miniprogram@1.18.1`、`@tdesign/uniapp@1.1.0`。

相关 GitHub Actions 工作流：

- `auto-changelog`：处理 PR 评审/评论以及 `release/*` 分支的 PR，调用 `TDesignOteam/flow-pilot-action` 生成/更新变更日志
- `auto-release`：`release/*` 分支的 PR 合入后触发，执行 `pnpm build` 与 `pnpm run uniapp build:npm`，并调用 `TDesignOteam/flow-pilot-action` 发布 `tdesign-miniprogram`、`@tdesign/uniapp`、`@tdesign/uniapp-chat`
- `auto-publish`：创建 GitHub Release 后触发，将 `develop` 合并到 `main` 更新 TDesign 官网；当 release tag 以 `tdesign-miniprogram` 开头时，构建 `_example` 并上传小程序版本
- `notify-wecom-on-release`：Release 发布后发送企业微信通知

> 发布流程会完成：发布 npm 包、更新 TDesign 官网、上传小程序包

之后，还需要完成小程序的发布：

1. 在 TDesign 小程序体验版里面测试一下对应的变更是否正常
2. 通过之后需要到 [微信公众平台](https://mp.weixin.qq.com/) 将刚上传的版本提交审核
3. 等待审核通过之后需要点击发布，即完成本次发布
