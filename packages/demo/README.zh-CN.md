# @mdit-react/demo

[English](./README.md) | 简体中文

在 Markdown 里渲染可交互的 React 示例，并附带示例源码和复制按钮。

包分成两半：Node 侧的 markdown-it 插件负责读取示例文件，React 组件负责渲染。为 [vitepress-react](https://github.com/ALiuYiLin/vitepress-react) 设计，也可以用在任何支持 markdown-it 插件和 React 的环境。

## 安装

```bash
pnpm add -D @mdit-react/demo
```

## 配置

### 1. 注册 markdown-it 插件

```ts
// .vitepress-react/config.ts
import { defineConfig } from 'vitepress-react'
import { demoPlugin } from '@mdit-react/demo'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(demoPlugin, {
        // 相对 docs 根目录（process.cwd()）
        examplesDir: 'examples'
      })
    }
  }
})
```

### 2. 引入样式

```ts
// .vitepress-react/theme/index.ts
import Theme from 'vitepress-react/theme'
import '@mdit-react/demo/style.css'

export default Theme
```

### 3. 准备示例组件

```tsx
// examples/demo/counter.tsx
import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(count + 1)}>count: {count}</button>
}
```

### 4. 创建 `Demo` wrapper

包本身不能 glob 你的项目目录，所以由站点用 `import.meta.glob` 提供示例注册表：

```tsx
// .vitepress-react/components/Demo.tsx
import { createDemo } from '@mdit-react/demo/runtime'
import type { DemoModule } from '@mdit-react/demo/runtime'

export const Demo = createDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.tsx', { eager: true })
)
```

wrapper 只写一次，页面里导入即可。

### 5. 在 Markdown 中使用

```md
<script>
import { Demo } from '../../.vitepress-react/components/Demo.tsx'
</script>

:::demo 一个计数器
demo/counter
:::
```

第一行是描述，第二行是示例路径（不带扩展名），`:::` 结束。示例会被渲染，源码放在代码切换按钮里。

## 选项

| 选项            | 类型     | 默认值      | 说明                                                     |
| --------------- | -------- | ----------- | -------------------------------------------------------- |
| `examplesDir`   | `string` | `'examples'` | 示例目录，相对 docs 根目录或绝对路径                     |
| `extension`     | `string` | `'.tsx'`     | 示例文件扩展名                                           |
| `componentName` | `string` | `'Demo'`     | 插件生成的组件标签名（必须是 PascalCase）                |

## 导出

| 导入                         | 运行环境    | 内容                        |
| ---------------------------- | ----------- | --------------------------- |
| `@mdit-react/demo`           | Node（构建）| `demoPlugin`、类型          |
| `@mdit-react/demo/runtime`   | React / SSR | `Demo`、`createDemo`、类型  |
| `@mdit-react/demo/style.css` | 浏览器      | 默认样式                    |

## License

MIT
