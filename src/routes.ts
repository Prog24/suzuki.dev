import { index, type RouteConfig, route } from "@react-router/dev/routes"
import { loadPublishedPosts } from "./lib/frontmatter.ts"

export default [
  index("routes/home.tsx"),
  route("blog", "routes/blog.tsx"),
  // 記事ごとにルートを作る (blog/:slug にしない)。存在しない記事のURLも下の "*" に一致するので、
  // GitHub Pages が返す 404.html (= "*" を描画したもの) とブラウザ側のルーターの判断が食い違わない。
  // 開発中に記事を追加したときは、開発サーバーを再起動すると反映される
  ...loadPublishedPosts().map(({ frontmatter: { slug } }) =>
    route(`blog/${slug}`, "routes/blog-post.tsx", { id: `blog-post/${slug}` }),
  ),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig
