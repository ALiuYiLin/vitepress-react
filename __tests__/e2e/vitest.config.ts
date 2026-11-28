import { defineConfig } from 'vitest/config'

const timeout = 60_000

export default defineConfig({
  test: {
    setupFiles: ['vitestSetup.ts'],
    globalSetup: ['vitestGlobalSetup.ts'],
    testTimeout: timeout,
    hookTimeout: timeout,
    teardownTimeout: timeout,
    globals: true,
    // HMR 用例会改动数据文件并触发整页刷新;并行跑其它文件时会把它们
    // 正在断言的页面一起刷掉,所以这套 e2e 串行执行。
    fileParallelism: false
  }
})
