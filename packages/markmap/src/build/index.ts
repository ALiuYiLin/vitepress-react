export interface MarkmapPluginOptions {
  /** 生成的组件标签名，默认 `Markmap`。 */
  componentName?: string
}

/**
 * `:::markmap`
 *
 * ```markdown
 * # 项目
 * - 解析
 *   - markdown
 * - 渲染
 *   - SVG
 * ```
 *
 * `:::`
 *
 * 只输出带 `code` 的占位节点，实际思维导图由 `Markmap` 组件在客户端渲染。
 */
export function markmapPlugin(md: any, options: MarkmapPluginOptions = {}) {
  const componentName = options.componentName ?? 'Markmap'

  if (!/^[A-Z]\w*$/.test(componentName)) {
    throw new TypeError(
      `markmapPlugin: componentName 必须是合法的组件名（PascalCase），收到 ${JSON.stringify(componentName)}`
    )
  }

  md.block.ruler.before(
    'fence',
    'markmap_block',
    (state: any, startLine: number, endLine: number, silent: boolean) => {
      const start = state.bMarks[startLine] + state.tShift[startLine]
      const max = state.eMarks[startLine]
      const opening = state.src.slice(start, max).trim()

      if (!/^:::\s*markmap\s*$/.test(opening)) return false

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
        throw new Error(':::markmap 缺少结束标记 :::')
      }

      const source = lines.join('\n').trim()
      if (!source) {
        throw new Error(':::markmap 内容不能为空')
      }

      const token = state.push('markmap', 'div', 0)
      token.content = source
      token.map = [startLine, nextLine]
      state.line = nextLine + 1

      return true
    },
    { alt: ['paragraph', 'reference', 'blockquote', 'list'] }
  )

  md.renderer.rules.markmap = (
    tokens: any[],
    idx: number,
    _options: any,
    env: any
  ) => {
    const source = tokens[idx].content.trim()

    if (env) {
      ;(env.imports ??= []).push({
        name: componentName,
        as: 'Markmap',
        from: '@mdit-react/markmap/runtime'
      })
    }

    return `<${componentName} code="${encodeURIComponent(source)}" />`
  }
}
