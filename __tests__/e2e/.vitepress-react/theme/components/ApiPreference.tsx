import { Fragment, useEffect, useState } from 'react'

import './api-preference.css'

function removeSpaces(str: string) {
  return str.replace(/\s/g, '_')
}

/**
 * 自定义导航项组件(对应 Vue 版 ApiPreference.vue):
 * 一个可以记住上次选择的小型 radio 组,用来验证配置里
 * `{ component: 'ApiPreference', props: { options, defaultOption } }`。
 *
 * `screenMenu` / `menu` 由导航容器注入(见 VPNavComponentItem),用于调整边距。
 * 选择写入 localStorage,与 Vue 版 `useLocalStorage` 行为一致。
 */
export function ApiPreference({
  options,
  defaultOption,
  screenMenu,
  menu
}: {
  options: string[]
  defaultOption: string
  screenMenu?: boolean
  menu?: boolean
}) {
  const key = removeSpaces(`api-preference-${options.join('-')}`)
  const name = key + (screenMenu ? '-screen-menu' : menu ? '-menu' : '')

  // 初始值固定用 defaultOption,避免 SSR/水合不一致;挂载后再读本地存储
  const [selected, setSelected] = useState(defaultOption)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(key)
      if (stored) setSelected(stored)
    } catch {}
  }, [key])

  const optionsWithKeys = options.map((option) => ({
    key: name + '-' + removeSpaces(option),
    value: option
  }))

  return (
    <div
      className={
        'VPApiPreference' +
        (screenMenu ? ' screen-menu' : '') +
        (menu ? ' in-menu' : '')
      }
    >
      {optionsWithKeys.map((option) => (
        <Fragment key={option.key}>
          <input
            type="radio"
            id={option.key}
            name={name}
            value={option.value}
            checked={selected === option.value}
            onChange={() => {
              setSelected(option.value)
              try {
                localStorage.setItem(key, option.value)
              } catch {}
            }}
          />
          <label htmlFor={option.key}>{option.value}</label>
        </Fragment>
      ))}
    </div>
  )
}
