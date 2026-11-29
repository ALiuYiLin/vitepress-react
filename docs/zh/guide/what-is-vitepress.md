---
description: vitepress-react 是一个用 Markdown 写内容、用 React 写交互与主题的静态站点生成器，继承 VitePress 的内容工作流与默认主题。
---

# vitepress-react 是什么？ {#what-is-vitepress}

vitepress-react 是一个[静态站点生成器](https://en.wikipedia.org/wiki/Static_site_generator)，专为构建快速、以内容为中心的站点而设计。

它把 [VitePress](https://vitepress.dev/) 的内容优先工作流带到了 React：用 Markdown 写内容，用 React 写交互和主题，构建出可以直接部署的静态 HTML，并在站内提供 SPA 式的导航体验。

你现在阅读的这个站点就是用它构建的。

::: tip 只是想试试？
跳到[快速开始](./getting-started)，一条 `vitepress-react init` 命令即可起站。
:::

## 使用场景 {#use-cases}

- **文档**

  默认主题专为技术文档设计，自带导航、侧边栏、大纲、本地搜索、上下页、编辑链接、主题切换和 i18n。配合 [Markdown 扩展](./markdown)、[数据加载](./data-loading)和[动态路由](./routing#dynamic-routes)，可以覆盖大多数文档站需求。

- **博客、作品集和营销站点**

  可以[完全自定义主题](./custom-theme)，也可以只覆盖默认主题里的部分组件。构建期能确定的数据（本地文件或远程接口）都可以用来生成页面。

## 开发体验 {#developer-experience}

- **Vite 驱动**：启动快，编辑 Markdown 后页面即时更新，不需要手动刷新。

- **内置 Markdown 扩展**：`:::` 容器、代码组、Shiki 语法高亮、行高亮、frontmatter、attrs、emoji、脚注等开箱即用，详见 [Markdown 扩展](./markdown)。

- **在 Markdown 里写 React**：在页面的 `<script>` 里导入或定义组件、使用 `useState` 等 hooks，正文中用组件标签和 `<>{表达式}</>` 嵌入交互。写法见[在 Markdown 中使用 React](./using-react)。

- **页面级样式隔离**：支持 `<style scoped>` 和 `*.scoped.css`，样式只作用于当前页面，不会影响其它页面。见 [md 页面 scoped 样式](./md-scoped-demo)。

- **主题可扩展**：可以[扩展默认主题](./extending-default-theme)按组件覆盖，也可以[从零写一个主题](./custom-theme)。

## 性能 {#performance}

- **首屏是静态 HTML**：每个页面在构建时预渲染，利于 SEO 和弱网环境下的首屏加载。

- **站内导航不刷新整页**：加载完成后站点变成 SPA，站内跳转只更新内容，并自动预取视口内的链接。

- **只水合动态部分**：Markdown 的静态内容在构建时生成，页面加载时只为真正需要交互的部分付出水合成本。SSR 注意事项见 [SSR 兼容性](./ssr-compat)。

## 与 VitePress 的关系 {#what-about-vuepress}

vitepress-react 是 VitePress 的 React 实现，独立重写，不是上游分支。Markdown 语法、配置项、路由和默认主题的语义尽量与 VitePress 保持一致，纯 Markdown 内容和大部分站点配置可以直接沿用。

区别在于组件层：正文和主题都由 React 渲染，组件与交互要按 React 写（见[在 Markdown 中使用 React](./using-react)）。

## 目前不支持 {#limitations}

- 不接受 Vue 语法：`.vue` 组件、`{{ }}` 插值、Vue 指令需要按 React 重写。
- 依赖 Vue 运行时或 `.vue` SFC 的上游主题、插件不能直接使用，需要移植。

## 接下来读什么？ {#next-steps}

- [快速开始](./getting-started)：安装、初始化、目录结构
- [在 Markdown 中使用 React](./using-react)：组件、表达式、页面状态
- [自定义主题](./custom-theme)：从零写一个 React 主题
