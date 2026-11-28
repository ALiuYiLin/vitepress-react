import { VPButton } from './VPButton'
import '../styles/components/vp-sponsors.scoped.css'

export type GridSize = 'xmini' | 'mini' | 'small' | 'medium' | 'big'

/** 赞助商(Vue 版用 `url`,React 侧同时接受 `link` 简写) */
export type VpSponsor = {
  name?: string
  img?: string
  url?: string
  link?: string
}

/** 一个赞助商层级(Vue `<VPSponsors :data>` 的条目形状) */
export interface VpSponsorTier {
  tier?: string
  size?: GridSize
  items: VpSponsor[]
}

const gridCols: Record<string, number> = {
  xmini: 1,
  mini: 2,
  small: 3,
  medium: 4,
  big: 5
}

function sponsorLink(sp: VpSponsor): string | undefined {
  return sp.link ?? sp.url
}

/** 赞助商网格(带 data-vp-grid 列数,供 vp-sponsor.css/JS 使用) */
export function VPSponsorsGrid({
  sponsors,
  size = 'medium'
}: {
  sponsors: VpSponsor[]
  size?: GridSize
}) {
  return (
    <div className="grid" data-vp-grid={gridCols[size] ?? 4}>
      {sponsors.map((sp, i) => (
        <a
          key={i}
          className="item"
          href={sponsorLink(sp)}
          target="_blank"
          rel="noreferrer"
        >
          {sp.img ? (
            <img className="logo" src={sp.img} alt={sp.name ?? ''} />
          ) : (
            <span className="fallback">{sp.name}</span>
          )}
        </a>
      ))}
    </div>
  )
}

/**
 * 赞助商区块(对应 Vue VPSponsors.vue):
 * - Vue 形状:`data` 可以是 `{ tier, size, items }[]` 或扁平 `Sponsor[]`,
 *   扁平形态用 `tier` / `size` 包成单层;
 * - React 便利形态:`sponsors` 直接传扁平数组。
 */
export function VPSponsors({
  data,
  sponsors,
  tier,
  size,
  mode = 'normal'
}: {
  data?: VpSponsorTier[] | VpSponsor[]
  sponsors?: VpSponsor[]
  tier?: string
  size?: GridSize
  mode?: 'normal' | 'aside'
}) {
  const raw = data ?? sponsors ?? []
  if (!raw.length) return null

  const tiers: VpSponsorTier[] = data
    ? data.some((s) => 'items' in (s as VpSponsorTier))
      ? (data as VpSponsorTier[])
      : [{ tier, size, items: data as VpSponsor[] }]
    : [{ size, items: sponsors ?? [] }]

  return (
    <div
      className={'VPSponsors vp-sponsor' + (mode === 'aside' ? ' aside' : '')}
    >
      {tiers.map((sponsor, index) => (
        <section key={index} className="vp-sponsor-section">
          {sponsor.tier ? (
            <h3 className="vp-sponsor-tier">{sponsor.tier}</h3>
          ) : null}
          <VPSponsorsGrid sponsors={sponsor.items} size={sponsor.size} />
        </section>
      ))}
    </div>
  )
}

/** 首页赞助商区块(对应 Vue VPHomeSponsors.vue) */
export function VPHomeSponsors({
  message,
  actionText = 'Become a sponsor',
  actionLink,
  data
}: {
  message?: string
  actionText?: string
  actionLink?: string
  data: VpSponsorTier[] | VpSponsor[]
}) {
  return (
    <section className="VPHomeSponsors">
      <div className="container">
        <div className="header">
          <div className="love">
            <span className="vpi-heart icon" />
          </div>
          {message ? <h2 className="message">{message}</h2> : null}
        </div>

        <div className="sponsors">
          <VPSponsors data={data} />
        </div>

        {actionLink ? (
          <div className="action">
            <VPButton theme="sponsor" text={actionText} href={actionLink} />
          </div>
        ) : null}
      </div>
    </section>
  )
}
