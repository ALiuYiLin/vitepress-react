import { createDemo } from '@mdit-react/demo/react'
import type { DemoModule } from '@mdit-react/demo/react'

export const Demo = createDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.tsx', { eager: true })
)
