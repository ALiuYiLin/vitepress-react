import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <button
        type="button"
        style={{
          padding: '6px 14px',
          border: '1px solid var(--vp-c-brand-1)',
          borderRadius: 8,
          background: 'var(--vp-c-bg)',
          color: 'var(--vp-c-brand-1)',
          cursor: 'pointer'
        }}
        onClick={() => setCount(count + 1)}
      >
        count: {count}
      </button>
      <button
        type="button"
        style={{
          padding: '6px 14px',
          border: '1px solid var(--vp-c-divider)',
          borderRadius: 8,
          background: 'transparent',
          cursor: 'pointer'
        }}
        onClick={() => setCount(0)}
      >
        重置
      </button>
    </div>
  )
}
