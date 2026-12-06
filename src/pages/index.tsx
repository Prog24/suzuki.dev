import type { NextPage } from "next"
import Posts from "src/components/Posts"
import BasePage from "src/components/BasePage"

const Home: NextPage = () => {
  return (
    <BasePage>
      <Posts />
    </BasePage>
  )
}

export default Home
