# @mdit-react/markmap

[English](./README.md) | 简体中文

在 Markdown 里渲染 [Markmap](https://github.com/markmap/markmap) 思维导图。

包内提供一个 Node 侧的 markdown-it 插件（识别 `:::markmap` 容器）和一个在浏览器中渲染的 React 组件，面向 [vitepress-react](https://github.com/ALiuYiLin/vitepress-react)。

## 安装

```bash
pnpm add -D @mdit-react/markmap
```

`@markmap/parse`、`@markmap/view`、`@markmap/toolbar` 都是本包的依赖，会自动安装。

## 配置

### 1. 注册 markdown-it 插件

```ts
// .vitepress-react/config.ts
import { defineConfig } from 'vitepress-react'
import { markmapPlugin } from '@mdit-react/markmap'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(markmapPlugin)
    }
  }
})
```

### 2. 引入样式

```ts
// .vitepress-react/theme/index.ts
import Theme from 'vitepress-react/theme'
import '@mdit-react/markmap/style.css'

export default Theme
```

### 3. 在 Markdown 中使用

```md
:::markmap
# 项目
## 编译
- Markdown
- JSX 区域识别
## 渲染
- React 组件
- SSR
:::
```

`:::markmap` 会自动把 `import { Markmap } from '@mdit-react/markmap/runtime'` 注入页面模块；如果页面里已有同名显式导入，以显式导入为准。

思维导图在客户端渲染，跟随站点明暗主题，支持拖动平移、滚轮缩放、点击节点折叠，右上角工具栏提供缩放、适配视图与展开全部。

## 选项

| 选项            | 类型     | 默认值      | 说明                                    |
| --------------- | -------- | ----------- | --------------------------------------- |
| `componentName` | `string` | `'Markmap'` | 插件生成的组件标签名（必须是 PascalCase） |

### `Markmap` 组件

| 属性        | 类型               | 默认值 | 说明                           |
| ----------- | ------------------ | ------ | ------------------------------ |
| `code`      | `string`           | —      | 插件写入的编码后 Markdown 源码 |
| `height`    | `number \| string` | `420`  | 画布高度                       |
| `toolbar`   | `boolean`          | `true` | 是否显示缩放 / 折叠工具栏      |
| `foldLevel` | `number`           | —      | 初始折叠层级；不传则全部展开   |

## 导出

| 导入路径                        | 环境              | 内容                    |
| ------------------------------- | ----------------- | ----------------------- |
| `@mdit-react/markmap`           | Node（构建时）    | `markmapPlugin`、类型   |
| `@mdit-react/markmap/runtime`   | React / SSR       | `Markmap`、类型         |
| `@mdit-react/markmap/style.css` | 浏览器            | 默认样式                |

## 说明

- `Markmap` 动态加载 `@markmap/parse` 与 `@markmap/view`，只有真正渲染思维导图时才会加载这些库。
- 组件对 SSR 安全：服务端渲染 Markdown 源码 fallback，水合后再绘制导图。
- Markmap 会丢弃源码里的原始 HTML。标题和列表项会成为节点，段落与代码块会成为备注。
