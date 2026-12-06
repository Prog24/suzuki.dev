import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import type { Config } from "@react-router/dev/config"
import matter from "gray-matter"

const DATA_DIR = path.resolve("src/data")

export default {
  appDirectory: "src",
  // GitHub Pages に置く静的サイトなので、全ページをビルド時にHTMLへ書き出す
  ssr: false,
  prerender() {
    const slugs = readdirSync(DATA_DIR)
      .filter((file) => file.endsWith(".md"))
      .map((file) => String(matter(readFileSync(path.join(DATA_DIR, file), "utf8")).data.slug))
    // 公開URLは末尾スラッシュ付き (/blog/slug/) なので、それに合わせて書き出す
    return ["/", "/blog/", ...slugs.map((slug) => `/blog/${slug}/`)]
  },
} satisfies Config
