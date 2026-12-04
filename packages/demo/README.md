# @mdit-react/demo

[English](./README.md) | [简体中文](./README.zh-CN.md)

Render live React examples inside Markdown, with the example's source code and a copy button.

The package has two halves: a Node-side markdown-it plugin that reads the example file, and a React component that renders it. It is designed for [vitepress-react](https://github.com/ALiuYiLin/vitepress-react), but works anywhere you can register a markdown-it plugin and mount React.

## Install

```bash
pnpm add -D @mdit-react/demo
```

## Setup

### 1. Register the markdown-it plugin

```ts
// .vitepress-react/config.ts
import { defineConfig } from 'vitepress-react'
import { demoPlugin } from '@mdit-react/demo'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(demoPlugin, {
        // relative to the docs root (process.cwd())
        examplesDir: 'examples'
      })
    }
  }
})
```

### 2. Import the styles

```ts
// .vitepress-react/theme/index.ts
import Theme from 'vitepress-react/theme'
import '@mdit-react/demo/style.css'

export default Theme
```

### 3. Add an example component

```tsx
// examples/demo/counter.tsx
import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(count + 1)}>count: {count}</button>
}
```

### 4. Register the example registry

The package cannot glob your project directory, so register the examples once in the theme entry:

```ts
// .vitepress-react/theme/index.ts
import { configureDemo } from '@mdit-react/demo/runtime'
import type { DemoModule } from '@mdit-react/demo/runtime'

configureDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.tsx', { eager: true })
)
```

After that, `:::demo` auto-imports the `Demo` component; pages no longer need a `<script>` block.

Use `createDemo` instead when you need multiple example directories or a separate registry. An explicit import with the same local name still wins.

### 5. Use it in Markdown

```md
:::demo A small counter
demo/counter
:::
```

The first line is the description, the second line is the example path (without the extension), and `:::` closes the block. The example is rendered, and its source is available behind the code toggle.

## Options

| Option          | Type     | Default     | Description                                                    |
| --------------- | -------- | ----------- | -------------------------------------------------------------- |
| `examplesDir`   | `string` | `'examples'` | Example directory, relative to the docs root or absolute       |
| `extension`     | `string` | `'.tsx'`     | Example file extension                                         |
| `componentName` | `string` | `'Demo'`     | Component tag emitted by the plugin (must be PascalCase)       |

## Exports

| Import                    | Environment        | Contents                    |
| ------------------------- | ------------------ | --------------------------- |
| `@mdit-react/demo`        | Node (build time)  | `demoPlugin`, types         |
| `@mdit-react/demo/runtime`| React / SSR        | `Demo`, `configureDemo`, `createDemo`, types |
| `@mdit-react/demo/style.css` | Browser        | Default styles              |

## License

MIT
