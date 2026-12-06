import BasePage from "src/components/BasePage"
import Posts from "src/components/Posts"

export const meta = () => [{ title: "szk" }]

export default function Home() {
  return (
    <BasePage>
      <Posts />
    </BasePage>
  )
}
