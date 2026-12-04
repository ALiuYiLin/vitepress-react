---
'vitepress-react': minor
'@mdit-react/mermaid': patch
---

Allow markdown-it plugins to register module imports through `env.imports`. `:::mermaid` and `:::markmap` now auto-import their React components, so pages no longer need a manual `<script>` import. An explicit import with the same local name still wins.
