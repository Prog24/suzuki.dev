import { test } from "@e2e-dev/web"
import { expect } from "e2e"

// 内容が変わらない過去の記事を題材にする (src/data/2017-12-07-ConoHaのAPIに触れてみた.md)
const post = {
  title: "ConoHaのAPIに触れてみた",
  path: "/blog/ConoHa-API/",
  date: "2017.12.07",
  category: "Web勉強",
  tags: ["API", "ConoHa", "PHP"],
}

test("記事一覧から記事を開ける", async ({ app, screen, browser }) => {
  await app.open("/blog/")

  await expect(browser).toHaveTitle("Blog - szk")
  await screen.getByRole("link", new RegExp(post.title)).click()

  await expect(browser).toHaveURL(post.path)
  await expect(browser).toHaveTitle(`${post.title} - szk`)
  await expect(screen.getByRole("heading", post.title)).toBeVisible()
})

test("記事ページに本文とメタ情報が表示される", async ({ app, screen, browser }) => {
  await app.open(post.path)

  await expect(screen.getByRole("heading", post.title)).toBeVisible()
  await expect(browser.locator("time")).toHaveText(post.date)
  await expect(screen.getByText(post.category, { exact: true }).first()).toBeVisible()
  for (const tag of post.tags) {
    await expect(screen.getByText(tag, { exact: true }).first()).toBeVisible()
  }
  await expect(screen.getByText("SNSでシェア")).toBeVisible()

  // canonical は末尾スラッシュ付きの公開URL
  await expect(browser.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://suzuki.dev${post.path}`)
})

test("記事ページからパンくずで一覧とトップへ戻れる", async ({ app, screen, browser }) => {
  await app.open(post.path)

  await screen.getByRole("link", "blog").click()
  await expect(browser).toHaveURL("/blog/")

  await screen.getByRole("link", "HOME").click()
  await expect(browser).toHaveURL("/")
  await expect(browser).toHaveTitle("szk")
})

test("末尾スラッシュなしの記事URLでも記事が表示される", async ({ app, screen, browser }) => {
  await app.open(post.path.replace(/\/$/, ""))

  await expect(browser).toHaveURL(post.path)
  await expect(screen.getByRole("heading", post.title)).toBeVisible()
})
