import { test } from "@e2e-dev/web"
import { expect } from "e2e"

test("トップページにプロフィールと記事一覧が表示される", async ({ app, screen, browser }) => {
  await app.open("/")

  await expect(browser).toHaveTitle("szk")
  await expect(screen.getByRole("heading", "szk")).toBeVisible()
  await expect(screen.getByRole("img", "Icon")).toBeVisible()
  await expect(screen.getByRole("link", "Prog24_jp")).toHaveAttribute("href", "https://twitter.com/Prog24_jp")

  // 記事一覧 (ブログ・Zenn・note) はビルド時に取り込むので、件数や題名は決め打ちしない
  await expect.poll(() => screen.getByRole("listitem").count()).toBeGreaterThan(0)
  // 自分のブログの記事はサイト内のURLに、外部の記事は別タブで開くリンクになる
  await expect(browser.locator('li a[href^="/blog/"]').first()).toBeVisible()
  await expect(browser.locator('li a[target="_blank"]').first()).toHaveAttribute("rel", "noopener noreferrer")
})

test("テーマを切り替えられる", async ({ app, screen, browser }) => {
  await app.open("/")

  // 初期表示はダークモード。ボタンの名前は「切り替え先」のモード
  await expect(browser.locator('[data-theme="dark"]')).toBeAttached()
  await screen.getByRole("button", "Light Mode").click()
  await expect(browser.locator('[data-theme="light"]')).toBeAttached()

  await screen.getByRole("button", "Dark Mode").click()
  await expect(browser.locator('[data-theme="dark"]')).toBeAttached()
})

test("プロフィールの Blog リンクから記事一覧へ移動できる", async ({ app, screen, browser }) => {
  await app.open("/")

  await screen.getByRole("link", "Blog").click()

  await expect(browser).toHaveURL("/blog/")
  await expect(browser).toHaveTitle("Blog - szk")
})
