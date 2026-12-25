<p align="center">
  <a href="https://tdesign.tencent.com/" target="_blank">
    <img alt="TDesign Logo" width="200" src="./docs/images/tdesign-logo.png">
  </a>
</p>

<p align="center">
  <a href="./LICENSE">
    <img src="https://img.shields.io/github/license/Tencent/tdesign-miniprogram" alt="MIT License">
  </a>
  <a href="./packages/tdesign-miniprogram/">
    <img src="https://img.shields.io/badge/WeChat-MiniProgram-07C160?logo=wechat&logoColor=white" alt="WeChat MiniProgram">
  </a>
  <a href="./packages/tdesign-uniapp/">
    <img src="https://img.shields.io/badge/Uniapp-Vue-4FC08D?logo=vuedotjs&logoColor=white" alt="Uniapp">
  </a>
  <a href="./tsconfig.json">
    <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  </a>
  <a href="./pnpm-workspace.yaml">
    <img src="https://img.shields.io/badge/pnpm-workspace-F69220?logo=pnpm&logoColor=white" alt="pnpm workspace">
  </a>
  <a href="https://pkg.pr.new/~/Tencent/tdesign-miniprogram">
    <img src="https://pkg.pr.new/badge/Tencent/tdesign-miniprogram?style=flat&color=000&logoSize=auto" alt="Continuous Releases">
  </a>
  <a href="https://deepwiki.com/Tencent/tdesign-miniprogram">
    <img src="https://img.shields.io/badge/Ask-DeepWiki-0052CC" alt="Ask DeepWiki">
  </a>
</p>

简体中文 | [English](./README.md)

本仓库采用 Monorepo 结构，统一维护 [TDesign](https://tdesign.tencent.com/) 的微信小程序组件、小程序 Chat 组件、Uniapp 组件以及 Uniapp Chat 组件。仓库同时包含各组件库的文档站点、示例小程序，以及共用的样式、工具函数、构建脚本和测试工具。

## 组件库与工具

以下包均发布到 npm，可根据项目需要安装使用。

| 包                                                                       | 简介                                          | 使用文档                                                                                                         |
| ------------------------------------------------------------------------ | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [`tdesign-miniprogram`](https://www.npmjs.com/package/tdesign-miniprogram) | 微信小程序组件（内置 Chat 组件）           | [小程序文档](https://tdesign.tencent.com/miniprogram/) / [Chat 文档](https://tdesign.tencent.com/miniprogram-chat/) |
| [`@tdesign/uniapp`](https://www.npmjs.com/package/@tdesign/uniapp)       | Uniapp 组件                                   | [Uniapp 文档](https://tdesign.tencent.com/uniapp/)                                                               |
| [`@tdesign/uniapp-chat`](https://www.npmjs.com/package/@tdesign/uniapp-chat) | Uniapp AI Chat 组件                           | [Uniapp Chat 文档](https://tdesign.tencent.com/uniapp-chat/)                                                     |

## 技术特性

- **微信小程序与 Uniapp 支持**：分别提供适用于微信小程序和 Uniapp 的组件库，遵循统一的 TDesign 设计规范。
- **TypeScript API**：提供组件 API 的类型声明，支持 TypeScript 类型检查和编辑器提示。
- **主题与深色模式**：基于统一的设计变量和基础样式，支持[主题定制](https://tdesign.tencent.com/miniprogram/custom-theme)与[深色模式](https://tdesign.tencent.com/miniprogram/dark-mode)。
- **国际化与全局配置**：内置多语言资源，支持通过 ConfigProvider 设置组件语言、默认选项、动画效果。
- **按需引入**：微信小程序支持按组件引入，Uniapp 支持通过 easycom 自动导入组件。

## 快速开始

### 微信小程序

在已有小程序项目中安装组件库：

```bash
npm install tdesign-miniprogram --save --production
```

在页面或组件的 `JSON` 文件中引入组件，以按钮组件为例：

```json
{
  "usingComponents": {
    "t-button": "tdesign-miniprogram/button/button"
  }
}
```

在 `WXML` 中使用：

```html
<t-button theme="primary">Hello TDesign</t-button>
```

安装后需在微信开发者工具中执行「工具 - 构建 npm」，并移除 `app.json` 中的 `"style": "v2"`。最低基础库版本为 `^2.12.0`。完整引入方式与注意事项见[快速开始指南](https://tdesign.tencent.com/miniprogram/getting-started)。

AI Chat 组件已内置在 `tdesign-miniprogram` 中，无需单独安装，用法见[小程序 Chat 指南](https://tdesign.tencent.com/miniprogram-chat/getting-started)。

### Uniapp

按应用场景安装对应组件库：

```bash
# Uniapp 组件
npm install @tdesign/uniapp

# Uniapp Chat 组件依赖 Uniapp 组件，需一并安装
npm install @tdesign/uniapp-chat @tdesign/uniapp
```

组件引入、easycom 自动导入和样式引入方式，请分别参考 [Uniapp 指南](https://tdesign.tencent.com/uniapp/getting-started) 和 [Uniapp Chat 指南](https://tdesign.tencent.com/uniapp-chat/getting-started)。

## 仓库架构

组件源码、npm 包入口和文档站点分别位于不同目录。多语言包和公共工具函数统一维护在 `packages/common` Git 子模块中。

```text
tdesign-miniprogram/
├── packages/
│   ├── components/                 # 微信小程序组件源码、示例与测试
│   ├── pro-components/             # 小程序高阶组件，包含 Chat
│   ├── common/                     # tdesign-common Git 子模块
│   ├── tdesign-miniprogram/        # 小程序组件库入口、示例小程序、测试与文档站点
│   ├── tdesign-miniprogram-chat/   # 小程序 Chat 文档站点
│   ├── uniapp-components/          # Uniapp 组件源码、示例与测试
│   ├── uniapp-pro-components/      # Uniapp 高阶组件，包含 Chat
│   ├── tdesign-uniapp/             # Uniapp 组件库入口、示例项目与文档站点
│   └── tdesign-uniapp-chat/        # Uniapp Chat 组件库入口与文档站点
├── script/                         # 构建、生成与发布脚本
├── _example/                       # 供微信开发者工具导入的示例小程序
└── snippets/                       # 示例代码片段
```

仓库通过 **pnpm workspaces 和 catalogs** 管理工作空间中的包和依赖，使用 **Gulp** 构建组件与小程序的 npm 产物，使用 **Vite** 构建文档站点，使用 **Jest 和 miniprogram-simulate** 运行组件单元测试。

组件开发与问题修复主要涉及 `packages/components`、`packages/pro-components`、`packages/uniapp-components` 和 `packages/uniapp-pro-components` 目录；多语言包与公共工具位于 `packages/common`。完整开发流程及子模块协作方式见[贡献指南](./CONTRIBUTING.md)。

## 本地开发

本地开发请使用 **Node.js 22** 和 **pnpm 11**；pnpm 的具体版本以根目录 `package.json` 中的 `packageManager` 字段为准。

```bash
git clone https://github.com/Tencent/tdesign-miniprogram.git
cd tdesign-miniprogram

# 初始化多语言包与公共工具子模块
pnpm run init
pnpm install

# 启动组件与示例的监听构建
pnpm run dev
```

打开[微信开发者工具](https://mp.weixin.qq.com/debug/wxadoc/dev/devtools/download.html)，导入 `_example` 目录即可预览示例小程序。

> 为保证 `_example` 示例小程序的正常运行，请使用已开通「微信同声传译」插件使用权限的小程序 AppID；若无法使用该插件，请在 `app.json` 文件中移除 `plugins` 配置，以免小程序无法正常运行。

以下命令均在仓库根目录执行：

| 目标                   | 本地开发                  | 构建                     | 测试              |
| ---------------------- | ------------------------- | ------------------------ | ----------------- |
| 微信小程序             | `pnpm run dev`            | `pnpm run build`         | `pnpm run test`   |
| 小程序文档站点         | `pnpm run site:dev`       | `pnpm run site`          | —                 |
| 小程序 Chat 文档站点   | `pnpm run site-chat:dev`  | `pnpm run site-chat`     | —                 |
| Uniapp                 | `pnpm run uniapp dev`     | `pnpm run uniapp build`  | —                 |
| Uniapp Chat 文档站点   | `pnpm run uniapp:chat site:dev` | `pnpm run uniapp:chat site` | —            |

执行 `pnpm run lint` 进行代码规范检查，Uniapp 相关代码使用 `pnpm run lint:uniapp`。覆盖率报告使用 `pnpm run cover`，快照更新使用 `pnpm run test:snap-update`。构建 Uniapp 发布产物可使用 `pnpm run build:uniapp`。其他开发与测试命令请查阅各包文档。

## TDesign 生态

TDesign 还提供其他技术栈实现：[Vue Next](https://github.com/Tencent/tdesign-vue-next)、[Vue 2](https://github.com/Tencent/tdesign-vue)、[React](https://github.com/Tencent/tdesign-react) 与 [Flutter](https://github.com/Tencent/tdesign-flutter)。

## 参与贡献

欢迎反馈问题、完善文档、补充测试和贡献代码。提交 [Pull Request](https://github.com/Tencent/tdesign-miniprogram/pulls) 前，请阅读[贡献指南](./CONTRIBUTING.md)。

### 贡献成员

<a href="https://openomy.app/github/tencent/tdesign-miniprogram" target="_blank" style="display: block; width: 100%;" align="center">
  <img src="https://openomy.app/svg?repo=tencent/tdesign-miniprogram&chart=bubble&latestMonth=12" alt="Contribution Leaderboard" style="display: block; width: 100%;" />
</a>

## 反馈与社区

有任何问题，建议通过 [GitHub Issues](https://github.com/Tencent/tdesign-miniprogram/issues) 反馈或扫码加入用户微信群。

<table>
  <tr>
    <td align="center">
      <img src="https://raw.githubusercontent.com/Tencent/tdesign/main/packages/site-components/src/images/groups/wx-group.png" width="200" /><br />
      微信小程序
    </td>
    <td align="center">
      <img src="https://raw.githubusercontent.com/Tencent/tdesign/main/packages/site-components/src/images/groups/uniapp-group.png" width="200" /><br />
      Uniapp
    </td>
  </tr>
</table>

## 开源协议

遵循 [MIT 协议](./LICENSE)。
