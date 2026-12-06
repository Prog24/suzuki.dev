import matter from "gray-matter"
import type { Element, ElementContent, Nodes, Root } from "hast"
import { toHtml } from "hast-util-to-html"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { codeToHast } from "shiki"
import { unified } from "unified"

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

// 記事中の生HTMLは使わない (remark-rehype の既定どおり捨てる)
const processor = unified().use(remarkParse).use(remarkRehype)

const textOf = (node: Nodes): string => {
  if (node.type === "text") {
    return node.value
  }
  return "children" in node ? node.children.map(textOf).join("") : ""
}

// ```lang で書かれたコードブロックの言語名。react-markdown と同じく code 要素の language-xxx クラスから取る
const languageOf = (code: Element) => {
  const className = code.properties.className
  const found = Array.isArray(className) ? className.find((name) => String(name).startsWith("language-")) : undefined
  return found ? String(found).slice("language-".length) : undefined
}

// <pre><code class="language-xxx"> を置き換える。言語なしのコードブロックはそのまま残す
const renderCodeBlock = async (pre: Element): Promise<Element | undefined> => {
  const code = pre.children[0]
  if (code?.type !== "element" || code.tagName !== "code") {
    return undefined
  }
  const lang = languageOf(code)
  if (!lang) {
    return undefined
  }
  // 末尾の改行は remark-rehype が付けるものなので落とす
  const value = textOf(code).replace(/\n$/, "")

  if (lang === "twitter") {
    // 埋め込みツイートは表示時に ArticleBody が描画する
    return { type: "element", tagName: "div", properties: { dataTweetId: value.trim() }, children: [] }
  }

  const highlighted = await codeToHast(value, { lang, theme: "github-dark" })
    .then((root) => root.children.filter((child): child is ElementContent => child.type !== "doctype"))
    // shiki が対応していない言語はハイライトなしで表示する
    .catch(() => [pre])
  // コピーボタンは表示時に ArticleBody が data-code-block の中へ差し込む
  return {
    type: "element",
    tagName: "div",
    // 長い行はページごと横に伸ばさず、コードブロックの中で横スクロールさせる
    properties: { className: ["relative", "my-[1em]", "[&_pre]:m-0", "[&_pre]:overflow-x-auto"], dataCodeBlock: true },
    children: highlighted,
  }
}

const decorate = (element: Element) => {
  if (element.tagName === "img") {
    element.properties = { alt: "", ...element.properties, loading: "lazy", decoding: "async", style: "width:100%" }
  } else if (element.tagName === "a") {
    element.properties = {
      className: ["cursor-pointer", "text-primary", "underline"],
      target: "_blank",
      rel: ["noopener", "noreferrer"],
      ...element.properties,
    }
  }
}

const transform = async (parent: Root | Element) => {
  await Promise.all(
    parent.children.map(async (child, index) => {
      if (child.type !== "element") {
        return
      }
      if (child.tagName === "pre") {
        const replaced = await renderCodeBlock(child)
        if (replaced) {
          parent.children[index] = replaced
          return
        }
      }
      decorate(child)
      await transform(child)
    }),
  )
}

// 記事の Markdown をビルド時にHTMLへ変換する (コードブロックのハイライトも済ませる)
export const renderMarkdown = async (markdown: string) => {
  const tree = await processor.run(processor.parse(markdown))
  await transform(tree)
  return toHtml(tree)
}
