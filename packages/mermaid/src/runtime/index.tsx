import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react'
import { createPortal } from 'react-dom'

let renderCounter = 0

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function currentTheme(): 'dark' | 'default' {
  if (typeof document === 'undefined') return 'default'
  return document.documentElement.classList.contains('dark')
    ? 'dark'
    : 'default'
}

export function Mermaid({ code }: { code: string }) {
  const source = decodeURIComponent(code)
  const [svg, setSvg] = useState('')
  const [error, setError] = useState('')
  const [theme, setTheme] = useState<'dark' | 'default'>('default')
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  const normalStageRef = useRef<HTMLDivElement>(null)
  const fullscreenStageRef = useRef<HTMLDivElement>(null)
  const scaleRef = useRef(1)
  const offsetRef = useRef({ x: 0, y: 0 })
  const dragRef = useRef<{
    startX: number
    startY: number
    originX: number
    originY: number
  } | null>(null)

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
    let cancelled = false

    setError('')

    import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme,
          fontFamily: 'inherit'
        })

        const { svg: rendered } = await mermaid.render(
          `mermaid-react-${renderCounter++}`,
          source
        )

        if (!cancelled) setSvg(rendered)
      })
      .catch((reason) => {
        if (!cancelled) setError(String(reason))
      })

    return () => {
      cancelled = true
    }
  }, [source, theme])

  useEffect(() => {
    if (!fullscreen || typeof document === 'undefined') return

    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFullscreen(false)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeydown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeydown)
    }
  }, [fullscreen])

  useEffect(() => {
    scaleRef.current = scale
  }, [scale])

  useEffect(() => {
    offsetRef.current = offset
  }, [offset])

  useEffect(() => {
    const stages = [normalStageRef.current, fullscreenStageRef.current].filter(
      Boolean
    ) as HTMLDivElement[]

    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return

      event.preventDefault()

      const stage = event.currentTarget as HTMLDivElement
      const rect = stage.getBoundingClientRect()
      const pointerX = event.clientX - rect.left - rect.width / 2
      const pointerY = event.clientY - rect.top - rect.height / 2
      const previousScale = scaleRef.current
      const previousOffset = offsetRef.current
      const nextScale = clamp(
        previousScale * (event.deltaY < 0 ? 1.1 : 0.9),
        0.4,
        5
      )
      const ratio = nextScale / previousScale
      const nextOffset = {
        x: pointerX - (pointerX - previousOffset.x) * ratio,
        y: pointerY - (pointerY - previousOffset.y) * ratio
      }

      scaleRef.current = nextScale
      offsetRef.current = nextOffset
      setScale(nextScale)
      setOffset(nextOffset)
    }

    stages.forEach((stage) =>
      stage.addEventListener('wheel', onWheel, { passive: false })
    )

    return () => {
      stages.forEach((stage) => stage.removeEventListener('wheel', onWheel))
    }
  }, [fullscreen, svg])

  const reset = () => {
    scaleRef.current = 1
    offsetRef.current = { x: 0, y: 0 }
    setScale(1)
    setOffset({ x: 0, y: 0 })
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return

    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y
    }
    setDragging(true)

    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {}
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return

    setOffset({
      x: dragRef.current.originX + event.clientX - dragRef.current.startX,
      y: dragRef.current.originY + event.clientY - dragRef.current.startY
    })
  }

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = null
    setDragging(false)
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    } catch {}
  }

  const stage = (
    ref: RefObject<HTMLDivElement | null>,
    isFullscreen = false
  ) => (
    <div
      ref={ref}
      className={`mermaid-diagram__stage${dragging ? ' is-dragging' : ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {svg ? (
        <div
          className="mermaid-diagram__zoom"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`
          }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : error ? (
        <pre className="mermaid-diagram__error">{error}</pre>
      ) : (
        <pre className="mermaid-diagram__fallback">
          <code>{source}</code>
        </pre>
      )}
      {isFullscreen ? (
        <div className="mermaid-fullscreen__hint">
          Ctrl+滚轮缩放 · 拖动平移 · Esc 关闭
        </div>
      ) : null}
    </div>
  )

  return (
    <>
      <section className="mermaid-diagram">
        <div className="mermaid-diagram__toolbar">
          <span className="mermaid-diagram__hint">
            Ctrl+滚轮缩放 · 拖动平移
          </span>
          <div className="mermaid-diagram__actions">
            <button
              type="button"
              className="mermaid-diagram__action"
              onClick={reset}
              title="重置缩放与位置"
            >
              重置
            </button>
            <button
              type="button"
              className="mermaid-diagram__action"
              onClick={() => setFullscreen(true)}
              title="全屏查看"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
              </svg>
              全屏
            </button>
          </div>
        </div>

        {stage(normalStageRef)}
      </section>

      {fullscreen && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="mermaid-fullscreen"
              role="dialog"
              aria-modal="true"
              aria-label="Mermaid 图表全屏预览"
              onClick={(event) => {
                if (event.target === event.currentTarget) setFullscreen(false)
              }}
            >
              <div className="mermaid-fullscreen__panel">
                <button
                  type="button"
                  className="mermaid-fullscreen__close"
                  title="关闭全屏"
                  aria-label="关闭全屏"
                  onClick={() => setFullscreen(false)}
                >
                  ×
                </button>
                {stage(fullscreenStageRef, true)}
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  )
}
