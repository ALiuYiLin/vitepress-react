import { useEffect, useRef, useState } from 'react'
import type { Markmap as MarkmapInstance } from '@markmap/view'
import type { Toolbar } from '@markmap/toolbar'

export interface MarkmapProps {
  /** 由 `:::markmap` 插件写入的编码后 Markdown。 */
  code: string
  /** 画布高度，默认 420px。 */
  height?: number | string
  /** 是否显示缩放 / 折叠工具栏，默认 `true`。 */
  toolbar?: boolean
  /** 初始折叠层级；不传则全部展开。 */
  foldLevel?: number
}

function currentTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function Markmap({
  code,
  height = 420,
  toolbar = true,
  foldLevel
}: MarkmapProps) {
  const source = decodeURIComponent(code)
  const stageRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const toolbarRef = useRef<HTMLDivElement>(null)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setTheme(currentTheme())

    if (typeof document === 'undefined') return

    const observer = new MutationObserver(() => setTheme(currentTheme()))
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    const svg = svgRef.current
    if (!stage || !svg) return

    let cancelled = false
    let mm: MarkmapInstance | undefined
    let controls: Toolbar | undefined

    setError('')
    setReady(false)

    Promise.all([
      import('@markmap/parse'),
      import('@markmap/view'),
      toolbar ? import('@markmap/toolbar') : Promise.resolve(undefined)
    ])
      .then(([{ parse }, { Markmap }, toolbarModule]) => {
        if (cancelled) return

        const { root } = parse(source)
        mm = Markmap.create(svg, root, {
          colorScheme: theme,
          duration: 300,
          foldLevel
        })

        if (toolbarModule && toolbarRef.current) {
          controls = toolbarModule.createToolbar(mm, {
            items: ['zoom-in', 'zoom-out', 'fit', 'expand-all']
          })
          toolbarRef.current.replaceChildren(controls.element)
        }

        requestAnimationFrame(() => {
          if (cancelled) return
          mm?.fit()
          setReady(true)
        })
      })
      .catch((reason) => {
        if (!cancelled) setError(String(reason))
      })

    return () => {
      cancelled = true
      controls?.destroy()
      mm?.destroy()
      toolbarRef.current?.replaceChildren()
      svg.replaceChildren()
    }
  }, [source, theme, toolbar, foldLevel])

  const heightStyle =
    typeof height === 'number' ? `${height}px` : (height ?? '420px')

  return (
    <section className="markmap-diagram" aria-label="Markmap 思维导图">
      <div
        className="markmap-diagram__stage"
        ref={stageRef}
        style={{ height: heightStyle }}
      >
        <svg
          ref={svgRef}
          className="markmap-diagram__svg"
          role="img"
          aria-label="Markmap 思维导图"
        />
        {toolbar ? (
          <div className="markmap-diagram__toolbar" ref={toolbarRef} />
        ) : null}
        {!ready && !error ? (
          <pre className="markmap-diagram__fallback">
            <code>{source}</code>
          </pre>
        ) : null}
        {error ? <pre className="markmap-diagram__error">{error}</pre> : null}
      </div>
    </section>
  )
}
