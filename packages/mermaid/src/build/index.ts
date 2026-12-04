export interface MermaidPluginOptions {
  /** 生成的组件标签名，默认 `Mermaid`。 */
  componentName?: string
}

/**
 * `:::mermaid`
 *
 * ```mermaid
 * graph TD
 *   A[开始] --> B[结束]
 * ```
 *
 * `:::`
 *
 * 只输出带 data-code 的占位节点，实际 SVG 由 `Mermaid` 组件在客户端渲染。
 */
export function mermaidPlugin(md: any, options: MermaidPluginOptions = {}) {
  const componentName = options.componentName ?? 'Mermaid'

  if (!/^[A-Z]\w*$/.test(componentName)) {
    throw new TypeError(
      `mermaidPlugin: componentName 必须是合法的组件名（PascalCase），收到 ${JSON.stringify(componentName)}`
    )
  }

  md.block.ruler.before(
    'fence',
    'mermaid_block',
    (state: any, startLine: number, endLine: number, silent: boolean) => {
      const start = state.bMarks[startLine] + state.tShift[startLine]
      const max = state.eMarks[startLine]
      const opening = state.src.slice(start, max).trim()

      if (!/^:::\s*mermaid\s*$/.test(opening)) return false

      if (silent) return true

      const lines: string[] = []
      let nextLine = startLine + 1
      let closed = false

      for (; nextLine < endLine; nextLine++) {
        const lineStart = state.bMarks[nextLine] + state.tShift[nextLine]
        const lineEnd = state.eMarks[nextLine]
        const raw = state.src.slice(lineStart, lineEnd)

        if (/^:::\s*$/.test(raw.trim())) {
          closed = true
          break
        }

        lines.push(raw)
      }

      if (!closed) {
        throw new Error(':::mermaid 缺少结束标记 :::')
      }

      const token = state.push('mermaid', 'div', 0)
      token.content = lines.join('\n')
      token.map = [startLine, nextLine]
      state.line = nextLine + 1

      return true
    },
    { alt: ['paragraph', 'reference', 'blockquote', 'list'] }
  )

  md.renderer.rules.mermaid = (
    tokens: any[],
    idx: number,
    _options: any,
    env: any
  ) => {
    const code = tokens[idx].content.trim()
    const encoded = encodeURIComponent(code)

    if (env) {
      ;(env.imports ??= []).push({
        name: componentName,
        as: 'Mermaid',
        from: '@mdit-react/mermaid/runtime'
      })
    }

    return `<${componentName} code="${encoded}" />`
  }
}
