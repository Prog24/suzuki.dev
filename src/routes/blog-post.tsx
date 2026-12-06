import ReactMarkdown, { type Components } from "react-markdown"
import { data } from "react-router"
import {
  FacebookIcon,
  FacebookShareButton,
  HatenaIcon,
  HatenaShareButton,
  PocketIcon,
  PocketShareButton,
  TwitterIcon,
  TwitterShareButton,
} from "react-share"
import BasePage from "src/components/BasePage"
import CodeBlock from "src/components/CodeBlock"
import { BreadcrumbLink, Breadcrumbs, Chip } from "src/components/ui"
import { getPost, highlightCodeBlocks } from "src/lib/posts.server"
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
    return [{ title: "szk" }]
  }
  const { title, description, slug } = loaderData.frontmatter
  return [
    { title: `${title} - szk` },
    { name: "description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:image", content: `https://og-image-prog24.vercel.app/${title}.png` },
    { property: "og:description", content: description },
    { property: "og:url", content: `https://suzuki.dev/blog/${slug}` },
    { property: "og:title", content: title },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@Prog24_jp" },
    { name: "twitter:creator", content: "@Prog24_jp" },
  ]
}

export default function BlogPost({ loaderData }: Route.ComponentProps) {
  const { frontmatter, markdownBody, highlighted } = loaderData
  const shareUrl = `https://suzuki.dev/blog/${frontmatter.slug}`

  const components: Components = {
    code: ({ className, children }) => (
      <CodeBlock className={className} highlighted={highlighted}>
        {children}
      </CodeBlock>
    ),
    img: ({ node: _node, ...props }) => <img alt="" {...props} style={{ width: "100%" }} />,
    a: ({ node: _node, ...props }) => (
      <a className="cursor-pointer text-primary underline" target="_blank" rel="noopener noreferrer" {...props} />
    ),
  }

  return (
    <BasePage>
      <Breadcrumbs>
        <BreadcrumbLink to="/">HOME</BreadcrumbLink>
        <BreadcrumbLink to="/blog/">blog</BreadcrumbLink>
        <p className="m-0 text-fg">
          {frontmatter.title} - posted {formatDate(frontmatter.date)}
        </p>
      </Breadcrumbs>
      <div className="m-2" />
      <Chip label={frontmatter.category} />
      {frontmatter.tags.map((tag) => (
        <Chip label={tag} key={tag} />
      ))}
      <div className="m-4" />
      <ReactMarkdown components={components}>{markdownBody}</ReactMarkdown>
      <h6 className="m-0 text-[1rem] leading-[1.75] font-normal text-fg">SNSでシェア</h6>
      <TwitterShareButton url={shareUrl} title={frontmatter.title} via={"Prog24_jp のブログ"}>
        <TwitterIcon size={36} round />
      </TwitterShareButton>
      <FacebookShareButton url={shareUrl}>
        <FacebookIcon size={36} round />
      </FacebookShareButton>
      <HatenaShareButton url={shareUrl} title={frontmatter.title}>
        <HatenaIcon size={36} round />
      </HatenaShareButton>
      <PocketShareButton url={shareUrl} title={frontmatter.title}>
        <PocketIcon size={36} round />
      </PocketShareButton>
    </BasePage>
  )
}
