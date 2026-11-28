import { defineTheme } from 'vitepress-react'
import DefaultTheme from 'vitepress-react/theme'

import { ApiPreference } from './components/ApiPreference'
import { CustomLayout } from './components/CustomLayout'
import { NavVersion } from './components/NavVersion'

export default defineTheme({
  extends: DefaultTheme,
  Layout: CustomLayout,

  // 配置里的 `component: '…'` 字符串按名解析(对应 Vue 的 app.component)
  enhanceApp({ registerComponent }) {
    registerComponent('ApiPreference', ApiPreference)
    registerComponent('NavVersion', NavVersion)
  }
})
