// https://aliuyilin.github.io/vitepress-react/guide/custom-theme
<% if (!defaultTheme) { %>import Layout from './Layout'<% if (useTs) { %>
import type { Theme } from 'vitepress-react'<% } %>
import './style.css'

<% if (!useTs) { %>/** @type {import('vitepress-react').Theme} */
<% } %>export default {
  Layout,
  enhanceApp({ router, siteData }) {
    // ...
  }
}<% if (useTs) { %> satisfies Theme<% } %>
<% } else { %><% if (useTs) { %>
import type { Theme } from 'vitepress-react'<% } %>
import DefaultTheme from 'vitepress-react/theme'
import './style.css'

<% if (!useTs) { %>/** @type {import('vitepress-react').Theme} */
<% } %>export default {
  extends: DefaultTheme,
  enhanceApp({ router, siteData }) {
    // ...
  }
}<% if (useTs) { %> satisfies Theme<% } %><% } %>
