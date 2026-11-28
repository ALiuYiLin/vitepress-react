import { useRegisteredComponent } from '../../app/registered-components'

/**
 * 渲染配置里的自定义导航组件(`component` + `props`)。
 *
 * 对齐 Vue 默认主题的注入方式:渲染时把导航上下文作为额外 props 传下去,
 * 组件据此调整布局形态——
 * - `screenMenu`:位于移动端全屏导航内;
 * - `menu`:位于 ⋯ 菜单 / 下拉菜单的纵向列表内。
 * 两者都未命中(顶栏内联)时不传,保持组件默认形态。
 *
 * 组件名字符串经 `Theme.enhanceApp({ registerComponent })` 注册;未注册
 * (或传入非字符串/函数)时渲染为空,与 Vue 未注册组件的行为一致。
 */
export function VPNavComponentItem({
  item,
  screen,
  menu
}: {
  item: { component?: unknown; props?: unknown }
  screen?: boolean
  menu?: boolean
}) {
  const Component = useRegisteredComponent(item.component)
  if (!Component) return null

  const props = (item.props ?? {}) as Record<string, unknown>
  return (
    <Component
      {...props}
      screenMenu={screen || undefined}
      menu={menu || undefined}
    />
  )
}
