import { createContentLoader } from 'vitepress-react'

export default createContentLoader('posts/**/*.md', { render: true })
