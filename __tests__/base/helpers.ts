import { chromium, type Browser, type Page } from 'playwright-chromium'

export interface TestPage {
  browser: Browser
  page: Page
  errors: string[]
}

export async function newPage(): Promise<TestPage> {
  const browser = await chromium.connect(process.env['WS_ENDPOINT']!)
  const page = await browser.newPage()
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(String(err)))
  return { browser, page, errors }
}

export function realErrors(errors: string[]): string[] {
  return errors.filter((e) => !e.includes('favicon'))
}

export async function waitForHydration(page: Page): Promise<void> {
  await page.waitForSelector('#app .Layout')
  // React 18/19 在容器上挂 `__reactContainer$…`(hydrateRoot/createRoot 都会);
  // 旧 Vue 版等的是 `__vue_app__`,迁移到 React 后改为这个标记。
  await page.waitForFunction(() => {
    const app = document.getElementById('app') as
      (HTMLElement & Record<string, unknown>) | null
    if (!app) return false
    return (
      Object.keys(app).some((k) => k.startsWith('__reactContainer$')) ||
      '__reactContainer$' in app ||
      '_reactRootContainer' in app
    )
  })
}
