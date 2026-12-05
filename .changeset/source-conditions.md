---
'vitepress-react': patch
'@mdit-react/demo': patch
'@mdit-react/mermaid': patch
'@mdit-react/markmap': patch
---

Add a `source` export condition so TypeScript in the monorepo can resolve package sources for go-to-definition, while published consumers keep using `dist`.
