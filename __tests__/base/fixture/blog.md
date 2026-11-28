# Blog

<script setup>
import { data } from './posts.data.ts'
</script>

<>
  {data.map((post) => (
    <div
      key={post.url}
      className="post-excerpt"
      dangerouslySetInnerHTML={{ __html: post.html }}
    />
  ))}
</>
