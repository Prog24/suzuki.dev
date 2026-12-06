import { Link } from "react-router"
import BasePage from "src/components/BasePage"
import { BreadcrumbLink, Breadcrumbs, List, ListItem, ListItemText, listItemButtonClass } from "src/components/ui"
import { getAllPosts } from "src/lib/posts.server"
import { buildMeta } from "src/lib/seo"
import formatDate from "src/utils/formatDate"
import type { Route } from "./+types/blog"

export const meta = () => buildMeta({ title: "Blog", description: "szk (Prog24) のブログ記事一覧", path: "/blog/" })

export function loader() {
  return {
    blogs: getAllPosts().map(({ title, date, slug }) => ({ title, date, slug })),
  }
}

export default function BlogIndex({ loaderData }: Route.ComponentProps) {
  return (
    <BasePage>
      <Breadcrumbs>
        <BreadcrumbLink to="/">HOME</BreadcrumbLink>
        <p className="m-0 text-fg">blog</p>
      </Breadcrumbs>
      <List>
        {loaderData.blogs.map((blog) => (
          <ListItem key={blog.slug}>
            <Link className={listItemButtonClass} to={`/blog/${blog.slug}/`}>
              <ListItemText>
                <span className="m-0 block">{blog.title}</span>
                <p className="m-0 block text-[0.875rem] leading-[1.43] tracking-[0.01071em] text-fg-muted">
                  {formatDate(blog.date)}
                </p>
              </ListItemText>
            </Link>
          </ListItem>
        ))}
      </List>
    </BasePage>
  )
}
