// ビルド前に実行し、以下の3ファイルを生成する
//   - src/static/rss.json  : トップページの記事一覧 (Blog + Zenn + note)
//   - public/rss/feed.xml  : このサイトのブログ記事のRSSフィード
//   - public/sitemap.xml   : 検索エンジン向けのURL一覧
// next build がこれらを取り込むので、必ずビルドより前に実行すること (package.json の build を参照)
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { Feed } from "feed"
import matter from "gray-matter"
import Parser from "rss-parser"

type PostItem = {
  title: string
  url: string
  date: string
  site: string
}

const BASE_URL = (process.env.BASE_URL ?? "https://suzuki.dev").replace(/\/$/, "")
const DATA_DIR = path.resolve("src/data")
const RSS_JSON_PATH = path.resolve("src/static/rss.json")
const FEED_XML_PATH = path.resolve("public/rss/feed.xml")
const SITEMAP_XML_PATH = path.resolve("public/sitemap.xml")
const FETCH_TIMEOUT_MS = 15_000

const EXTERNAL_FEEDS: Record<string, string> = {
  Zenn: "https://zenn.dev/prog24/feed?include_scraps=1&all=1",
  note: "https://note.com/Prog24/rss",
}

const byDateDesc = (a: { date: string }, b: { date: string }) => new Date(b.date).getTime() - new Date(a.date).getTime()

const toIsoString = (value: unknown, file: string) => {
  const date = new Date(value as string)
  if (Number.isNaN(date.getTime())) {
    throw new Error(`${file}: frontmatter の date が不正です`)
  }
  return date.toISOString()
}

const loadBlogPosts = () => {
  return readdirSync(DATA_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const { data } = matter(readFileSync(path.join(DATA_DIR, file), "utf8"))
      if (!data.slug || !data.title) {
        throw new Error(`${file}: frontmatter に slug / title がありません`)
      }
      return {
        title: String(data.title),
        description: data.description ? String(data.description) : undefined,
        // 公開URLは末尾スラッシュ付き。スラッシュなしだと GitHub Pages がリダイレクトする
        url: `${BASE_URL}/blog/${data.slug}/`,
        // RSSリーダーが既読を判定するIDなので、以前から配信している末尾スラッシュなしのまま変えない
        guid: `${BASE_URL}/blog/${data.slug}`,
        date: toIsoString(data.date, file),
      }
    })
    .sort(byDateDesc)
}

const fetchExternalFeed = async (site: string, rssUrl: string): Promise<PostItem[]> => {
  const response = await fetch(rssUrl, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) })
  if (!response.ok) {
    throw new Error(`${site} のRSS取得に失敗しました: HTTP ${response.status}`)
  }
  const feed = await new Parser().parseString(await response.text())
  return feed.items.flatMap((item) =>
    item.title && item.link && item.pubDate ? [{ title: item.title, url: item.link, date: item.pubDate, site }] : [],
  )
}

const main = async () => {
  const blogPosts = loadBlogPosts()

  // このサイトのRSSフィード
  const feed = new Feed({
    title: "Suzuki@Prog24",
    description: "Suzuki@Prog24",
    id: BASE_URL,
    link: BASE_URL,
    language: "ja",
    image: `${BASE_URL}/icon.png`,
    copyright: "All rights reserved Suzuki@Prog24",
    // ビルドのたびに差分が出ないよう、最新記事の日付を使う
    updated: blogPosts.length > 0 ? new Date(blogPosts[0].date) : undefined,
    feedLinks: {
      rss2: `${BASE_URL}/rss/feed.xml`,
    },
    author: {
      name: "Suzuki@Prog24",
      link: "https://suzuki.dev",
    },
  })
  for (const post of blogPosts) {
    feed.addItem({
      title: post.title,
      description: post.description,
      id: post.guid,
      link: post.url,
      date: new Date(post.date),
    })
  }
  mkdirSync(path.dirname(FEED_XML_PATH), { recursive: true })
  writeFileSync(FEED_XML_PATH, feed.rss2())

  // サイトマップ。トップと一覧は最新記事の日付を更新日とする
  const latest = blogPosts[0]?.date
  const sitemapEntries = [
    { url: `${BASE_URL}/`, date: latest },
    { url: `${BASE_URL}/blog/`, date: latest },
    ...blogPosts.map(({ url, date }) => ({ url, date })),
  ]
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapEntries.map(({ url, date }) =>
      date
        ? `  <url><loc>${encodeURI(url)}</loc><lastmod>${date.slice(0, 10)}</lastmod></url>`
        : `  <url><loc>${encodeURI(url)}</loc></url>`,
    ),
    "</urlset>",
    "",
  ].join("\n")
  writeFileSync(SITEMAP_XML_PATH, sitemap)

  // トップページの記事一覧。外部フィードが1つでも取れなければ古い一覧のままデプロイしないよう失敗させる
  const externalPosts = await Promise.all(
    Object.entries(EXTERNAL_FEEDS).map(([site, rssUrl]) => fetchExternalFeed(site, rssUrl)),
  )
  const posts: PostItem[] = [
    ...externalPosts.flat(),
    ...blogPosts.map(({ title, url, date }) => ({ title, url, date, site: "Blog" })),
  ].sort(byDateDesc)
  writeFileSync(RSS_JSON_PATH, `${JSON.stringify(posts, null, 2)}\n`)

  console.log(`feeds generated: blog=${blogPosts.length}, total=${posts.length}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
