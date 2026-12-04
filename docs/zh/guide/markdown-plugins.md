---
description: 为 vitepress-react 站点安装 Demo、Mermaid 与 Markmap 三个独立的 Markdown 插件：示例块、图表与思维导图。
---

# Markdown 插件：Demo、Mermaid 与 Markmap {#markdown-plugins}

::: warning 这些插件需要自行安装
`@mdit-react/demo`、`@mdit-react/mermaid` 和 `@mdit-react/markmap` 是**独立的配套包**，不是 vitepress-react 内置的 Markdown 扩展。需要先安装、再在站点配置里注册，插件才会生效。

vitepress-react 自带的 Markdown 扩展（容器、代码组、高亮、锚点等）见 [Markdown 扩展](./markdown)。
:::

三个插件分别做三件事：

- **Demo**：`:::demo` 读取一个示例组件文件，渲染示例 + 可折叠源码 + 复制按钮。
- **Mermaid**：`:::mermaid` 把 Mermaid 代码块渲染成可缩放、可全屏的图表。
- **Markmap**：`:::markmap` 把 Markdown 大纲渲染成可缩放、可折叠的思维导图。

## 安装 {#install}

```bash
pnpm add -D @mdit-react/demo @mdit-react/mermaid @mdit-react/markmap
```

## 配置 {#setup}

在站点配置的 `markdown.config` 里注册插件：

```ts
// .vitepress-react/config.ts
import { defineConfig } from 'vitepress-react'
import { demoPlugin } from '@mdit-react/demo'
import { markmapPlugin } from '@mdit-react/markmap'
import { mermaidPlugin } from '@mdit-react/mermaid'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(demoPlugin, {
        // 示例源码目录，相对 docs 根目录
        examplesDir: 'examples'
      })
      md.use(mermaidPlugin)
      md.use(markmapPlugin)
    }
  }
})
```

在主题入口引入三个包的样式：

```ts
// .vitepress-react/theme/index.ts
import Theme from 'vitepress-react/theme'
import '@mdit-react/demo/style.css'
import '@mdit-react/mermaid/style.css'
import '@mdit-react/markmap/style.css'

export default Theme
```

## Demo 示例块 {#demo}

### 准备示例组件 {#demo-example}

在 `examples/demo/counter.tsx` 放一个普通的 React 组件：

```tsx
// examples/demo/counter.tsx
import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(count + 1)}>count: {count}</button>
}
```

### 注册示例组件 {#demo-registry}

包本身不知道你的示例目录，所以用一个几行的 wrapper 把 `import.meta.glob` 的结果交给 `createDemo`：

```tsx
// .vitepress-react/components/Demo.tsx
import { createDemo } from '@mdit-react/demo/runtime'
import type { DemoModule } from '@mdit-react/demo/runtime'

export const Demo = createDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.tsx', { eager: true })
)
```

这个 wrapper 只写一次；之后每个页面导入它即可：

```md
<script>
import { Demo } from '../../.vitepress-react/components/Demo.tsx'
</script>
```

### 使用 {#demo-usage}

```md
:::demo 一个计数器，点击按钮会增加计数
demo/counter
:::
```

第一行是描述，第二行是 `examplesDir` 下的示例路径（不带扩展名），`:::` 结束。

实际效果：

<script>
import { Demo } from '../../.vitepress-react/components/Demo.tsx'
</script>

:::demo 一个计数器，点击按钮会增加计数，展开源码可以看到 `examples/demo/counter.tsx`
demo/counter
:::

::: tip 路径规则
`demo/counter` 会解析到 `examplesDir/demo/counter.tsx`（默认 `examples/demo/counter.tsx`，相对 docs 根目录）。文件不存在时构建会直接报错，并给出解析后的绝对路径。
:::

## Mermaid 图表 {#mermaid}

### 导入组件 {#mermaid-import}

在页面里导入 `Mermaid` 组件：

```md
<script>
import { Mermaid } from '../../.vitepress-react/components/Mermaid.tsx'
</script>
```

或者直接从包导入：

```md
<script>
import { Mermaid } from '@mdit-react/mermaid/runtime'
</script>
```

### 使用 {#mermaid-usage}

```md
:::mermaid
graph TD
  A[Markdown] --> B[Mermaid 组件]
  B --> C[SVG]
:::
```

实际效果：

<script>
import { Mermaid } from '../../.vitepress-react/components/Mermaid.tsx'
</script>

:::mermaid
graph TD
  A[Markdown] --> B[Mermaid 组件]
  B --> C[SVG]
:::

图表支持 Ctrl/Cmd + 滚轮缩放、拖动平移、全屏查看；主题切换时会自动重新渲染。

## Markmap 思维导图 {#markmap}

### 导入组件 {#markmap-import}

在页面里导入 `Markmap` 组件：

```md
<script>
import { Markmap } from '../../.vitepress-react/components/Markmap.tsx'
</script>
```

或者直接从包导入：

```md
<script>
import { Markmap } from '@mdit-react/markmap/runtime'
</script>
```

### 使用 {#markmap-usage}

```md
:::markmap
# vitepress-react
## 编译
- Markdown
- JSX 区域识别
## 渲染
- React 组件
- SSR
:::
```

实际效果：

<script>
import { Markmap } from '../../.vitepress-react/components/Markmap.tsx'
</script>

:::markmap
# vitepress-react
## 编译
- Markdown
- JSX 区域识别
## 渲染
- React 组件
- SSR
:::

Markmap 支持拖动平移、滚轮缩放、点击节点折叠，右上角工具栏提供缩放、适配视图和展开全部；颜色会跟随站点明暗主题切换。

## 选项 {#options}

### `demoPlugin`

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `examplesDir` | `string` | `'examples'` | 示例源码目录，相对 docs 根目录，也可传绝对路径 |
| `extension` | `string` | `'.tsx'` | 示例文件扩展名 |
| `componentName` | `string` | `'Demo'` | 生成的组件标签名（PascalCase） |

### `mermaidPlugin`

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `componentName` | `string` | `'Mermaid'` | 生成的组件标签名（PascalCase） |

### `markmapPlugin`

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `componentName` | `string` | `'Markmap'` | 生成的组件标签名（PascalCase） |

`Markmap` 组件还支持 `height`（默认 `420`）、`toolbar`（默认 `true`）和 `foldLevel` 属性。

## 常见问题 {#troubleshooting}

| 现象 | 原因 / 解决 |
| --- | --- |
| `:::demo 找不到示例文件：...` | 路径写错，或 `examplesDir` 不是 docs 根目录下的相对路径 |
| 示例区域显示“未找到示例组件” | wrapper 的 `import.meta.glob` 路径没覆盖到示例文件，或示例没有 `default` 导出 |
| 页面报 `Demo is not defined` | 页面 `<script>` 里没有导入 wrapper 组件 |
| Mermaid 不渲染 | 页面没有导入 `Mermaid` 组件，或没有引入 `@mdit-react/mermaid/style.css` |
| Markmap 不渲染 | 页面没有导入 `Markmap` 组件，或没有引入 `@mdit-react/markmap/style.css` |
| Markmap 显示 `:::markmap 内容不能为空` | 容器里没有 Markdown 大纲；至少写一个标题或列表 |
| 样式缺失 | 主题入口漏了 `@mdit-react/demo/style.css` / `@mdit-react/mermaid/style.css` / `@mdit-react/markmap/style.css` |
