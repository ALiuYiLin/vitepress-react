import { useEffect, useState } from 'react'

import './hero-copy.css'

/**
 * 首页 Hero 里的安装命令复制按钮(对应 Vue 版 HomeHeroCopy.vue):
 * 点击/回车/空格复制命令,2 秒内显示 “Copied!” 提示。
 */
export function HomeHeroCopy({ command }: { command: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
    } catch (error) {
      console.error('Failed to copy', error)
    }
  }

  return (
    <div
      className={'hero-copy-btn' + (copied ? ' copied' : '')}
      role="button"
      tabIndex={0}
      onClick={copy}
      onKeyDown={(e) => {
        if (e.key === 'Enter') copy()
        if (e.key === ' ') {
          e.preventDefault()
          copy()
        }
      }}
    >
      <div className="content">
        <span className="prompt">$</span>
        <span className="command">{command}</span>
      </div>
      <div className="icon-wrapper">
        {copied ? (
          <svg
            className="lucide lucide-check"
            fill="none"
            height="18"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="18"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        ) : (
          <svg
            className="lucide lucide-copy"
            fill="none"
            height="18"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="18"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect height="14" rx="2" ry="2" width="14" x="8" y="8" />
            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
          </svg>
        )}
      </div>
      {copied ? <div className="tooltip">Copied!</div> : null}
    </div>
  )
}
