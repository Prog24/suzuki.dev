import { data } from "react-router"
import ArticleBody from "src/components/ArticleBody"
import BasePage from "src/components/BasePage"
import ShareButtons from "src/components/ShareButtons"
import { BreadcrumbLink, Breadcrumbs, Chip } from "src/components/ui"
import { getPost, renderMarkdown } from "src/lib/posts.server"
import { absoluteUrl, buildMeta, SITE_NAME } from "src/lib/seo"
import formatDate from "src/utils/formatDate"
import type { Route } from "./+types/blog-post"

export async function loader({ request }: Route.LoaderArgs) {
  // ルートは記事ごとに作っている (src/routes.ts) ので、slug はURLの /blog/<slug>/ から取る
  const slug = new URL(request.url).pathname.split("/").filter(Boolean)[1] ?? ""
  const post = getPost(slug)
  if (!post) {
    throw data(null, { status: 404 })
  }
  return {
    frontmatter: post.frontmatter,
    html: await renderMarkdown(post.content),
  }
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) {
    return [{ title: SITE_NAME }]
  }
  const { title, description, slug, date } = loaderData.frontmatter
  return [
    ...buildMeta({
      title,
      // description のない記事はタイトルで代用する
      description: description ?? title,
      path: `/blog/${slug}/`,
      type: "article",
      image: `https://og-image-prog24.vercel.app/${encodeURIComponent(title)}.png`,
    }),
    { property: "article:published_time", content: new Date(date).toISOString() },
  ]
}

export default function BlogPost({ loaderData }: Route.ComponentProps) {
  const { frontmatter, html } = loaderData

  return (
    <BasePage>
      <Breadcrumbs>
        <BreadcrumbLink to="/">HOME</BreadcrumbLink>
        <BreadcrumbLink to="/blog/">blog</BreadcrumbLink>
        <p className="m-0 text-fg">{frontmatter.title}</p>
      </Breadcrumbs>
      <h1 className="m-0 mt-4 text-[1.75rem] leading-[1.3] font-bold text-fg">{frontmatter.title}</h1>
      <p className="m-0 mt-1 mb-2 text-[0.875rem] text-fg-muted">
        posted <time dateTime={new Date(frontmatter.date).toISOString()}>{formatDate(frontmatter.date)}</time>
      </p>
      <Chip label={frontmatter.category} />
      {frontmatter.tags.map((tag) => (
        <Chip label={tag} key={tag} />
      ))}
      <div className="m-4" />
      {/* 記事を移ったときにコピーボタン等を差し込み直すよう、記事ごとに作り直す */}
      <ArticleBody key={frontmatter.slug} html={html} />
      <h6 className="m-0 text-[1rem] leading-[1.75] font-normal text-fg">SNSでシェア</h6>
      <ShareButtons url={absoluteUrl(`/blog/${frontmatter.slug}/`)} title={frontmatter.title} />
    </BasePage>
  )
}
