---
title: Frontmatter Title Resolved
---

<script setup>
import { useData } from 'vitepress-react'

const { frontmatter } = useData()
</script>

# Frontmatter Title Resolved

This page uses a frontmatter title expression: <>{frontmatter.title}</>.
