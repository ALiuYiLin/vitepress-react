import { createDemo } from '@mdit-react/demo/runtime'
import type { DemoModule } from '@mdit-react/demo/runtime'

export const Demo = createDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.tsx', { eager: true })
)
