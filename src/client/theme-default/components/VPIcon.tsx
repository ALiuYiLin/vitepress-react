import type { HTMLAttributes } from 'react'

import '../styles/components/VPIcon.scoped.css'
import { useIcon } from '../composables/use-icon'

const cx = (...c: (string | false | undefined | null)[]) =>
  c.filter(Boolean).join(' ')

export type VPIconProps = {
  icon: string | { svg: string }
} & HTMLAttributes<HTMLSpanElement>

/**
 * 对应 Vue VPIcon.vue。
 * - 对象形态({svg})直接内联 SVG;
 * - 字符串形态交 `useIcon()`:解析成 `vpi-<collection>-<name>` 类,并在
 *   SSR 登记图标名(build 生成 CSS)、dev 按需取 `/_vpi/...svg`。
 * 其余属性(如 `class` / `data-*` / `aria-*`)透传到根 span,与 Vue 的
 * attrs 继承一致。
 */
export function VPIcon({ icon, className, ...rest }: VPIconProps) {
  const { iconClass, ref } = useIcon(icon)

  if (typeof icon === 'object') {
    return (
      <span
        {...rest}
        className={cx('VPIcon', className)}
        dangerouslySetInnerHTML={{ __html: icon.svg }}
      />
    )
  }

  return <span {...rest} ref={ref} className={cx(iconClass, className)} />
}
