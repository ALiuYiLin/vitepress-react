/// <reference types="vitepress-react/client" />

import Theme from 'vitepress-react/theme'
import { configureDemo } from '@mdit-react/demo/runtime'
import type { DemoModule } from '@mdit-react/demo/runtime'

import '@mdit-react/demo/style.css'
import '@mdit-react/markmap/style.css'
import '@mdit-react/mermaid/style.css'
import 'virtual:group-icons.css'
import './styles.css'

configureDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.tsx', { eager: true })
)

export default Theme
