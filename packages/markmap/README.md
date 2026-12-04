# @mdit-react/markmap

[English](./README.md) | [简体中文](./README.zh-CN.md)

Render [Markmap](https://github.com/markmap/markmap) mindmaps inside Markdown.

The package provides a Node-side markdown-it plugin for the `:::markmap` container and a React component that renders the map in the browser. It is designed for [vitepress-react](https://github.com/ALiuYiLin/vitepress-react).

## Install

```bash
pnpm add -D @mdit-react/markmap
```

`@markmap/parse`, `@markmap/view` and `@markmap/toolbar` are dependencies of this package and are installed automatically.

## Setup

### 1. Register the markdown-it plugin

```ts
// .vitepress-react/config.ts
import { defineConfig } from 'vitepress-react'
import { markmapPlugin } from '@mdit-react/markmap'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(markmapPlugin)
    }
  }
})
```

### 2. Import the styles

```ts
// .vitepress-react/theme/index.ts
import Theme from 'vitepress-react/theme'
import '@mdit-react/markmap/style.css'

export default Theme
```

### 3. Use it in Markdown

```md
:::markmap
# Project
## Compile
- Markdown
- JSX regions
## Render
- React component
- SSR
:::
```

`:::markmap` automatically injects `import { Markmap } from '@mdit-react/markmap/runtime'` into the page module. An explicit import with the same local name still wins.

The map is rendered on the client, follows the light/dark theme, and supports drag to pan, wheel zoom, click-to-fold, and a toolbar with zoom, fit and expand-all.

## Options

| Option          | Type     | Default     | Description                                              |
| --------------- | -------- | ----------- | -------------------------------------------------------- |
| `componentName` | `string` | `'Markmap'` | Component tag emitted by the plugin (must be PascalCase) |

### `Markmap` component

| Prop        | Type               | Default | Description                          |
| ----------- | ------------------ | ------- | ------------------------------------ |
| `code`      | `string`           | —       | Encoded Markdown source from the plugin |
| `height`    | `number \| string` | `420`   | Canvas height                        |
| `toolbar`   | `boolean`          | `true`  | Show zoom / fold controls            |
| `foldLevel` | `number`           | —       | Initial fold depth; omitted = expand all |

## Exports

| Import                          | Environment       | Contents                     |
| ------------------------------- | ----------------- | ---------------------------- |
| `@mdit-react/markmap`           | Node (build time) | `markmapPlugin`, types       |
| `@mdit-react/markmap/runtime`   | React / SSR       | `Markmap`, types             |
| `@mdit-react/markmap/style.css` | Browser           | Default styles               |

## Notes

- `Markmap` loads `@markmap/parse` and `@markmap/view` dynamically, so the mindmap libraries are only loaded when a map is rendered.
- The component is SSR-safe: it renders a Markdown source fallback on the server and draws the map after hydration.
- Markmap drops raw HTML from the source. Headings and list items become nodes; paragraphs and code blocks become notes.
