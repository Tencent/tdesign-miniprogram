---
title: 更新日志
spline: explain
toc: false
docClass: timeline
---

## 🌈 1.1.1 `2026-12-30`

### 🐞 Bug Fixes

- `Badge`: 修复 `offset` 使用 `vw` 单位时不生效的问题 @Kelpy2004 ([#4778](https://github.com/Tencent/tdesign-miniprogram/pull/4778))
- `Cell`: 修正 `title`、`note`、`right` 元素之间的间距计算 @anlyyao ([#4771](https://github.com/Tencent/tdesign-miniprogram/pull/4771))
- `DateTimePicker`: 纠正 CSS 变量名拼写错误（--td-data-time-picker-year-width → --td-date-time-picker-year-width） @anlyyao ([#4773](https://github.com/Tencent/tdesign-miniprogram/pull/4773))
- `SwiperNav`: 修复 `fraction` 指示器文案不居中的问题 @anlyyao ([#4773](https://github.com/Tencent/tdesign-miniprogram/pull/4773))
- `Textarea`: 修复 `change` 事件抛出超过 `maxlength` 的 `value` @anlyyao ([#4764](https://github.com/Tencent/tdesign-miniprogram/pull/4764))
- `TreeSelect`: 纠正 CSS 变量名拼写错误（--td-tree-colum-* → --td-tree-column-*） @anlyyao ([#4773](https://github.com/Tencent/tdesign-miniprogram/pull/4773))
- `ColorPicker`: 修正 `change/close` 事件类型与运行时 `emit` 不一致 @novlan1 ([#4774](https://github.com/Tencent/tdesign-miniprogram/pull/4774))

## 🌈 1.1.0 `2026-12-10`

### 🚀 Features

- `Comment`: 新增 `Comment` 评论组件 @boomLL ([#4703](https://github.com/Tencent/tdesign-miniprogram/pull/4703))
- `DropdownItem`: 新增 `keepLabelActive` 属性， 表示标题是否保持高亮（含菜单收起态），仅多选场景生效 @anlyyao ([#4678](https://github.com/Tencent/tdesign-miniprogram/pull/4678))
- `Form`: `contentAlign` 属性新增 `center` 可选项 @anlyyao ([#4721](https://github.com/Tencent/tdesign-miniprogram/pull/4721))
- `Icon`: 新增 `check-1`和 `remove-1` 图标 @uyarn ([icons#319](https://github.com/Tencent/tdesign-icons/pull/319)) ([#4704](https://github.com/Tencent/tdesign-miniprogram/pull/4704))
- `Popup`: 新增 `maxWidth` 属性，仅顶部和底部弹出生效，配合基础居中样式适配宽屏 @remeovo ([#4742](https://github.com/Tencent/tdesign-miniprogram/pull/4742))
- `SwipeCell`: 新增 `fullSwipe` 属性 @anlyyao ([#4747](https://github.com/Tencent/tdesign-miniprogram/pull/4747))
- `Table`: 
  - 新增 `ellipsis` 和 `ellipsisTitle` 属性 @anlyyao ([#4666](https://github.com/Tencent/tdesign-miniprogram/pull/4666))
  - 优化存在固定列场景的阴影效果 @anlyyao ([#4746](https://github.com/Tencent/tdesign-miniprogram/pull/4746))

### 🐞 Bug Fixes

- `ActionSheet`: 支持列表项超出滚动 @anlyyao ([#4699](https://github.com/Tencent/tdesign-miniprogram/pull/4699))
- `Calendar`: 修复 `switchMode` 为 `none` 时 `range` 无法定位到选中月份 @anlyyao ([#4750](https://github.com/Tencent/tdesign-miniprogram/pull/4750))
- `Checkbox`: 
  - 统一圆形图标描边宽度为 2px @anlyyao ([#4680](https://github.com/Tencent/tdesign-miniprogram/pull/4680))
  - 优化组件内部图标实现路径，修复 `circle` 和 `rectangle` 图标的选中和非选中态直径不一致问题 @anlyyao ([#4680](https://github.com/Tencent/tdesign-miniprogram/pull/4680))
- `Dialog`: 修复空字符串 `cancelBtn` 渲染出空白按钮 @anlyyao ([#4749](https://github.com/Tencent/tdesign-miniprogram/pull/4749))
- `DropdownMenu`: 
  - 修复 `label` 字重错误 @anlyyao ([#4712](https://github.com/Tencent/tdesign-miniprogram/pull/4712))
  - `DropdownItem` 禁用已展开的下拉菜单后，面板直接收起，不再接受选项操作 @anlyyao ([#4741](https://github.com/Tencent/tdesign-miniprogram/pull/4741))
- `Form`: 
  - 修复默认配置下日期校验不支持 `-` 分隔符的问题 @kwy404 ([#4667](https://github.com/Tencent/tdesign-miniprogram/pull/4667))
  - 调整 `FormItem` 结构使 `arrow` 仅与标签和输入框居中对齐 @anlyyao ([#4693](https://github.com/Tencent/tdesign-miniprogram/pull/4693))
- `PullDownRefresh`: 修复测量位置为 undefined 时下拉刷新区域高度计算异常 @Kk25380 ([#4745](https://github.com/Tencent/tdesign-miniprogram/pull/4745))
- `Radio`: 
  - 统一圆形图标描边宽度为 2px @anlyyao ([#4680](https://github.com/Tencent/tdesign-miniprogram/pull/4680))
  - 优化组件内部图标实现路径，修复 `circle` 图标的选中和非选中态直径不一致问题 @anlyyao ([#4680](https://github.com/Tencent/tdesign-miniprogram/pull/4680))
- `Table`: 修复 Vue2 下打包编译问题 @novlan1 ([#4676](https://github.com/Tencent/tdesign-miniprogram/pull/4676))
- `Toast`: 修复 `--td-toast-max-width` 大于 375rpx 时不生效 @Kk25380 ([#4748](https://github.com/Tencent/tdesign-miniprogram/pull/4748))
- `TreeSelect`: 
  - 修复零值/空字符串路径选择、外部值更新不同步及空选项时残留旧列的问题。 @dvd233 ([#4670](https://github.com/Tencent/tdesign-miniprogram/pull/4670))
  - 修复切换父级后选中态丢失与叶子列闪烁的问题 @anlyyao ([#4752](https://github.com/Tencent/tdesign-miniprogram/pull/4752))

### 🚧 Others

- `Style`: 统一组件分割线变量，将 `@border-level-1-color` 替换为 `@component-stroke` @anlyyao ([#4743](https://github.com/Tencent/tdesign-miniprogram/pull/4743))

## 🌈 1.0.0 `2026-10-15`

### 🚀 Features

- `Icon`: 新增  send-1-filled, send-1,  tablet-filled ,tablet 图标 @RADWIMPS426  ([icons#270](https://github.com/Tencent/tdesign-icons/pull/270)) ([icons#293](https://github.com/Tencent/tdesign-icons/pull/293)) @liweijie0812 ([#4621](https://github.com/Tencent/tdesign-miniprogram/pull/4621))
- `Upload`: 优化列表模式拖拽表现 @novlan1 ([#4626](https://github.com/Tencent/tdesign-miniprogram/pull/4626))

### 🐞 Bug Fixes

- `Icon`: 修复 usb 图标深色模式下渲染异常 @uyarn ([icons#298](https://github.com/Tencent/tdesign-icons/pull/298)) @liweijie0812 ([#4621](https://github.com/Tencent/tdesign-miniprogram/pull/4621))
- `Navbar`: 修复小程序端 `right` 插槽内容被右上角系统胶囊遮挡的问题 @novlan1 ([#4626](https://github.com/Tencent/tdesign-miniprogram/pull/4626))
- `Table`: 修复合并单元格渲染错误 @anlyyao ([#4652](https://github.com/Tencent/tdesign-miniprogram/pull/4652))
- `Tag`: 
  - 修复关闭图标点击时同时触发 `click` 事件的问题 @anlyyao ([#4611](https://github.com/Tencent/tdesign-miniprogram/pull/4611))
  - 修复圆角样式值错误 @anlyyao ([#4660](https://github.com/Tencent/tdesign-miniprogram/pull/4660))
- `Textarea`: 修复 `placeholder` 占位内容字号错误 @anlyyao ([#4661](https://github.com/Tencent/tdesign-miniprogram/pull/4661))

### 📈 Performance

- `Style`: 修正灰阶色值。深色主题：`--td-gray-color-11` 由 `#383838` 修正为 `#393939`；浅色主题：`--td-gray-color-3` 由 `#e7e7e7` 修正为 `#e8e8e8`，`--td-gray-color-4` 由 `#dcdcdc` 修正为 `#ddd`，`--td-gray-color-5` 由 `#c5c5c5` 修正为 `#c6c6c6`，`--td-gray-color-11` 由 `#383838` 修正为 `#393939` @anlyyao ([#4659](https://github.com/Tencent/tdesign-miniprogram/pull/4659))

## 🌈 0.10.3 `2026-08-06`

### 🚀 Features

- `Form`: 支持嵌套 `name` @novlan1 ([#4578](https://github.com/Tencent/tdesign-miniprogram/pull/4578))
- `Navbar`: 优化 `right` 插槽在多端的对齐与定位表现，H5/App 端不再预留胶囊按钮宽度 @novlan1 ([#4578](https://github.com/Tencent/tdesign-miniprogram/pull/4578))

### 🐞 Bug Fixes

- `Form`: 修复 `FormRule.required` 为 true 时，`requiredMark` 属性无效问题 @anlyyao ([#4555](https://github.com/Tencent/tdesign-miniprogram/pull/4555))
- `SwiperCell`: 修复缓慢拖动时的抖动问题 @novlan1 ([#4578](https://github.com/Tencent/tdesign-miniprogram/pull/4578))

## 🌈 0.10.2 `2026-07-07`

### 🚀 Features

- `Navbar`: 新增 `isHiddenInSpecialScene` 属性，表示是否销毁导航栏，仅场景值为 1433、1434、1177、1175 时有效 @novlan1 ([#4546](https://github.com/Tencent/tdesign-miniprogram/pull/4546))
- `TabBar`: `TabBarItem` 新增 `url` 和 `linkType` 属性 @novlan1 ([#4546](https://github.com/Tencent/tdesign-miniprogram/pull/4546))

### 🐞 Bug Fixes

- `Form`: 修复表单图标在小程序下展示大小问题 @novlan1 ([#4536](https://github.com/Tencent/tdesign-miniprogram/pull/4536))
- `Switch`: 修复 `TdSwitchProps` 泛型参数导致 TypeScript 类型报错的问题 @novlan1 ([#4553](https://github.com/Tencent/tdesign-miniprogram/pull/4553))
- `Textarea`: 修复 H5 端设置 `autosize` 后，文本内容超过 `maxHeight` 时无法滚动问题 @novlan1 ([#4536](https://github.com/Tencent/tdesign-miniprogram/pull/4536))
- `Indexes`: 修复点击右侧索引栏时，`click` 与 `touchend` 事件双重触发导致的锚点抖动问题 @novlan1 ([#4548](https://github.com/Tencent/tdesign-miniprogram/pull/4548))

## 🌈 0.10.1 `2026-06-24`

### 🐞 Bug Fixes

- `Button`: ⚠️ `--td-button-xx-font-size` 系列变更为 `--td-button-xx-font`；⚠️ 移除 `--td-button-font-weight`，请改用 `--td-button-xx-font`，或者[组件库级别的 css var ](https://github.com/Tencent/tdesign-miniprogram/blob/develop/packages/components/common/style/theme/_font.less)调整字号、行高、字重、字体等文本样式 @liweijie0812 ([#4501](https://github.com/Tencent/tdesign-miniprogram/pull/4501))
- `ColorPicker`: 修复 H5 下预设色彩排列问题 @novlan1 ([#4521](https://github.com/Tencent/tdesign-miniprogram/pull/4521))
- `ImageViewer`: 修复重复打开时缩放状态未重置的问题 @novlan1 ([#4514](https://github.com/Tencent/tdesign-miniprogram/pull/4514))
- `Swiper`: 修复非小程序下找不到 `getRelationNodes` 的编译报错问题 @novlan1 ([#4514](https://github.com/Tencent/tdesign-miniprogram/pull/4514))
- `TabBar`: 修复 `shape` 为 `round` 时占位高度未包含底部安全区的问题 @novlan1 ([#4521](https://github.com/Tencent/tdesign-miniprogram/pull/4521))

## 🌈 0.10.0 `2026-06-15`

### 🚀 Features

- `Typography`: 新增 `Typography` 排版组件 @novlan1 ([#4511](https://github.com/Tencent/tdesign-miniprogram/pull/4511))
- `Cascader`: 新增 `filterable`、`filter` 和 `filter-placeholder` 属性，支持搜索功能 @novlan1 ([#4511](https://github.com/Tencent/tdesign-miniprogram/pull/4511))

### 🐞 Bug Fixes

- `Image`: 修复鸿蒙下图片无法显示问题 @novlan1 ([#4511](https://github.com/Tencent/tdesign-miniprogram/pull/4511))
- `Message`: 修复连续点击时的报错问题 @novlan1 ([#4511](https://github.com/Tencent/tdesign-miniprogram/pull/4511))
- `Search`: 补全 `update:value` 事件声明，修复 `v-model:value` 语法糖告警 @novlan1 ([#4511](https://github.com/Tencent/tdesign-miniprogram/pull/4511))
- `Stepper`: 调整手动输入逻辑，输入时仅过滤非法字符，范围校验&赋值移至失焦 @novlan1 ([#4511](https://github.com/Tencent/tdesign-miniprogram/pull/4511))
- `Upload`: 修复禁用态文件样式错误（禁用态下移除操作按钮） @novlan1 ([#4511](https://github.com/Tencent/tdesign-miniprogram/pull/4511))

## 🌈 0.9.1 `2026-06-12`

### 🚀 Features

- `ActionSheet`: 新增 `preventScrollThrough` 属性 @novlan1 ([#4506](https://github.com/Tencent/tdesign-miniprogram/pull/4506))
- `Form`: 新增 `contentAlign` 属性，支持配置表单内容对齐方式 @novlan1 ([#4506](https://github.com/Tencent/tdesign-miniprogram/pull/4506))
- `ImageViewer`: 新增 `maxZoom` 属性，支持缩放 @novlan1 ([#4506](https://github.com/Tencent/tdesign-miniprogram/pull/4506))
- `Search`: 支持 `v-model` 语法糖写法 @Kriac ([#4459](https://github.com/Tencent/tdesign-miniprogram/pull/4459))

### 🐞 Bug Fixes

- `Button`: 修复图标尺寸变量错误问题 @novlan1 ([#4506](https://github.com/Tencent/tdesign-miniprogram/pull/4506))
- `Input`: 将 `change` 事件放在值更新之后 @Kriac ([#4443](https://github.com/Tencent/tdesign-miniprogram/pull/4443))
- `Picker`: 修复按钮自定义文案无效 @liweijie0812 ([#4480](https://github.com/Tencent/tdesign-miniprogram/pull/4480))
- `Table`: 修复列配置中的类名选项无效的问题 @betavs ([#4500](https://github.com/Tencent/tdesign-miniprogram/pull/4500))
- `Upload`: 修复预览图片不是当前问题 @novlan1 ([#4473](https://github.com/Tencent/tdesign-miniprogram/pull/4473))

## 🌈 0.9.0 `2026-05-08`

### 🚀 Features

- `Table`: 新增 `Table` 表格组件 @novlan1 ([#4397](https://github.com/Tencent/tdesign-miniprogram/pull/4397))
- `Segmented`: 新增 `Segmented` 分段控制器组件 @novlan1 ([#4413](https://github.com/Tencent/tdesign-miniprogram/pull/4413))

### 🐞 Bug Fixes

- `Calendar`: 修复 `type` 为 `range` 时，未滚动到目标位置的问题 @novlan1 ([#4413](https://github.com/Tencent/tdesign-miniprogram/pull/4413))
- `DropdownMenu`: 修复 `label` 回显错误问题 @novlan1 ([#4413](https://github.com/Tencent/tdesign-miniprogram/pull/4413))
- `Input`: 修复 input clearable 点击后没有及时更新双向绑定的问题 @Kriac ([#4420](https://github.com/Tencent/tdesign-miniprogram/pull/4420))
- `TabBar`: 修复 `badgeProps` 属性中的 `color` 和 `shape` 字段无效 @liweijie0812 ([#4427](https://github.com/Tencent/tdesign-miniprogram/pull/4427))

## 🌈 0.8.1 `2026-04-09`

### 🚀 Features

- `Icon`: 新增 `divider-1`, `voice-wave` 和 `keyboard-1`  图标 @uyarn ([#4395](https://github.com/Tencent/tdesign-miniprogram/pull/4395))

### 🐞 Bug Fixes

- `Form`: 修复 `FormItem` 右侧箭头深色模式颜色错误 @anlyyao ([#4384](https://github.com/Tencent/tdesign-miniprogram/pull/4384))
- `Rate`: 修复提示框层级不够被覆盖的问题 @liweijie0812 ([#4386](https://github.com/Tencent/tdesign-miniprogram/pull/4386))

## 🌈 0.8.0 `2026-03-23`

### 🚨 Breaking Changes

- `DateTimePicker`: 废弃 `custom-locale` 属性，请用 `ConfigProvider` 替换该功能 @novlan1 ([#4350](https://github.com/Tencent/tdesign-miniprogram/pull/4350))

### 🚀 Features

- `Cascader`: 新增 `PopupProps` 属性，透传至 `Popup` @novlan1 ([#4320](https://github.com/Tencent/tdesign-miniprogram/pull/4320))
- `ConfigProvider`: 新增 `ConfigProvider` 全局特性配置组件 @novlan1 ([#4350](https://github.com/Tencent/tdesign-miniprogram/pull/4350))
- `Picker`: 支持 `v-model:value` 语法糖 @novlan1 ([#4320](https://github.com/Tencent/tdesign-miniprogram/pull/4320))

### 🐞 Bug Fixes

- `ColorPicker`: 修复弹窗模式下预设颜色（swatch-colors）无法横向滚动 @novlan1 ([#4350](https://github.com/Tencent/tdesign-miniprogram/pull/4350))
- `DateTimePicker`: 修复 `format` 含非日期 `token`（如 `ddd`）时，格式化后的值回传导致 `Invalid Date` 的问题 @novlan1 ([#4320](https://github.com/Tencent/tdesign-miniprogram/pull/4320))
- `Form`: 修复 `required-mark` 无效问题 @novlan1 ([#4350](https://github.com/Tencent/tdesign-miniprogram/pull/4350))
- `Tabs`: 修复开启 `animation` 和 `lazy` 时，跳跃切换选项卡内容区域显示异常的问题 @novlan1 ([#4350](https://github.com/Tencent/tdesign-miniprogram/pull/4350))
- `Toast`: 修复 `setup` 语法下，函数式调用时找不到实例的问题 @novlan1 ([#4312](https://github.com/Tencent/tdesign-miniprogram/pull/4312))
- `Upload`: 
  - 修复 `@upload-disabled-mask` 变量默认值错误 @anlyyao ([#4303](https://github.com/Tencent/tdesign-miniprogram/pull/4303))
  - 修复 H5 环境下回调中 URL 错误问题 @novlan1 ([#4320](https://github.com/Tencent/tdesign-miniprogram/pull/4320))

## 🌈 0.7.3 `2026-03-04`

### 🐞 Bug Fixes

- `Button`: 去除多余动画效果 @novlan1 ([#4305](https://github.com/Tencent/tdesign-miniprogram/pull/4305))
- `Dialog`: 修复确认/取消按钮不显示问题 @novlan1 ([#4305](https://github.com/Tencent/tdesign-miniprogram/pull/4305))
- `Theme`: 修复 `index.css` 尺寸值错误的问题 @liweijie0812 ([#4290](https://github.com/Tencent/tdesign-miniprogram/pull/4290))

## 🌈 0.7.2 `2026-02-26`

### 🚀 Features

- `Calendar`: 新增 `PopupProps` 属性，透传至 `Popup` @novlan1 ([#4264](https://github.com/Tencent/tdesign-miniprogram/pull/4264))
- `Navbar`: 支持监听页面变化，重新计算尺寸 @novlan1 ([#4282](https://github.com/Tencent/tdesign-miniprogram/pull/4282))

### 🐞 Bug Fixes

- `Button`: 修复 `icon.size` 不生效问题 @novlan1 ([#4264](https://github.com/Tencent/tdesign-miniprogram/pull/4264))
- `Form`: 修改边距错误问题 @novlan1 ([#4282](https://github.com/Tencent/tdesign-miniprogram/pull/4282))
- `Search`: 修复 `value` 未监听问题 @novlan1 ([#4264](https://github.com/Tencent/tdesign-miniprogram/pull/4264))

## 🌈 0.7.1 `2026-02-04`

### 🚀 Features

- `ActionSheet`: 为 `items` 子项的 `icon` 字段新增 `object` 类型，支持透传到 `TIcon` 组件 @novlan1 ([#4255](https://github.com/Tencent/tdesign-miniprogram/pull/4255))
- `Button`: 新增 `activity-type`，`entrance-path` 和 `need-show-entrance` 属性 @novlan1 ([#4255](https://github.com/Tencent/tdesign-miniprogram/pull/4255))
- `Icon`: 新增 217 个与人工智能、文档、徽标和文件相关的图标 @novlan1 ([#4255](https://github.com/Tencent/tdesign-miniprogram/pull/4255))
- `Search`: 为 `change` 事件新增 `trigger` 参数，表示触发源 @novlan1 ([#4255](https://github.com/Tencent/tdesign-miniprogram/pull/4255))

## 🌈 0.7.0 `2026-01-30`

### 🚀 Features

- `ActionSheet`: `item` 属性补充 `description` 字段 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Badge`: 
  - `shape` 属性新增 `ribbon-right/ribbon-left/triangle-right/triangle-left` 可选项，其中 `ribbon` 与 `ribbon-right` 等效 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 优化 `ribbon` 实现，改用 `background: linear-gradient()`，移除伪元素相关样式 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Calendar`: 新增 `allowSameDay` 属性，允许 `type='range'` 场景的起止时间相同 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Cascader`: 
  - 支持通过 `keys` 属性定义 `children / disabled` 在 `options` 中对应的字段别名 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 新增 `middle-content` 插槽，用于自定义中间区域内容  @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `CollapsePanel`: 新增 `--td-collapse-disabled-color` 和 `--td-collapse-left-icon-color`，用于自定义禁用态颜色和左侧图标颜色 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `ImageViewer`: 新增 `image-props` 属性 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Navbar`: 新增 `placeholder` 属性，默认值为 `false`；新增 `zIndex` 属性，默认值为 `1` @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Picker`: 
  - 优化性能减少掉帧 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 优化大量数据时列表滚动性能 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - `itemHeight` 默认单位改用 `px`，避免单位转换带来的精度问题 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 新增 `visibleItemCount` 属性，可自定义可视区域 `PickerItem` 的子项个数 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Popover`: 
  - 新增 `fixed` API，适用于触发元素为 `fixed` 场景。⚠️ 当触发元素为 `fixed` 时，除了需要显示指定 `fixed` 属性为 `true`，还需在触发元素层添加 `t-popover-wrapper--fixed` 类，用于定位触发元素 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 新增 `--td-popover-[theme]-color` 和 `--td-popover-[theme]-bg-color` 系列 `CSS Vars` @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `QRCode`: 组件新增 `init()`，用于外部调用，重新绘制二维码 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Search`: 
  - 确保点击清空按钮后，组件内容清空但保持聚焦 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 新增 `cursor-color` 属性 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `SidebarItem`: 
  - 新增默认插槽，可自定义侧边栏子项内容 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 支持由标签内容撑开高度 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 完善激活项的前缀和后缀元素显示逻辑 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `TabBar`: 新增 `placeholder` 属性，默认值为 `false`；新增 `zIndex` 属性，默认值为 `1` @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))

### 🐞 Bug Fixes

- `ActionSheet`: 
  - 修复左对齐场景下，子项 `border` 左间距错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复 `grid` 主题 + 无 `description` 描述文本场景下，顶部间距错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - `list` 主题最后一项不应设置底边框 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复 `item` 属性的 `disabled` 配置无效 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `BackTop`: 修复文本字重错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Badge`: 修复 `count` 插槽异常 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Calendar`: 
  - 修复 `value[]` 结合 `swich-mode` 时，初始化错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复翻页按钮状态错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Checkbox`: 修复 `icon` 属性使用 `svg` 资源时在 `iOS` 上不显示 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `CollapsePanel`: 
  - 修复深色模式下面板右侧图标颜色错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复左侧图标颜色错误，默认主题色，支持使用 `css vars` 自定义 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `ColorPicker`: 修复组件深色模式背景、边框、文本色错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `DateTimePicker`: 修复插槽名重复导致的控制台告警 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `DropdownItem`: 修复在 `iOS 26` 中弹窗定位不准 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Fab`: 修复 `yBounds` 未传值时，控制台报错问题 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Grid`: 修复 `column` 小于 4 或大于 4 时，文本字号大小错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Message`: 修复 `error` 主题图标错误  @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Picker`: 
  - 修复 `autoClose` 为 `false` 时，点击遮罩层会重置选项为拨动前选项值的问题 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复平铺模式 `value` 变化未能准确监听 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复 `keys` 动态变更时，子项列表数据不显示 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复 `popupProps.showOverlay` 无效 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Popup`: 修复 `duration` 参数无效的问题 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Progress`: 
  - 修复深色模式下环形进度条内部背景色错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复环形进度条内部文本间距错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复深色模式下环形进度条内部背景色错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复环形进度条内部文本间距错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Slider`: 修复受控 + 双游标滑块模式下陷入死循环的问题 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `SwipeCell`: 消除 `IntersectionObserver is using slowest path` 警告 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `TabBar`: 修复子项背景色叠加的问题 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Tabs`: 消除 `IntersectionObserver is using slowest path` 警告 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Toast`: 
  - 修复 `Toast` 嵌套调用时 `close` 回调陷入循环的问题 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复弹窗与遮罩消失不同步的问题 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复圆角样式错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复 `showOverlay` 和 `preventScrollThrough` 均为 `true` 时，遮罩背景色错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `Upload`: 
  - 修复企业微信/桌面端环境中部分机型无法唤起上传 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复当 `request-method` 返回 `Promise` 时，无法上传的问题 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复 `draggable` 值变换时组件显示错误 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
  - 修复拖拽结束后拖拽元素 `zIndex` 异常 @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))

### 🚧 Others

- `改用 Font token`，调整部分组件的 CSS Vars @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))
- `--td-xx-icon-font-size` 统一更名为 `--td-xx-icon-size` @novlan1 ([#4201](https://github.com/Tencent/tdesign-miniprogram/pull/4201))

## 🌈 0.6.3 `2026-01-05`

### 🚀 Features

- `Form`: 支持 `change` 类型 `trigger` @novlan1 ([#143](https://github.com/novlan1/tdesign-uniapp/pull/143))
- `Image`: 点击事件不禁用冒泡 @novlan1 ([#142](https://github.com/novlan1/tdesign-uniapp/pull/142))

## 🌈 0.6.2 `2025-12-30`

### 🐞 Bug Fixes

- `DateTimePicker`: 修复滚动日期时其他列向上跳动问题 @novlan1 ([#138](https://github.com/novlan1/tdesign-uniapp/pull/138))

## 🌈 0.6.1 `2025-12-29`

### 🚀 Features

- `Navbar`: 增加 `right` 插槽 @novlan1 ([#136](https://github.com/novlan1/tdesign-uniapp/pull/136))

### 🐞 Bug Fixes

- `Upload`: 修复小程序下图片点击事件不触发问题 @novlan1 ([#136](https://github.com/novlan1/tdesign-uniapp/pull/136))

## 🌈 0.6.0 `2025-12-17` 

### 🚀 Features

- `Popover`: 新增组件 @novlan1 ([#126](https://github.com/novlan1/tdesign-uniapp/pull/126))

## 🌈 0.5.9 `2025-12-11`

### 🐞 Bug Fixes

- `Input`: 修复数据回显问题 @novlan1 ([#121](https://github.com/novlan1/tdesign-uniapp/pull/121))

## 🌈 0.5.8 `2025-12-01`

### 🚀 Features

- `Form`: 新增 `contentAlign` 属性 @novlan1 ([#115](https://github.com/novlan1/tdesign-uniapp/pull/115))

### 🐞 Bug Fixes

- `SwipeCell`: 修复多个组件共存时的复位问题 @novlan1 ([#114](https://github.com/novlan1/tdesign-uniapp/pull/114))
- `Form`: 修复 `help/label` 插槽不存在的问题 @novlan1 ([#115](https://github.com/novlan1/tdesign-uniapp/pull/115))

## 🌈 0.5.7 `2025-11-27`

### 🚀 Features

- `Textarea`: 支持 `v-model:value` @novlan1 ([#102](https://github.com/novlan1/tdesign-uniapp/pull/102))
- `Toast`: 函数式调用组件时，支持组件 Dom 预埋在页面下 @novlan1 ([#103](https://github.com/novlan1/tdesign-uniapp/pull/103))

### 🐞 Bug Fixes

- `Input`: 修复 `clear` 事件的意外冒泡问题 @novlan1 ([#100](https://github.com/novlan1/tdesign-uniapp/pull/100))
- `Calendar`: 修复 `switchMode` 为 `year-month` 时的编译问题 @novlan1 ([#106](https://github.com/novlan1/tdesign-uniapp/pull/106))

## 🌈 0.5.6 `2025-11-25`

### 🚀 Features

- `Popup`: 支持 `v-model:visible` @novlan1 ([#90](https://github.com/novlan1/tdesign-uniapp/pull/90))
- `Form`: 支持 `validate` 方法传参 @novlan1 ([#90](https://github.com/novlan1/tdesign-uniapp/pull/90))
- `Input`: 支持 `v-model:value` @novlan1 ([#89](https://github.com/novlan1/tdesign-uniapp/pull/89))

### 🐞 Bug Fixes

- `Form`: 修复深色模式背景错误问题 @novlan1 ([#91](https://github.com/novlan1/tdesign-uniapp/pull/91))

## 🌈 0.5.5 `2025-11-17`

### 🚀 Features

- `Picker`: 支持 `v-model:visible` 语法糖 @novlan1 ([#77](https://github.com/novlan1/tdesign-uniapp/pull/77))
- `PullDownRefresh`: 修改 `dragstart/dragging/dragend` 事件参数为 `TouchEvent` @novlan1 ([#63](https://github.com/novlan1/tdesign-uniapp/pull/63))

### 🐞 Bug Fixes

- `Input`: 修复 `readonly` 时点击无效问题 @novlan1 ([#76](https://github.com/novlan1/tdesign-uniapp/pull/76))
- `PullDownRefresh`: 修复加载中再次点击时触发的 `value` 变化问题 @novlan1 ([#63](https://github.com/novlan1/tdesign-uniapp/pull/63))

## 🌈 0.5.4 `2025-11-14`

### 🐞 Bug Fixes

- `DropdownMenu`: 修复使用自带导航栏时的高度错误 @novlan1 ([#56](https://github.com/novlan1/tdesign-uniapp/pull/56))

## 🌈 0.5.3 `2025-11-12`

### 🐞 Bug Fixes

- `Form`: 修复 `FormItem` 中 `padding` 错误问题 @novlan1

### 🚧 Others

- site: 使用 `history` 模式 @novlan1 ([#35](https://github.com/novlan1/tdesign-uniapp/pull/35))
- ci: 使用多种 CI @novlan1 ([#42](https://github.com/novlan1/tdesign-uniapp/pull/42))

## 🌈 0.5.2 `2025-11-10`

### 🐞 Bug Fixes

- `Popup`: 修复滚动穿透问题 @novlan1 ([#33](https://github.com/novlan1/tdesign-uniapp/pull/33))
- `Tabs`: 修复 `scroll-view` 事件参数问题 @novlan1 ([#32](https://github.com/novlan1/tdesign-uniapp/pull/32))

## 🌈 0.5.1 `2025-11-07`

### 🚀 Features

- `PullDownRefresh`: 支持 `successDuration` 属性 @novlan1 ([#29](https://github.com/novlan1/tdesign-uniapp/pull/29))
