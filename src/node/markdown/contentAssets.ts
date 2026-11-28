// 正文资源(图片/媒体)URL 处理:把 markdown 渲染出的 HTML 里引用的本地资源
// 变成 Vite 能处理的形式 ——
//
// - **public 目录里的文件**(`/logo.png`):保留为站点 URL,但包一层
//   `withBase()`,于是相对 base(`./`)下 SSR 会得到逐页前缀(`./`、`../`),
//   普通 base 下就是 `/<base>/logo.png`;
// - **源码目录里的文件**(`/img/photo.png`、`./img/photo.png`):改成模块
//   import,交给 Vite 的 asset 管线(内容 hash、`assetsDir`、相对 base 与
//   `assetsBase` 的 URL 重写全部由 Vite/现有插件负责);
// - 其余(外链、data:、#fragment、找不到的文件)保持原样。
//
// 这一步必须在 HTML→JSX 序列化之前做:序列化之后属性就是 JSX 字面量了。

import fs from 'node:fs'
import path from 'node:path'

import { EXTERNAL_URL_RE } from '../shared'

export interface ContentAssets {
  /** 处理后的 HTML(src/poster 换成占位令牌) */
  html: string
  /** 需要加到页面模块顶层的 import 语句 */
  imports: string[]
  /** 占位令牌 → JSX 表达式(import 标识符或 withBase(...)) */
  expressions: Map<string, string>
  /** 是否用到了 withBase(需要 import) */
  needsWithBase: boolean
}

export interface ContentAssetsContext {
  srcDir: string
  /** 空串/undefined 表示 publicDir 被禁用 */
  publicDir?: string
  /** 当前页面源文件(相对资源以它的目录为基准) */
  file: string
}

const MEDIA_TAG_RE = /<(?:img|video|audio|source|track)\b[^>]*>/gi
const ASSET_ATTR_RE = /\b(src|poster)="([^"]*)"/gi

function isFile(p: string | undefined): boolean {
  if (!p) return false
  try {
    return fs.statSync(p).isFile()
  } catch {
    return false
  }
}

function isInside(child: string, parent: string): boolean {
  const rel = path.relative(parent, child)
  return !!rel && !rel.startsWith('..') && !path.isAbsolute(rel)
}

function stripSuffix(url: string): string {
  return url.replace(/[?#].*$/, '')
}

export function collectContentAssets(
  html: string,
  ctx: ContentAssetsContext
): ContentAssets {
  const imports: string[] = []
  const expressions = new Map<string, string>()
  let needsWithBase = false
  let seq = 0

  const addExpression = (expr: string): string => {
    const key = `__VP_CONTENT_ASSET_${seq++}__`
    expressions.set(key, expr)
    return key
  }

  const rewriteUrl = (rawUrl: string): string | null => {
    const url = rawUrl.trim()
    if (!url) return null
    if (
      EXTERNAL_URL_RE.test(url) ||
      /^(?:data:|blob:|#|mailto:|tel:)/i.test(url)
    ) {
      return null
    }

    const clean = stripSuffix(url)

    // 站点绝对路径:/logo.png
    if (clean.startsWith('/')) {
      const publicFile = ctx.publicDir
        ? path.join(ctx.publicDir, clean)
        : undefined
      if (isFile(publicFile)) {
        needsWithBase = true
        return addExpression(`withBase(${JSON.stringify(url)})`)
      }

      const sourceFile = path.join(ctx.srcDir, clean)
      if (isFile(sourceFile)) {
        const name = `__VP_ASSET_${imports.length}__`
        imports.push(`import ${name} from ${JSON.stringify(clean)}`)
        return addExpression(name)
      }
      return null
    }

    // 页面相对路径:./img/photo.png
    const sourceFile = path.resolve(path.dirname(ctx.file), clean)
    if (!isFile(sourceFile)) return null
    // public 目录里的文件不能走 import,保持作者写法
    if (ctx.publicDir && isInside(sourceFile, ctx.publicDir)) return null

    const name = `__VP_ASSET_${imports.length}__`
    imports.push(`import ${name} from ${JSON.stringify(clean)}`)
    return addExpression(name)
  }

  const rewritten = html.replace(MEDIA_TAG_RE, (tag) =>
    tag.replace(ASSET_ATTR_RE, (m, attr: string, value: string) => {
      const token = rewriteUrl(value)
      return token ? `${attr}="${token}"` : m
    })
  )

  return { html: rewritten, imports, expressions, needsWithBase }
}
