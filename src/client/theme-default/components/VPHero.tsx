import { useLayoutSlot } from '../layout-slots'
import { useThemeComponent } from '../composables/use-theme-component'
import { VPButton as VPButtonDefault } from './VPButton'
import { VPImage as VPImageDefault, type ThemeableImage } from './VPImage'

export type VpHeroAction = {
  theme?: 'brand' | 'alt'
  text: string
  link: string
  target?: string
  rel?: string
}

/**
 * 首页 Hero(对应 Vue VPHero.vue):
 * 标题(name/text)→ tagline → actions(VPButton)→ image。
 *
 * 具名插槽(对应 Vue 同名插槽,见 layout-slots.ts):
 * homeHeroInfoBefore / homeHeroInfo(替换默认标题) / homeHeroInfoAfter /
 * homeHeroActionsBeforeActions / homeHeroActionsAfter / homeHeroImage。
 */
export function VPHero({
  className,
  name,
  text,
  tagline,
  image,
  actions
}: {
  className?: string
  name?: string
  text?: string
  tagline?: string
  image?: ThemeableImage
  actions?: VpHeroAction[]
}) {
  const VPButton = useThemeComponent('VPButton', VPButtonDefault)
  const VPImage = useThemeComponent('VPImage', VPImageDefault)

  const slotInfoBefore = useLayoutSlot('homeHeroInfoBefore')
  const slotInfo = useLayoutSlot('homeHeroInfo')
  const slotInfoAfter = useLayoutSlot('homeHeroInfoAfter')
  const slotActionsBeforeActions = useLayoutSlot('homeHeroActionsBeforeActions')
  const slotActionsAfter = useLayoutSlot('homeHeroActionsAfter')
  const slotImage = useLayoutSlot('homeHeroImage')

  // 与 Vue 一致:插槽本身也算图片位,决定 has-image 与图片容器的渲染
  const hasImageSlot = slotImage != null
  const hasImage = Boolean(image) || hasImageSlot
  const rootClass = hasImage
    ? `VPHero has-image${className ? ` ${className}` : ''}`
    : `VPHero${className ? ` ${className}` : ''}`

  return (
    <div className={rootClass}>
      <div className="container">
        <div className="main">
          {slotInfoBefore}
          {slotInfo != null ? (
            slotInfo
          ) : (
            <h1 className="heading">
              {name ? (
                <span
                  className="name clip"
                  dangerouslySetInnerHTML={{ __html: name }}
                />
              ) : null}
              {text ? (
                <span
                  className="text"
                  dangerouslySetInnerHTML={{ __html: text }}
                />
              ) : null}
            </h1>
          )}
          {slotInfo != null || !tagline ? null : (
            <p
              className="tagline"
              dangerouslySetInnerHTML={{ __html: tagline }}
            />
          )}
          {slotInfoAfter}

          {actions ? (
            <div className="actions">
              {slotActionsBeforeActions}
              {actions.map((action) => (
                <div key={action.link} className="action">
                  <VPButton
                    tag="a"
                    size="medium"
                    theme={action.theme}
                    text={action.text}
                    href={action.link}
                    target={action.target}
                    rel={action.rel}
                  />
                </div>
              ))}
            </div>
          ) : null}
          {slotActionsAfter}
        </div>

        {hasImage ? (
          <div className="image">
            <div className="image-container">
              <div className="image-bg" />
              {hasImageSlot ? (
                slotImage
              ) : image ? (
                <VPImage className="image-src" image={image} />
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
