import { Content, useData } from 'vitepress-react'

import { useLayoutSlot } from '../layout-slots'
import { useThemeComponent } from '../composables/use-theme-component'
import { VPHomeContent as VPHomeContentDefault } from './VPHomeContent'
import { VPHomeFeatures as VPHomeFeaturesDefault } from './VPHomeFeatures'
import { VPHomeHero as VPHomeHeroDefault } from './VPHomeHero'

/**
 * 首页容器(对应 Vue VPHome.vue):
 * VPHomeHero → VPHomeFeatures → VPHomeContent(内含 Content)。
 *
 * 具名插槽:homeHeroBefore / homeHeroAfter / homeFeaturesBefore /
 * homeFeaturesAfter;Hero 内部的 homeHeroInfo* 等由 VPHero 直接从
 * LayoutSlotsContext 读取。
 */
export function VPHome() {
  const { frontmatter, theme } = useData()
  const VPHomeContent = useThemeComponent('VPHomeContent', VPHomeContentDefault)
  const VPHomeFeatures = useThemeComponent(
    'VPHomeFeatures',
    VPHomeFeaturesDefault
  )
  const VPHomeHero = useThemeComponent('VPHomeHero', VPHomeHeroDefault)
  const fm = frontmatter as { markdownStyles?: boolean }
  const externalLinkIcon = (theme as { externalLinkIcon?: boolean })
    .externalLinkIcon

  const slotHeroBefore = useLayoutSlot('homeHeroBefore')
  const slotHeroAfter = useLayoutSlot('homeHeroAfter')
  const slotFeaturesBefore = useLayoutSlot('homeFeaturesBefore')
  const slotFeaturesAfter = useLayoutSlot('homeFeaturesAfter')

  const className = externalLinkIcon
    ? 'VPHome external-link-icon-enabled'
    : 'VPHome'

  return (
    <div className={className}>
      {slotHeroBefore}
      <VPHomeHero />
      {slotHeroAfter}
      {slotFeaturesBefore}
      <VPHomeFeatures />
      {slotFeaturesAfter}
      {fm.markdownStyles !== false ? (
        <VPHomeContent>
          <Content />
        </VPHomeContent>
      ) : (
        <Content />
      )}
    </div>
  )
}
