import { useRoute } from 'vitepress-react'
import { VPNavMenuGroup } from 'vitepress-react/dist/client/theme-default/components/VPNavMenuGroup.js'

import './nav-version.css'

/**
 * 自定义导航项组件(对应 Vue 版 NavVersion.vue):
 * 一个跟随路由切换文案的版本切换 flyout,用来验证配置里
 * `{ component: 'NavVersion', props: { versions } }`。
 *
 * `screenMenu` / `menu` 由导航容器注入(见 VPNavComponentItem):
 * - 顶栏:`VPNavMenuGroup` 渲染成 flyout;
 * - ⋯ 菜单:`menu` → 平铺的有标题分组(测试断言 `.VPNavVersion .title`);
 * - 移动端:`screenMenu` → 手风琴。
 */
export function NavVersion({
  versions,
  screenMenu,
  menu
}: {
  versions: { text: string; link: string }[]
  screenMenu?: boolean
  menu?: boolean
}) {
  const route = useRoute()

  const sortedVersions = [...versions].sort(
    (a, b) => b.link.split('/').length - a.link.split('/').length
  )

  const currentVersion =
    sortedVersions.find((version) => route.path.startsWith(version.link))
      ?.text || 'Versions'

  return (
    <VPNavMenuGroup
      className="VPNavVersion"
      item={{ text: currentVersion, items: versions }}
      screen={screenMenu}
      menu={menu}
    />
  )
}
