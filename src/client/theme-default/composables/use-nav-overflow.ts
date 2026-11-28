import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react'

/**
 * 顶栏溢出引擎(对应 Vue composables/nav-overflow.ts)。
 *
 * Priority+ 折叠顺序:社交链接 → 外观切换 → 语言 → 菜单项(从右往左)。
 * 被折叠的单位保持挂载但隐藏(visibility:hidden + absolute,同时移出 a11y
 * 树与 Tab 顺序),因此宽度始终可测;空间恢复时能重新展开。
 *
 * 宽度测量走「容器内选择器」而不是组件 ref:导航里的语言/外观/社交/⋯ 都是
 * 可被 Theme.components 覆盖的组件,ref 透传不稳定;这些挂载点的 class
 * (`translations` / `appearance` / `social-links` / `extra`) 是稳定的,查
 * DOM 更可靠。菜单项与菜单容器仍优先使用 setter 注册的节点。
 */

export const navClusterUnits = [
  'translations',
  'appearance',
  'socialLinks'
] as const

export type NavClusterUnit = (typeof navClusterUnits)[number]

export interface NavFitInput {
  /** widths of the top-level menu items, in nav order (px) */
  itemWidths: number[]
  /** cluster unit widths; null = the unit isn't configured on this site */
  translations: number | null
  appearance: number | null
  socialLinks: number | null
  /** px available to all collapsible units */
  available: number
  /** px the `⋯` button occupies once anything is collapsed */
  extraWidth: number
}

export interface NavFitResult {
  /** number of menu items that stay in the bar (Infinity = all) */
  visibleItemCount: number
  translations: boolean
  appearance: boolean
  socialLinks: boolean
}

const allVisible: NavFitResult = {
  visibleItemCount: Infinity,
  translations: true,
  appearance: true,
  socialLinks: true
}

export function computeNavFit(input: NavFitInput): NavFitResult {
  const { itemWidths, available, extraWidth } = input

  const itemsTotal = itemWidths.reduce((sum, w) => sum + w, 0)
  const clusterTotal =
    (input.translations ?? 0) +
    (input.appearance ?? 0) +
    (input.socialLinks ?? 0)

  if (itemsTotal + clusterTotal <= available) return allVisible

  // something must collapse, so the `⋯` button needs room too
  const budget = available - extraWidth

  if (itemsTotal > budget) {
    // even the menu alone doesn't fit — the whole cluster collapses and the
    // menu keeps a contiguous prefix so the bar never shows a gap
    let used = 0
    let visibleItemCount = 0
    for (const width of itemWidths) {
      if (used + width > budget) break
      used += width
      visibleItemCount++
    }
    return {
      visibleItemCount,
      translations: input.translations == null,
      appearance: input.appearance == null,
      socialLinks: input.socialLinks == null
    }
  }

  // menu fits in full; collapse the cluster in reverse keep-priority
  const result = { ...allVisible }
  let used = itemsTotal
  let dropRest = false

  for (const unit of navClusterUnits) {
    const width = input[unit]
    if (width == null) continue
    if (dropRest || used + width > budget) {
      dropRest = true
      result[unit] = false
    } else {
      used += width
    }
  }

  return result
}

export type NavOverflowState = NavFitResult

export type NavOverflowApi = {
  state: NavFitResult
  setContainerEl: (el: HTMLElement | null) => void
  setMenuEl: (el: HTMLElement | null) => void
  setItemEl: (index: number, el: HTMLElement | null) => void
  setClusterEl: (key: NavClusterUnit, el: HTMLElement | null) => void
  setExtraEl: (el: HTMLElement | null) => void
}

const NOOP = () => {}

/** 未挂载引擎时(SSR / 屏幕导航)保持全部可见 */
const allVisibleApi: NavOverflowApi = {
  state: allVisible,
  setContainerEl: NOOP,
  setMenuEl: NOOP,
  setItemEl: NOOP,
  setClusterEl: NOOP,
  setExtraEl: NOOP
}

export const NavOverflowContext = createContext<NavOverflowApi | null>(null)

/** 读取溢出状态;没有 Provider 时退化为“永不折叠” */
export function useNavOverflow(): NavOverflowApi {
  return useContext(NavOverflowContext) ?? allVisibleApi
}

/** headroom against sub-pixel rounding and the inter-unit dividers */
const SLACK = 24

/** used until the real `⋯` button has been measured once */
const EXTRA_WIDTH_ESTIMATE = 48

function sameResult(a: NavFitResult, b: NavFitResult): boolean {
  return (
    a.visibleItemCount === b.visibleItemCount &&
    a.translations === b.translations &&
    a.appearance === b.appearance &&
    a.socialLinks === b.socialLinks
  )
}

/**
 * 创建溢出引擎(在 VPNavBar 内调用,并用 NavOverflowContext 提供给子树)。
 * `itemsKey` 变化(导航配置变化)时重新计算。
 */
export function useNavOverflowController(itemsKey: string): NavOverflowApi {
  const [state, setState] = useState<NavFitResult>(allVisible)
  const stateRef = useRef(state)
  stateRef.current = state

  const els = useRef({
    container: null as HTMLElement | null,
    menu: null as HTMLElement | null,
    extra: null as HTMLElement | null,
    items: new Map<number, HTMLElement>(),
    clusters: new Map<NavClusterUnit, HTMLElement>(),
    extraWidth: EXTRA_WIDTH_ESTIMATE,
    observer: null as ResizeObserver | null,
    observed: new Set<HTMLElement>(),
    frame: 0
  })

  const inBrowser = typeof window !== 'undefined'

  const recompute = useCallback(() => {
    const s = els.current
    const container = s.container
    if (!inBrowser || !container) return

    // below tablet size the bar only shows title/search/hamburger
    if (!window.matchMedia('(min-width: 48rem)').matches) {
      if (!sameResult(stateRef.current, allVisible)) setState(allVisible)
      return
    }

    const menuEl =
      s.menu ?? (container.querySelector('.VPNavBarMenu') as HTMLElement | null)
    const extraEl =
      s.extra ??
      (container.querySelector('.VPNavBarExtra') as HTMLElement | null)

    if (extraEl && extraEl.offsetWidth > 0) s.extraWidth = extraEl.offsetWidth

    const clusterEls: Record<string, HTMLElement | null> = {
      translations:
        s.clusters.get('translations') ??
        (container.querySelector('.translations') as HTMLElement | null),
      appearance:
        s.clusters.get('appearance') ??
        (container.querySelector('.appearance') as HTMLElement | null),
      socialLinks:
        s.clusters.get('socialLinks') ??
        (container.querySelector('.social-links') as HTMLElement | null)
    }
    const clusterSet = new Set(
      Object.values(clusterEls).filter(Boolean) as HTMLElement[]
    )

    // 固定占位:搜索、插槽、汉堡等;菜单与可折叠簇单独算
    let fixed = 0
    for (const child of Array.from(container.children)) {
      if (!(child instanceof HTMLElement)) continue
      if (child === menuEl || child === extraEl) continue
      if (clusterSet.has(child)) continue
      fixed += child.offsetWidth
    }

    // 菜单项:优先用 setter 注册的顺序;否则按 DOM 顺序
    const itemEls = s.items.size
      ? Array.from(s.items.entries())
          .sort((a, b) => a[0] - b[0])
          .map(([, el]) => el)
      : Array.from(
          container.querySelectorAll<HTMLElement>('.VPNavBarMenu .list > li')
        )
    if (!itemEls.length) {
      if (!sameResult(stateRef.current, allVisible)) setState(allVisible)
      return
    }

    const itemWidths = itemEls.map((el) =>
      Math.max(el.offsetWidth, el.scrollWidth)
    )
    const clusterWidth = (unit: NavClusterUnit) => {
      const el = clusterEls[unit]
      return el ? Math.max(el.offsetWidth, el.scrollWidth) : null
    }

    const next = computeNavFit({
      itemWidths,
      translations: clusterWidth('translations'),
      appearance: clusterWidth('appearance'),
      socialLinks: clusterWidth('socialLinks'),
      available: container.clientWidth - fixed - SLACK,
      extraWidth: s.extraWidth
    })

    if (!sameResult(stateRef.current, next)) setState(next)
  }, [inBrowser])

  const schedule = useCallback(() => {
    const s = els.current
    if (!inBrowser || s.frame) return
    s.frame = window.requestAnimationFrame(() => {
      s.frame = 0
      recompute()
    })
  }, [inBrowser, recompute])

  const observe = useCallback(
    (el: HTMLElement | null) => {
      const s = els.current
      if (!el || !inBrowser || s.observed.has(el)) return
      s.observed.add(el)
      s.observer ??= new ResizeObserver(schedule)
      s.observer.observe(el)
    },
    [inBrowser, schedule]
  )

  useEffect(() => {
    if (!inBrowser) return
    const s = els.current
    const onResize = () => schedule()
    window.addEventListener('resize', onResize)
    const mq = window.matchMedia('(min-width: 48rem)')
    mq.addEventListener('change', onResize)
    // 字体换入后折叠单位的盒子尺寸可能变化,ResizeObserver 未必能观察到
    document.fonts?.ready.then(schedule).catch(() => {})

    // StrictMode 双挂载:首次挂载的 ref 回调可能登记的是旧节点,清空后
    // 这里按当前 DOM 重新纳入观察,否则后续 ResizeObserver 永远不触发。
    const container = s.container
    if (container) {
      observe(container)
      observe(s.menu)
      observe(s.extra)
      for (const el of s.clusters.values()) observe(el)
      for (const el of s.items.values()) observe(el)
      for (const el of container.querySelectorAll<HTMLElement>(
        '.VPNavBarMenu .list > li'
      )) {
        observe(el)
      }
    }

    schedule()
    return () => {
      window.removeEventListener('resize', onResize)
      mq.removeEventListener('change', onResize)
      if (s.frame) {
        window.cancelAnimationFrame(s.frame)
        s.frame = 0
      }
      s.observer?.disconnect()
      s.observer = null
      s.observed.clear()
    }
  }, [inBrowser, observe, schedule])

  // 导航配置变化 → 重新折叠
  useEffect(() => {
    schedule()
  }, [itemsKey, schedule])

  const api: NavOverflowApi = {
    state,
    setContainerEl: useCallback(
      (el: HTMLElement | null) => {
        els.current.container = el
        observe(el)
        schedule()
      },
      [observe, schedule]
    ),
    setMenuEl: useCallback(
      (el: HTMLElement | null) => {
        els.current.menu = el
        observe(el)
        schedule()
      },
      [observe, schedule]
    ),
    setItemEl: useCallback(
      (index: number, el: HTMLElement | null) => {
        el ? els.current.items.set(index, el) : els.current.items.delete(index)
        observe(el)
        schedule()
      },
      [observe, schedule]
    ),
    setClusterEl: useCallback(
      (unit: NavClusterUnit, el: HTMLElement | null) => {
        el
          ? els.current.clusters.set(unit, el)
          : els.current.clusters.delete(unit)
        observe(el)
        schedule()
      },
      [observe, schedule]
    ),
    setExtraEl: useCallback(
      (el: HTMLElement | null) => {
        els.current.extra = el
        observe(el)
        schedule()
      },
      [observe, schedule]
    )
  }

  return api
}
