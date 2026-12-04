import { createReactPageSrc } from '../../../../src/node/markdown/buildReactPageModule'
import type { MarkdownImport } from '../../../../src/node/shared'

const pageData = {
  relativePath: 'index.md',
  filePath: 'index.md',
  title: 'T',
  description: '',
  headers: [],
  frontmatter: {}
}

const mermaidImport: MarkdownImport = {
  name: 'Mermaid',
  as: 'Mermaid',
  from: '@mdit-react/mermaid/runtime'
}

describe('page module plugin imports', () => {
  test('hoists a plugin import and resolves the component tag', () => {
    const code = createReactPageSrc(
      '<Mermaid code="graph%20TD" />',
      undefined,
      pageData,
      [],
      false,
      undefined,
      [mermaidImport]
    )

    expect(code).toContain(
      `import { Mermaid } from "@mdit-react/mermaid/runtime"`
    )
    expect(code).toContain('<Mermaid code="graph%20TD" />')
    expect(code).not.toContain('unknown component')
  })

  test('an explicit script import wins over the plugin import', () => {
    const code = createReactPageSrc(
      '<Mermaid code="graph%20TD" />',
      {
        scripts: [
          {
            tagOpen: '<script>',
            contentStripped: "import { Mermaid } from 'my-mermaid'"
          }
        ]
      } as any,
      pageData,
      [],
      false,
      undefined,
      [mermaidImport]
    )

    expect(code).toContain(`import { Mermaid } from 'my-mermaid'`)
    expect(code).not.toContain('@mdit-react/mermaid/runtime')
  })
})
