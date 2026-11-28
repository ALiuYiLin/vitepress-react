// 运行时“按名注册”的组件表(对齐 Vue `app.component()` 的核心能力):
//
//   theme.enhanceApp({ registerComponent }) { registerComponent('NavVersion', NavVersion) }
//
// 用途:配置(JSON 可序列化)里只能写组件名字符串,例如
//
//   themeConfig: { nav: [{ component: 'NavVersion', props: { versions: [...] } }] }
//
// 渲染导航时按名字查表得到真正的 React 组件。表由 `createApp()` 创建并在
// `Theme.enhanceApp` 之前就绪,所以 enhanceApp 里注册、导航里解析,顺序安全。
//
// 与 `Theme.components`(机制 B,按内部组件名覆盖)互补:
// - `Theme.components` 只能覆盖 THEME_COMPONENT_NAMES 里的默认主题内部组件;
// - 本表承载用户自己的组件名,供配置里的 `component: '<name>'` 引用。

import { createContext, useContext, type ComponentType } from 'react'

/** name → component 表(每个 app 实例一份) */
export type RegisteredComponents = Map<string, ComponentType<any>>

export const RegisteredComponentsContext =
  createContext<RegisteredComponents | null>(null)

/**
 * 解析配置里的 `component` 字段:
 * - 字符串:查注册表,未注册返回 null(静默跳过,与 Vue 未注册组件一致);
 * - 函数/类:视为直接传入的组件引用(便于在 JS 配置里内联使用);
 * - 其他:null。
 *
 * 返回值可直接作为 JSX 组件渲染;注册表缺失(脱离 app 渲染)时返回 null。
 */
export function useRegisteredComponent(
  name: unknown
): ComponentType<any> | null {
  const registry = useContext(RegisteredComponentsContext)
  if (typeof name === 'function') return name as ComponentType<any>
  if (typeof name !== 'string') return null
  return registry?.get(name) ?? null
}
