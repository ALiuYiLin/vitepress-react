import { useState } from 'react'
import type { ComponentType, ReactNode } from 'react'

export interface DemoProps {
  path: string
  rawSource?: string
  description?: string
  components?: Record<string, ComponentType<any>>
  children?: ReactNode
}

export type DemoModule = { default?: ComponentType<any> } | ComponentType<any>

export interface CreateDemoOptions {
  /** 与 examplesDir 的最后一段保持一致，用于把 glob 路径归一化成 `demo/counter`。 */
  dir?: string
}

function normalizeKey(file: string, dir: string): string {
  const marker = `/${dir}/`
  const at = file.lastIndexOf(marker)
  const key =
    at >= 0
      ? file.slice(at + marker.length)
      : file.replace(/^(?:\.\.\/)+/, '').replace(/^\.\//, '')

  return key.replace(/\.(?:tsx|jsx|ts|js)$/, '')
}

function buildComponents(
  modules: Record<string, DemoModule>,
  options: CreateDemoOptions
) {
  const dir = options.dir ?? 'examples'
  const components: Record<string, ComponentType<any>> = {}

  for (const [file, mod] of Object.entries(modules)) {
    const component = typeof mod === 'function' ? mod : mod.default
    if (component) components[normalizeKey(file, dir)] = component
  }

  return components
}

let defaultComponents: Record<string, ComponentType<any>> = {}

/**
 * 注册全站示例组件表。通常在主题入口调用一次：
 *
 * ```ts
 * import { configureDemo } from '@mdit-react/demo/runtime'
 * import type { DemoModule } from '@mdit-react/demo/runtime'
 *
 * configureDemo(
 *   import.meta.glob<DemoModule>('../../examples/**\/*.tsx', { eager: true })
 * )
 * ```
 *
 * 注册后 `:::demo` 会自动导入 `Demo` 组件，页面里不再需要 `<script>`。
 */
export function configureDemo(
  modules: Record<string, DemoModule>,
  options: CreateDemoOptions = {}
) {
  defaultComponents = buildComponents(modules, options)
}

/**
 * 创建独立的 Demo 组件（多个示例目录或需要不同注册表时使用）。
 * 包内不能 glob 宿主目录，所以模块表仍由站点提供。
 */
export function createDemo(
  modules: Record<string, DemoModule>,
  options: CreateDemoOptions = {}
) {
  const components = buildComponents(modules, options)

  return function DemoFromRegistry(props: Omit<DemoProps, 'components'>) {
    return <Demo {...props} components={components} />
  }
}

function CopyIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

function CodeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4" />
    </svg>
  )
}

function ChevronUpIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m6 15 6-6 6 6" />
    </svg>
  )
}

export function Demo({
  path,
  rawSource,
  description,
  components,
  children
}: DemoProps) {
  const [sourceVisible, setSourceVisible] = useState(false)
  const [copied, setCopied] = useState(false)
  const registry = components ?? defaultComponents
  const Component = registry[path]

  const copyCode = async () => {
    if (!rawSource) return

    try {
      await navigator.clipboard.writeText(decodeURIComponent(rawSource))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {}
  }

  return (
    <>
      {description ? (
        <div
          className="demo-block__desc"
          dangerouslySetInnerHTML={{ __html: decodeURIComponent(description) }}
        />
      ) : null}

      <div className="demo-block">
        <div className="demo-block__showcase">
          {Component ? <Component /> : <p>未找到示例组件：{path}</p>}
        </div>

        <div className="demo-block__toolbar">
          <button
            type="button"
            className="demo-block__action"
            title={copied ? '已复制' : '复制代码'}
            aria-label={copied ? '已复制' : '复制代码'}
            onClick={copyCode}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </button>
          <button
            type="button"
            className="demo-block__action"
            title={sourceVisible ? '隐藏源码' : '查看源码'}
            aria-label={sourceVisible ? '隐藏源码' : '查看源码'}
            aria-expanded={sourceVisible}
            onClick={() => setSourceVisible((value) => !value)}
          >
            <CodeIcon />
          </button>
        </div>

        <div className="demo-block__source" hidden={!sourceVisible}>
          {children}
        </div>
        <button
          type="button"
          className="demo-block__collapse"
          hidden={!sourceVisible}
          onClick={() => setSourceVisible(false)}
        >
          <ChevronUpIcon />
          收起代码
        </button>
      </div>
    </>
  )
}
