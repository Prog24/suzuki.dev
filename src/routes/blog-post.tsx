import ReactMarkdown, { type Components } from "react-markdown"
import { data } from "react-router"
import {
  FacebookLegacyIcon,
  FacebookShareButton,
  HatenaLegacyIcon,
  HatenaShareButton,
  XLegacyIcon,
  XShareButton,
} from "react-share"
import BasePage from "src/components/BasePage"
import CodeBlock from "src/components/CodeBlock"
import { BreadcrumbLink, Breadcrumbs, Chip } from "src/components/ui"
import { getPost, highlightCodeBlocks } from "src/lib/posts.server"
import { absoluteUrl, buildMeta, SITE_NAME } from "src/lib/seo"
import formatDate from "src/utils/formatDate"
import type { Route } from "./+types/blog-post"

export async function loader({ params }: Route.LoaderArgs) {
  const post = getPost(params.slug)
  if (!post) {
    throw data(null, { status: 404 })
  }
  return {
    frontmatter: post.frontmatter,
    markdownBody: post.content,
    highlighted: await highlightCodeBlocks(post.content),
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
  const { frontmatter, markdownBody, highlighted } = loaderData
  const shareUrl = absoluteUrl(`/blog/${frontmatter.slug}/`)

  const components: Components = {
    code: ({ className, children }) => (
      <CodeBlock className={className} highlighted={highlighted}>
        {children}
      </CodeBlock>
    ),
    img: ({ node: _node, ...props }) => (
      <img alt="" loading="lazy" decoding="async" {...props} style={{ width: "100%" }} />
    ),
    a: ({ node: _node, ...props }) => (
      <a className="cursor-pointer text-primary underline" target="_blank" rel="noopener noreferrer" {...props} />
    ),
  }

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
      <ReactMarkdown components={components}>{markdownBody}</ReactMarkdown>
      <h6 className="m-0 text-[1rem] leading-[1.75] font-normal text-fg">SNSでシェア</h6>
      <XShareButton url={shareUrl} text={frontmatter.title} via={"Prog24_jp のブログ"}>
        <XLegacyIcon size={36} round />
      </XShareButton>
      <FacebookShareButton url={shareUrl}>
        <FacebookLegacyIcon size={36} round />
      </FacebookShareButton>
      <HatenaShareButton url={shareUrl} shareTitle={frontmatter.title}>
        <HatenaLegacyIcon size={36} round />
      </HatenaShareButton>
    </BasePage>
  )
}
