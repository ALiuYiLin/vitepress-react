import DefaultTheme from 'vitepress-react/theme'

import { HomeHeroCopy } from './HomeHeroCopy'

const INSTALL_COMMAND = 'npx vitepress-react init'

/**
 * 自定义布局(对应 Vue 版 CustomLayout.vue):继承默认主题,
 * 并在首页 Hero 的 actions 之前插入安装命令复制按钮。
 * Vue 的 `<template #home-hero-actions-before-actions>` 在这里等价于
 * `DefaultTheme.Layout` 的具名 props。
 */
export function CustomLayout() {
  return (
    <DefaultTheme.Layout
      homeHeroActionsBeforeActions={<HomeHeroCopy command={INSTALL_COMMAND} />}
    />
  )
}
