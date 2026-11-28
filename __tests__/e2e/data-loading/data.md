# Static Data

<script setup lang="ts">
import { data } from './basic.data.mjs'
import { data as contentData } from './contentLoader.data.js'
</script>

<pre id="basic">{JSON.stringify(data, null, 2)}</pre>

<pre id="content">{JSON.stringify(contentData, null, 2)}</pre>
