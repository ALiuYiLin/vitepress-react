import { useThemeComponent } from '../composables/use-theme-component'
import '../styles/components/VPMenuGroup.scoped.css'
import { VPNavComponentItem } from './VPNavComponentItem'
import { VPMenuLink as VPMenuLinkDefault } from './VPMenuLink'

const cx = (...c: (string | false | undefined | null)[]) =>
  c.filter(Boolean).join(' ')

export interface VPMenuGroupProps {
  text?: string
  items: any[]
  className?: string
  /** 位于移动端全屏导航内:子级自定义组件收到 `screenMenu` */
  screen?: boolean
}

/** 菜单分组(递归;子项可为链接、自定义组件或嵌套组) */
export function VPMenuGroup({
  text,
  items,
  className,
  screen
}: VPMenuGroupProps) {
  const VPMenuLink = useThemeComponent('VPMenuLink', VPMenuLinkDefault)
  const hasSubGroups = items.some(
    (item) => !('link' in item) && !('component' in item)
  )
  return (
    <li className={cx('group', 'VPMenuGroup', className)}>
      {text ? <p className="title">{text}</p> : null}
      <ul className={cx(hasSubGroups && 'subGroups')}>
        {items.map((item, i) => {
          if ('link' in item) return <VPMenuLink key={i} item={item} />
          if ('component' in item)
            return (
              <VPNavComponentItem
                key={i}
                item={item}
                screen={screen}
                menu={!screen}
              />
            )
          return (
            <VPMenuGroup
              key={i}
              text={item.text}
              items={item.items ?? []}
              screen={screen}
            />
          )
        })}
      </ul>
    </li>
  )
}
