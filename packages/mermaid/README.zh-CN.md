# @mdit-react/mermaid

[English](./README.md) | 简体中文

在 Markdown 里渲染 Mermaid 图表，支持缩放、拖拽和全屏查看。

包提供 Node 侧的 `:::mermaid` 容器插件，以及浏览器里负责渲染的 React 组件。为 [vitepress-react](https://github.com/ALiuYiLin/vitepress-react) 设计。

## 安装

```bash
pnpm add -D @mdit-react/mermaid
```

`mermaid` 本身是该包的依赖，会自动安装。

## 配置

### 1. 注册 markdown-it 插件

```ts
// .vitepress-react/config.ts
import { defineConfig } from 'vitepress-react'
import { mermaidPlugin } from '@mdit-react/mermaid'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(mermaidPlugin)
    }
  }
})
```

### 2. 引入样式

```ts
// .vitepress-react/theme/index.ts
import Theme from 'vitepress-react/theme'
import '@mdit-react/mermaid/style.css'

export default Theme
```

### 3. 在 Markdown 中使用

```md
:::mermaid
graph TD
  A[Markdown] --> B[Mermaid 组件]
  B --> C[SVG]
:::
```

`:::mermaid` 会自动把 `import { Mermaid } from '@mdit-react/mermaid/runtime'` 注入页面模块；如果页面里已有同名显式导入，以显式导入为准。

图表在客户端渲染，会跟随明暗主题，并支持 Ctrl/Cmd + 滚轮缩放、拖动平移、重置和全屏。

## 选项

| 选项            | 类型     | 默认值      | 说明                                      |
| --------------- | -------- | ----------- | ----------------------------------------- |
| `componentName` | `string` | `'Mermaid'` | 插件生成的组件标签名（必须是 PascalCase） |

## 导出

| 导入                             | 运行环境     | 内容                   |
| -------------------------------- | ------------ | ---------------------- |
| `@mdit-react/mermaid`            | Node（构建） | `mermaidPlugin`、类型  |
| `@mdit-react/mermaid/runtime`    | React / SSR  | `Mermaid`、类型        |
| `@mdit-react/mermaid/style.css`  | 浏览器       | 默认样式               |

## 说明

- `Mermaid` 动态导入 `mermaid`，只有真正渲染图表时才加载图表库。
- 组件对 SSR 安全：服务端渲染源码兜底，水合后再绘制 SVG。
- 图表使用 `securityLevel: 'loose'` 渲染，只应使用可信的图表源码。

## License

MIT
