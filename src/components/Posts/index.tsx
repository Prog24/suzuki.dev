import { Link } from "react-router"
import { NoteIcon, RssFeedIcon, ZennIcon } from "src/components/icons"
import { List, ListItem, ListItemText, listItemButtonClass } from "src/components/ui"
import rssData from "src/static/rss.json"
import formatDate from "src/utils/formatDate"

const SiteIcon = ({ site }: { site: string }) => {
  if (site === "Zenn") {
    return <ZennIcon size="small" className="text-[#1DA1F2]" />
  }
  if (site === "note") {
    return <NoteIcon size="small" className="text-[#41C9B4]" />
  }
  return <RssFeedIcon size="small" className="text-primary" />
}

// rss.json のブログ記事URLは絶対URLなので、サイト内遷移できるようパスだけ取り出す
const toBlogPath = (url: string) => new URL(url).pathname.replace(/\/?$/, "/")

const Posts = () => {
  return (
    <List>
      {rssData.map((data) => {
        const content = (
          <ListItemText>
            <p className="m-0 text-fg">{data.title}</p>
            <p className="m-0 inline-flex items-center align-text-bottom text-fg-muted">
              <SiteIcon site={data.site} />
              {data.site} / {formatDate(data.date)}
            </p>
          </ListItemText>
        )
        return (
          <ListItem key={data.url}>
            {data.site === "Blog" ? (
              <Link className={listItemButtonClass} to={toBlogPath(data.url)}>
                {content}
              </Link>
            ) : (
              <a className={listItemButtonClass} rel="noopener noreferrer" href={data.url} target="_blank">
                {content}
              </a>
            )}
          </ListItem>
        )
      })}
    </List>
  )
}

export default Posts
