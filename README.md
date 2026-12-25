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

English | [简体中文](./README-zh_CN.md)

This repository is a monorepo that maintains [TDesign](https://tdesign.tencent.com/) components for WeChat Mini Program, Mini Program Chat, Uniapp, and Uniapp Chat. It also contains documentation sites and example mini programs for each library, along with shared styles, utilities, build scripts, and test tooling.

## Packages

All packages below are published to npm and can be installed as needed.

| Package                                                                       | Description                                      | Documentation                                                                                                       |
| ----------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| [`tdesign-miniprogram`](https://www.npmjs.com/package/tdesign-miniprogram)     | WeChat Mini Program components (Chat included)   | [Mini Program](https://tdesign.tencent.com/miniprogram/) / [Chat](https://tdesign.tencent.com/miniprogram-chat/)    |
| [`@tdesign/uniapp`](https://www.npmjs.com/package/@tdesign/uniapp)             | Uniapp components                                | [Uniapp](https://tdesign.tencent.com/uniapp/)                                                                       |
| [`@tdesign/uniapp-chat`](https://www.npmjs.com/package/@tdesign/uniapp-chat)   | Uniapp AI Chat components                        | [Uniapp Chat](https://tdesign.tencent.com/uniapp-chat/)                                                             |

## Features

- **WeChat Mini Program and Uniapp support** — dedicated component libraries for WeChat Mini Program and Uniapp, built on the unified TDesign design language.
- **TypeScript APIs** — typed component API declarations for type checking and editor autocomplete.
- **Themes and dark mode** — shared design tokens and base styles, with [theme customization](https://tdesign.tencent.com/miniprogram/custom-theme) and [dark mode](https://tdesign.tencent.com/miniprogram/dark-mode).
- **Internationalization and global configuration** — built-in locale resources and ConfigProvider support for component language, default options, and animations.
- **On-demand imports** — per-component imports in WeChat Mini Program, and easycom automatic imports in Uniapp.

## Quick start

### WeChat Mini Program

Install the component library in an existing Mini Program project:

```bash
npm install tdesign-miniprogram --save --production
```

Declare the component in the page or component `JSON` file, taking Button as an example:

```json
{
  "usingComponents": {
    "t-button": "tdesign-miniprogram/button/button"
  }
}
```

Use it in `WXML`:

```html
<t-button theme="primary">Hello TDesign</t-button>
```

After installation, run "Tools - Build npm" in WeChat DevTools, and remove `"style": "v2"` from `app.json`. The minimum base library version is `^2.12.0`. See the [getting started guide](https://tdesign.tencent.com/miniprogram/getting-started) for full import instructions and notes.

AI Chat components are bundled in `tdesign-miniprogram` and require no separate installation. See the [Mini Program Chat guide](https://tdesign.tencent.com/miniprogram-chat/getting-started) for usage.

### Uniapp

Install the component library that matches your use case:

```bash
# Uniapp components
npm install @tdesign/uniapp

# Uniapp Chat components depend on Uniapp components
npm install @tdesign/uniapp-chat @tdesign/uniapp
```

For component registration, easycom automatic imports, and style imports, see the [Uniapp guide](https://tdesign.tencent.com/uniapp/getting-started) and [Uniapp Chat guide](https://tdesign.tencent.com/uniapp-chat/getting-started).

## Repository architecture

Component source, npm package entry points, and documentation sites are located in separate directories. Locale packages and shared utilities are maintained in the `packages/common` Git submodule.

```text
tdesign-miniprogram/
├── packages/
│   ├── components/                 # WeChat Mini Program component source, examples, and tests
│   ├── pro-components/             # Mini Program higher-level components, including Chat
│   ├── common/                     # tdesign-common Git submodule
│   ├── tdesign-miniprogram/        # Mini Program package entry points, example app, tests, and docs site
│   ├── tdesign-miniprogram-chat/   # Mini Program Chat docs site
│   ├── uniapp-components/          # Uniapp component source, examples, and tests
│   ├── uniapp-pro-components/      # Uniapp higher-level components, including Chat
│   ├── tdesign-uniapp/             # Uniapp package entry points, example project, and docs site
│   └── tdesign-uniapp-chat/        # Uniapp Chat package entry points and docs site
├── script/                         # Build, generation, and release scripts
├── _example/                       # Example mini program for WeChat DevTools
└── snippets/                       # Demo code snippets
```

The workspace uses **pnpm workspaces and catalogs** to manage packages and dependencies, **Gulp** to build components and the Mini Program npm output, **Vite** for documentation sites, and **Jest with miniprogram-simulate** for component unit tests.

Component development and bug fixes mainly involve `packages/components`, `packages/pro-components`, `packages/uniapp-components`, and `packages/uniapp-pro-components`; locale packages and shared utilities live in `packages/common`. See [Contributing](./CONTRIBUTING.md) for the full development workflow and submodule collaboration.

## Local development

Use **Node.js 22** and **pnpm 11** for local development. The exact pnpm version is pinned by the `packageManager` field in the root `package.json`.

```bash
git clone https://github.com/Tencent/tdesign-miniprogram.git
cd tdesign-miniprogram

# Initialize the locale packages and shared utilities submodule
pnpm run init
pnpm install

# Start the component and example build watcher
pnpm run dev
```

Open [WeChat DevTools](https://mp.weixin.qq.com/debug/wxadoc/dev/devtools/download.html) and import the `_example` directory to preview the example mini program.

> To ensure the `_example` app runs correctly, use a Mini Program AppID with permission for the "WeChat Realtime Voice Translation" plugin. If the plugin is unavailable, remove the `plugins` configuration from `app.json` to avoid runtime issues.

Run the following commands from the repository root:

| Target                        | Development                     | Build                       | Tests           |
| ----------------------------- | ------------------------------- | --------------------------- | --------------- |
| WeChat Mini Program           | `pnpm run dev`                  | `pnpm run build`            | `pnpm run test` |
| Mini Program docs site        | `pnpm run site:dev`             | `pnpm run site`             | —               |
| Mini Program Chat docs site   | `pnpm run site-chat:dev`        | `pnpm run site-chat`        | —               |
| Uniapp                        | `pnpm run uniapp dev`           | `pnpm run uniapp build`     | —               |
| Uniapp Chat docs site         | `pnpm run uniapp:chat site:dev` | `pnpm run uniapp:chat site` | —               |

Run `pnpm run lint` for lint checks, and `pnpm run lint:uniapp` for Uniapp code. Use `pnpm run cover` for coverage reports and `pnpm run test:snap-update` to update snapshots. Build Uniapp release packages with `pnpm run build:uniapp`. See each package's documentation for other development and testing commands.

## TDesign ecosystem

TDesign also provides implementations for other tech stacks: [Vue Next](https://github.com/Tencent/tdesign-vue-next), [Vue 2](https://github.com/Tencent/tdesign-vue), [React](https://github.com/Tencent/tdesign-react), and [Flutter](https://github.com/Tencent/tdesign-flutter).

## Contributing

Bug reports, documentation improvements, tests, and code contributions are welcome. Read [Contributing](./CONTRIBUTING.md) before opening a [pull request](https://github.com/Tencent/tdesign-miniprogram/pulls).

### Contributors

<a href="https://openomy.app/github/tencent/tdesign-miniprogram" target="_blank" style="display: block; width: 100%;" align="center">
  <img src="https://openomy.app/svg?repo=tencent/tdesign-miniprogram&chart=bubble&latestMonth=12" alt="Contribution Leaderboard" style="display: block; width: 100%;" />
</a>

## Feedback and community

Report issues through [GitHub Issues](https://github.com/Tencent/tdesign-miniprogram/issues), or scan the QR codes to join the user WeChat groups.

<table>
  <tr>
    <td align="center">
      <img src="https://raw.githubusercontent.com/Tencent/tdesign/main/packages/site-components/src/images/groups/wx-group.png" width="200" /><br />
      WeChat Mini Program
    </td>
    <td align="center">
      <img src="https://raw.githubusercontent.com/Tencent/tdesign/main/packages/site-components/src/images/groups/uniapp-group.png" width="200" /><br />
      Uniapp
    </td>
  </tr>
</table>

## License

Released under the [MIT License](./LICENSE).
