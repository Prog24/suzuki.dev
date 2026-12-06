import matter from "gray-matter"
import type { Nodes } from "mdast"
import remarkParse from "remark-parse"
import { codeToHtml } from "shiki"
import { unified } from "unified"
import { highlightKey, languageOf } from "./highlightKey"

export type PostFrontmatter = {
  title: string
  date: string
  slug: string
  category: string
  tags: string[]
  description?: string
}

const files = import.meta.glob<string>("../data/*.md", { query: "?raw", import: "default", eager: true })

const posts = Object.values(files).map((raw) => {
  const { data, content } = matter(raw)
  return { frontmatter: data as PostFrontmatter, content }
})

export const getAllPosts = () =>
  posts.map((post) => post.frontmatter).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

export const getPost = (slug: string) => posts.find((post) => post.frontmatter.slug === slug)

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

const collectCodeBlocks = (node: Nodes, found: { lang: string; code: string }[] = []) => {
  if (node.type === "code") {
    const lang = languageOf(node.lang ? `language-${node.lang}` : undefined)
    if (lang && lang !== "twitter") {
      found.push({ lang, code: node.value })
    }
  } else if ("children" in node) {
    for (const child of node.children) {
      collectCodeBlocks(child, found)
    }
  }
  return found
}

// 記事中のコードブロックをビルド時にハイライトし、highlightKey で引けるHTMLの表を返す
export const highlightCodeBlocks = async (markdown: string) => {
  const blocks = collectCodeBlocks(unified().use(remarkParse).parse(markdown))
  const highlighted: Record<string, string> = {}
  await Promise.all(
    blocks.map(async ({ lang, code }) => {
      highlighted[highlightKey(lang, code)] = await codeToHtml(code, { lang, theme: "github-dark" }).catch(
        // shiki が対応していない言語はハイライトなしで表示する
        () => `<pre><code>${escapeHtml(code)}</code></pre>`,
      )
    }),
  )
  return highlighted
}
