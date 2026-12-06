import BasePage from "src/components/BasePage"
import Posts from "src/components/Posts"
import { buildMeta, SITE_DESCRIPTION } from "src/lib/seo"

export const meta = () => buildMeta({ description: SITE_DESCRIPTION, path: "/" })

export default function Home() {
  return (
    <BasePage>
      <Posts />
    </BasePage>
  )
}
