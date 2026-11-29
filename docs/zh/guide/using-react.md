---
description: 在 Markdown 中直接使用 React：JSX、组件、页面状态与客户端专属内容。
outline: deep
---

# 在 Markdown 中使用 React {#using-react-in-markdown}

每个 Markdown 文件都会被当作一个 React 页面组件来编译。你可以在正文里直接写 JSX、导入组件，或者在页面的 `<script>` 里定义状态和组件。

::: tip 正文里的花括号是字面量
Markdown 正文里的 `{…}` 不会被求值；要输出动态内容，用 JSX：`<>{表达式}</>`。
:::

::: tip SSR 兼容性
所有代码都要能在服务端运行。不要在组件顶层直接读写 `window` / `document`，浏览器专属逻辑请放进 `useEffect` 或 `<ClientOnly>` 里。详见 [SSR 兼容性](./ssr-compat)。
:::

## 表达式 {#expressions}

正文里的 `{…}`、`{{…}}` 都会原样显示，不会被求值。要输出动态值，用 `<>{…}</>` 包起来：

**输入**

```md
{1 + 1}           会显示成字面文本 {1 + 1}
<>{1 + 1}</>      会求值成 2
```

**输出**

这段文字里的 {1 + 1} 会原样显示。

`<>{1 + 1}</>` 会求值成：<>{1 + 1}</>

`<>{…}</>` 可以放在句子中间，也可以单独成行：

```md
当前计数：<>{count}</>

<>{items.map((item) => <li key={item.id}>{item.name}</li>)}</>
```

::: warning 不要直接渲染对象
`<>{…}</>` 里只能放字符串、数字、元素或数组。`useData()` 返回的 `page` / `theme` / `frontmatter` 是对象，直接放进去会在浏览器里报 “Objects are not valid as a React child”。请只取需要的字段，或用 `JSON.stringify()` 转成字符串：

```md
<>{page.title}</>
<>{JSON.stringify(page)}</>
```
:::

## HTML 与 JSX {#html-and-jsx}

正文里可以直接写 HTML 标签或 React 组件：

```md
行内：<b>加粗</b>、<Badge type="tip" text="new" />

整行：<CustomComponent />
```

属性按 JSX 写：普通字符串用 `"…"`，表达式或变量用 `{…}`，事件用驼峰命名。

| 场景       | 写法                                                  |
| ---------- | ----------------------------------------------------- |
| 传 props   | `<Badge text={title} />`                              |
| 点击事件   | `<button onClick={inc}>+1</button>`                   |
| class      | `className={active ? 'active' : ''}`                  |
| 条件渲染   | `{ok && <Content />}`                                 |
| 列表渲染   | `{items.map((item) => <Item key={item.id} />)}`        |

属性名或语法不合法时会在编译期报错，不会被静默忽略。

## `<script>` 块 {#script}

根级 `<script>` 块要放在 frontmatter **之后**：

```md
---
title: 我的页面
---

<script>
import { useState } from 'react'
</script>

# 正文
```

块里的内容有两种位置：

- **`import` 和具名导出**（`export function` / `export const`）会被提升到模块顶层，可以在正文里当组件用；
- **其余语句**属于页面作用域，正文里的 `<>{…}</>` 和 JSX 可以直接引用它们。

### 定义组件 {#defining-components}

```md
<script>
import { useState } from 'react'

export function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(count + 1)}>count: {count}</button>
}
</script>

<Counter />
```

实际效果：

<script>
import { useState } from 'react'

export function Counter() {
  const [count, setCount] = useState(0)
  return (
    <button
      style={{ border: '1px solid var(--vp-c-brand-1)', borderRadius: 8, padding: '4px 14px', cursor: 'pointer' }}
      onClick={() => setCount(count + 1)}
    >
      count: {count}
    </button>
  )
}
</script>

<Counter />

### 页面状态 {#page-state}

如果只是给当前页面加一点交互，可以直接把 `useState` 写在页面作用域里，正文用 `<>{…}</>` 读取：

```md
<script>
import { useState } from 'react'

const [count, setCount] = useState(0)
</script>

当前计数：<>{count}</>

<button onClick={() => setCount(count + 1)}>+1</button>
```

实际效果：

<script>
const [count, setCount] = useState(0)
</script>

当前计数：<>{count}</>

<button onClick={() => setCount(count + 1)}>+1</button>

### 读取页面数据：`useData` {#using-data}

[`useData`](../reference/runtime-api#usedata) 提供当前页面的标题、frontmatter、主题配置等：

```md
<script>
import { useData } from 'vitepress-react'

const { page, frontmatter } = useData()
</script>

当前页面：<>{page.title}</>
```

实际效果：

<script>
import { useData } from 'vitepress-react'

const { page, frontmatter } = useData()
</script>

当前页面：<>{page.title}</>

## 使用组件 {#using-components}

### 在页面里导入组件 {#importing-components}

只在一两个页面用到的组件，直接在该页面的 `<script>` 里导入即可。这样它只会在需要时加载：

```md
<script>
import CustomComponent from '../../components/CustomComponent.tsx'
</script>

# 文档

<CustomComponent />
```

组件名必须是 **PascalCase**，并且要先导入或具名导出。未定义的组件会在渲染时报 `Foo is not defined`。

### 使用默认主题组件 {#theme-components}

默认主题导出的组件从 `vitepress-react/theme` 导入，例如团队页组件：

```md
<script>
import { VPTeamMembers } from 'vitepress-react/theme'

const members = [
  { avatar: '/team/a.png', name: 'Alice', title: 'Creator' }
]
</script>

<VPTeamMembers size="small" members={members} />
```

`<Badge>` / `<VPBadge>` 不需要手动导入，Markdown 里可以直接写。

::: tip 想在多个页面复用组件
Markdown 页面没有全局组件注册：每个页面需要用到的组件要在自己的 `<script>` 里导入。需要在所有页面出现的组件，放到主题的 `Layout` 或 [扩展默认主题](./extending-default-theme)里的插槽/布局中；只在部分页面复用的组件，仍然建议按页面显式导入。
:::

### 在标题中使用组件 {#components-in-headings}

标题里的 JSX 会正常渲染，但**锚点 id 和大纲文本只取纯文本**：

| Markdown                                   | 解析出的标题   |
| ------------------------------------------ | -------------- |
| `# 文档 <Badge type="info" text="new" />`  | `文档`         |
| `# 计数 <>{count}</>`                      | `计数`         |
| ``# 文档 `<Badge/>` ``                     | `文档 <Badge/>` |

标题里的组件示例：

<script>
import ComponentInHeader from '../../components/ComponentInHeader.tsx'
</script>

#### 把组件放进标题 <ComponentInHeader />

## 多行 JSX {#multiline}

一整块 JSX 可以直接写 `<>…</>`，支持跨多行和空行：

```md
<>
  <ul>
    {items.map((item) => (
      <li key={item.id}>{item.name}</li>
    ))}
  </ul>
</>
```

如果内容不以 `<>` 开头，或者你希望用显式的 `:::` 收尾，可以用 `::: react` 容器：

```md
::: react
<ul>
  {items.map(item => <li key={item.id}>{item.name}</li>)}
</ul>
:::
```

## 代码块 {#code-blocks}

代码块和行内代码里的内容永远按字面显示，不会执行，也不需要转义：

````md
```text
Hello {1 + 1}
```
````

```text
Hello {1 + 1}
```

## 样式 {#styles}

- **全局样式**：根级 `<style>` 会作为全站样式注入。
- **页面级样式**：想只作用于当前页面时，使用 `<style scoped>` 或导入 `*.scoped.css`，并开启 `themeConfig.markdownScopedCss`。用法见 [md 页面的 scoped 样式](./md-scoped-demo)。
- **CSS 预处理器**：Vite 内置支持 `.scss` / `.sass` / `.less` / `.styl` / `.stylus`，安装对应预处理器即可在 `<style lang="scss">` 或组件样式文件里使用。

## 只在浏览器运行 {#client-only}

有些组件依赖 `window` / `document`，或者需要挂到 `body` 上。用 `<ClientOnly>` 让它们只在浏览器渲染，并记得导入：

```md
<script>
import { ClientOnly } from 'vitepress-react'
import { createPortal } from 'react-dom'

export function Toast() {
  return createPortal(<div className="toast">hello</div>, document.body)
}
</script>

<ClientOnly>
  <Toast />
</ClientOnly>
```

`ClientOnly` 之外的代码仍然会在服务端执行；任何浏览器专属逻辑都要放进 `useEffect` 或 `ClientOnly` 里，否则构建会失败。

## 常见问题 {#troubleshooting}

| 现象                                             | 原因 / 解决                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------ |
| 编译错误（`Unexpected token` 等）                 | 附近有非法 JSX（属性名、未闭合标签等）；改成合法的 JSX 写法                |
| `Objects are not valid as a React child`         | `<>{…}</>` 里放了对象；取字段或 `JSON.stringify()`                        |
| `Foo is not defined`                             | 组件没有导入；在 `<script>` 里 `import Foo from …`                        |
| 标签被当作文本显示                               | 标签没有闭合，或写在了会按字面处理的上下文里                              |
| 页面里访问 `window` 构建失败                      | 把访问移进 `useEffect` 或用 `<ClientOnly>` 包起来                         |
