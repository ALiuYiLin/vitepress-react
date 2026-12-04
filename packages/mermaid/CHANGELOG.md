# @mdit-react/mermaid

## 0.1.3

### Patch Changes

- a162d10: Allow markdown-it plugins to register module imports through `env.imports`. `:::demo`, `:::mermaid` and `:::markmap` now auto-import their React components, so pages no longer need a manual `<script>` import. `@mdit-react/demo` adds `configureDemo` for registering the example registry once in the theme entry. An explicit import with the same local name still wins.

## 0.1.2

### Patch Changes

- 631bbb1: 补充中英文 README（英文为默认），完善安装、配置和导出说明。

## 0.1.1

### Patch Changes

- 354e8fc: 测试 npm 自动发布：为两个 Markdown 插件包各记录一个 patch 版本，验证 Release workflow 的打包与发布流程。
