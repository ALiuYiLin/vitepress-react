<!-- @content -->

<script setup lang="ts">
import { useData } from 'vitepress-react'

const { params } = useData()
</script>

<pre class="params">{JSON.stringify(params, null, 2)}</pre>
