# @mdit-react/mermaid

[English](./README.md) | [简体中文](./README.zh-CN.md)

Render Mermaid diagrams inside Markdown with zoom, pan and fullscreen support.

The package provides a Node-side markdown-it plugin for the `:::mermaid` container and a React component that renders the diagram in the browser. It is designed for [vitepress-react](https://github.com/ALiuYiLin/vitepress-react).

## Install

```bash
pnpm add -D @mdit-react/mermaid
```

Mermaid itself is a dependency of this package, so it is installed automatically.

## Setup

### 1. Register the markdown-it plugin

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

### 2. Import the styles

```ts
// .vitepress-react/theme/index.ts
import Theme from 'vitepress-react/theme'
import '@mdit-react/mermaid/style.css'

export default Theme
```

### 3. Use it in Markdown

```md
:::mermaid
graph TD
  A[Markdown] --> B[Mermaid component]
  B --> C[SVG]
:::
```

`:::mermaid` automatically injects `import { Mermaid } from '@mdit-react/mermaid/runtime'` into the page module. An explicit import with the same local name still wins.

The diagram is rendered on the client, follows the light/dark theme, and supports Ctrl/Cmd + wheel zoom, drag to pan, reset and fullscreen.

## Options

| Option          | Type     | Default     | Description                                              |
| --------------- | -------- | ----------- | -------------------------------------------------------- |
| `componentName` | `string` | `'Mermaid'` | Component tag emitted by the plugin (must be PascalCase) |

## Exports

| Import                          | Environment       | Contents                     |
| ------------------------------- | ----------------- | ---------------------------- |
| `@mdit-react/mermaid`           | Node (build time) | `mermaidPlugin`, types       |
| `@mdit-react/mermaid/runtime`   | React / SSR       | `Mermaid`, types             |
| `@mdit-react/mermaid/style.css` | Browser           | Default styles               |

## Notes

- `Mermaid` imports `mermaid` dynamically, so the diagram library is only loaded when a diagram is rendered.
- The component is SSR-safe: it renders a source fallback on the server and draws the SVG after hydration.
- Mermaid diagrams are rendered with `securityLevel: 'loose'`. Only use diagram source you trust.

## License

MIT
