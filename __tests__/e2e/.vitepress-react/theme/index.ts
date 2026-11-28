import type { Theme } from 'vitepress-react'
import DefaultTheme from 'vitepress-react/theme'

import CustomLayout from './components/CustomLayout.vue'

export default {
  extends: DefaultTheme,
  Layout: CustomLayout
} satisfies Theme
