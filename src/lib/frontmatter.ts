// 記事 (src/data/*.md) の frontmatter を読み、検証して型付きで返す。
// サイト本体 (posts.server.ts)・プリレンダー対象の列挙 (react-router.config.ts)・フィード生成 (generate-feeds.mts) の
// 3か所から使う。generate-feeds.mts は node で直接実行するので、このファイルはローカルのモジュールを import しないこと
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import matter from "gray-matter"

export type PostFrontmatter = {
  title: string
  // ISO 8601 形式 (例: 2020-05-26T10:00:00.000Z)
  date: string
  slug: string
  category: string
  tags: string[]
  description?: string
  // true の記事はサイト・フィード・サイトマップのどれにも出さない
  draft: boolean
}

export type Post = {
  frontmatter: PostFrontmatter
  // frontmatter を除いた Markdown 本文
  content: string
}

export const DATA_DIR = path.resolve("src/data")

const SLUG_PATTERN = /^[A-Za-z0-9_-]+$/

const fail = (file: string, message: string): never => {
  throw new Error(`${file}: frontmatter の ${message}`)
}

const requireString = (data: Record<string, unknown>, key: string, file: string) => {
  const value = data[key]
  if (typeof value !== "string" || value.trim() === "") {
    return fail(file, `${key} がありません`)
  }
  return value
}

const parseDate = (value: unknown, file: string) => {
  // クォートなしで書くと YAML が Date として読むので、文字列と Date の両方を受け付ける
  const date = value instanceof Date ? value : new Date(String(value))
  if (Number.isNaN(date.getTime())) {
    return fail(file, `date が不正です: ${String(value)}`)
  }
  return date.toISOString()
}

const parseTags = (value: unknown, file: string) => {
  if (value === undefined) {
    return []
  }
  if (!Array.isArray(value) || !value.every((tag) => typeof tag === "string")) {
    return fail(file, "tags は文字列の配列にしてください")
  }
  return value
}

// 1記事分の Markdown を読み、frontmatter を検証する。file はエラーメッセージに使う
export const parsePost = (raw: string, file: string): Post => {
  const { data, content } = matter(raw)
  const slug = requireString(data, "slug", file)
  if (!SLUG_PATTERN.test(slug)) {
    fail(file, `slug には英数字・ハイフン・アンダースコアだけを使ってください: ${slug}`)
  }
  const description = data.description
  if (description !== undefined && typeof description !== "string") {
    fail(file, "description は文字列にしてください")
  }
  if (data.draft !== undefined && typeof data.draft !== "boolean") {
    fail(file, "draft は true か false にしてください")
  }
  return {
    frontmatter: {
      title: requireString(data, "title", file),
      date: parseDate(data.date, file),
      slug,
      category: requireString(data, "category", file),
      tags: parseTags(data.tags, file),
      description: typeof description === "string" && description !== "" ? description : undefined,
      draft: data.draft === true,
    },
    content,
  }
}

const byDateDesc = (a: Post, b: Post) => b.frontmatter.date.localeCompare(a.frontmatter.date)

// 公開する記事を新しい順に返す。下書きは除き、slug の重複はエラーにする
export const selectPublishedPosts = (posts: Post[]) => {
  const seen = new Map<string, string>()
  for (const { frontmatter } of posts) {
    const other = seen.get(frontmatter.slug)
    if (other) {
      throw new Error(`slug "${frontmatter.slug}" が「${other}」と「${frontmatter.title}」で重複しています`)
    }
    seen.set(frontmatter.slug, frontmatter.title)
  }
  return posts.filter((post) => !post.frontmatter.draft).sort(byDateDesc)
}

// src/data から全記事を読む (Vite を通さない node 上の処理向け)
export const loadPublishedPosts = () =>
  selectPublishedPosts(
    readdirSync(DATA_DIR)
      .filter((file) => file.endsWith(".md"))
      .map((file) => parsePost(readFileSync(path.join(DATA_DIR, file), "utf8"), file)),
  )
