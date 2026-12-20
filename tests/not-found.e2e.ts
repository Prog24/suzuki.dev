import { test } from "@e2e-dev/web"
import { expect } from "e2e"

const notFoundTitle = "ページが見つかりません"

// 存在しない記事のURLも、記事ではなく 404 ページになる (src/routes.ts)
for (const path of ["/no-such-page/", "/blog/no-such-post/"]) {
  test(`存在しないURL ${path} で 404 ページが表示される`, async ({ app, screen, browser, request }) => {
    const response = await request.get(path)
    expect(response.status).toBe(404)

    await app.open(path)

    await expect(screen.getByRole("heading", notFoundTitle)).toBeVisible()
    await expect(browser).toHaveTitle(`${notFoundTitle} - szk`)
    await expect(browser.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex")
  })
}

test("404 ページからトップページと記事一覧へ移動できる", async ({ app, screen, browser }) => {
  await app.open("/no-such-page/")

  await screen.getByRole("link", "ブログ記事一覧").click()
  await expect(browser).toHaveURL("/blog/")
  await expect(browser).toHaveTitle("Blog - szk")

  await app.open("/no-such-page/")
  await screen.getByRole("link", "トップページ").click()
  await expect(browser).toHaveURL("/")
  await expect(browser).toHaveTitle("szk")
})
