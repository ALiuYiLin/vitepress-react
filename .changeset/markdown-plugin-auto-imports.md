---
'vitepress-react': minor
'@mdit-react/demo': minor
'@mdit-react/mermaid': patch
---

Allow markdown-it plugins to register module imports through `env.imports`. `:::demo`, `:::mermaid` and `:::markmap` now auto-import their React components, so pages no longer need a manual `<script>` import. `@mdit-react/demo` adds `configureDemo` for registering the example registry once in the theme entry. An explicit import with the same local name still wins.
