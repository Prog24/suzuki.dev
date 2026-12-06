import { renameSync, rmSync } from "node:fs"
import path from "node:path"
import type { Config } from "@react-router/dev/config"
import { loadPublishedPosts } from "./src/lib/frontmatter.ts"

export default {
  appDirectory: "src",
  // GitHub Pages に置く静的サイトなので、全ページをビルド時にHTMLへ書き出す
  ssr: false,
  prerender() {
    const slugs = loadPublishedPosts().map((post) => post.frontmatter.slug)
    // 公開URLは末尾スラッシュ付き (/blog/slug/) なので、それに合わせて書き出す
    // /404 は routes/not-found.tsx を描画する。下の buildEnd で GitHub Pages 用の 404.html にする
    return ["/", "/blog/", ...slugs.map((slug) => `/blog/${slug}/`), "/404"]
  },
  // GitHub Pages は存在しないURLに 404.html を HTTP 404 で返すので、プリレンダーした /404 をそこへ移す
  buildEnd({ reactRouterConfig }) {
    const clientDir = path.join(reactRouterConfig.buildDirectory, "client")
    renameSync(path.join(clientDir, "404", "index.html"), path.join(clientDir, "404.html"))
    rmSync(path.join(clientDir, "404"), { recursive: true })
  },
} satisfies Config
