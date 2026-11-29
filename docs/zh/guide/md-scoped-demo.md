---
title: md 页面 scoped 样式
description: 在 Markdown 页面里写只作用于当前页面的 scoped 样式：内联 <style scoped> 与外部 *.scoped.css。
---

# md 页面 scoped 样式

Markdown 页面里的普通 `<style>` 是全站生效的。开启 scoped 样式后，可以只给当前页面写样式：

- 内联：`<style scoped>…</style>`
- 外部文件：`*.scoped.css`，在页面里 `import`

scoped 样式只会命中当前页面，不会影响其它页面。

<!-- 本页实时示例需要的真实导入，见「用法二」 -->

<script>
import './md-scoped-demo.scoped.css'
</script>

## 启用

1. 安装插件：

```bash
pnpm add -D @10coding/vite-plugin-jsx-scoped
```

2. 在站点配置里打开开关并注册插件：

```ts
// .vitepress-react/config.ts
import jsxScopedVitePlugin from '@10coding/vite-plugin-jsx-scoped'
import { defineConfig } from 'vitepress-react'

export default defineConfig({
  themeConfig: {
    // 开启 md 页面 scoped 样式
    markdownScopedCss: true
  },
  vite: {
    plugins: [jsxScopedVitePlugin()]
  }
})
```

`markdownScopedCss: true` 是开关，`jsxScopedVitePlugin()` 负责编译 scoped 样式，两者都要配置。没有使用 scoped 样式的页面不受影响。

## 用法一：内联 `<style scoped>`

给正文元素加类：

- 标题：写在行尾，例如 `## 标题 {.class}`
- 段落：在段落后面单独一行写 `{.class}`
- 行内文字：`文字{.class}`

```md
## 卡片标题 {.scoped-card-title}

<style scoped>
.scoped-card-title {
  color: var(--vp-c-brand-1);
  border-bottom: 2px solid var(--vp-c-brand-2);
}
</style>
```

实时效果：

#### 这就是标题 {.md-scoped-live-title}

<style scoped>
.md-scoped-live-title {
  color: var(--vp-c-brand-1);
  border-bottom: 2px solid var(--vp-c-brand-2);
}
.md-scoped-live-title:hover {
  text-decoration: underline;
}
</style>

悬停标题会显示下划线，这些规则只作用于当前页面。

`<style scoped>` 也支持 `lang` 属性，站点安装对应预处理器即可：

```md
<style scoped lang="scss">
.scoped-card-title {
  &:hover {
    text-decoration: underline;
  }
}
</style>
```

## 用法二：外部 `*.scoped.css`

文件名以 `.scoped.css` / `.scoped.scss` / `.scoped.sass` / `.scoped.less` 结尾，然后在页面的 `<script>` 里按相对路径导入：

```css
/* md-scoped-demo.scoped.css */
.md-scoped-card {
  border: 2px dashed var(--vp-c-brand-2);
  border-radius: 10px;
  padding: 0.9rem 1.1rem;
}
.md-scoped-card strong {
  color: var(--vp-c-danger-1);
}
```

```md
<script>
import './md-scoped-demo.scoped.css'
</script>

带类卡片段落，`strong` 加粗文字会显示为 danger 色。{.md-scoped-card}
```

实时效果：

**加粗文字**的 danger 色来自外部文件里的 `.md-scoped-card strong` 规则。{.md-scoped-card}

## 选择器宏：`:global()` 与 `:deep()`

内联和外部 scoped 样式都支持这两个宏：

| 写法                          | 效果                                              |
| ----------------------------- | ------------------------------------------------- |
| `:global(.x)`                 | 整条全局，不带当前页面的 scope 属性               |
| `.a :global(.b)`              | `.a` 仍属于当前页，`.b` 不加 scope                |
| `.a :global(.b) .c`           | 只有括号内的 `.b` 不加 scope，`.c` 仍属于当前页   |
| `.a :deep(.b)`                | 从 `.a` 起进入子组件作用域，`.b` 不再加 scope     |
| `:deep(.b)`                   | 从当前页元素开始，命中子组件内部元素              |

::: warning 使用注意
- 只支持函数式写法；`>>>`、`/deep/`、`::v-deep` 会被当作普通伪类处理。
- 一条选择器里只识别第一个宏。需要整条全局时，把整条选择器放进一个宏：`:global(.dark .a .b)`。
- 复合写法 `.a:global(.b) .c` 会按后代关系展开；这种场景直接写 `.a.b .c` 即可。
:::

scoped 文件里的 `@keyframes` 会自动改名，同文件内的 `animation` / `animation-name` 引用也会同步更新，不会和其它页面的同名动画冲突。

## 注意点

- **每页唯一**：每个页面生成自己的 scope 标识，同页多个 scoped 资源（内联 + 外部）共用一个标识。
- **页面元素都会带标识**：所以可以直接按元素写选择器，例如 `.vp-doc p` 只会命中当前页面。
- **给正文加类**：标题 `## x {.class}`、段落换行后 `{.class}`、行内 `文字{.class}`；如果直接写 JSX 标签，则按 JSX 用 `className`。
- **全局样式**：不带 `scoped` 的 `<style>` 仍然全站生效，两种写法可以在同一页共存。
- **确认生效**：dev 下检查元素会看到 `data-v-*` 属性；build 产物里的选择器也会带上对应属性。
