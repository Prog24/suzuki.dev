import type { MetaDescriptor } from "react-router"

export const SITE_URL = "https://suzuki.dev"
export const SITE_NAME = "szk"
export const SITE_DESCRIPTION = "szk (Prog24) のプロフィールと、ブログ・Zenn・note に書いた記事の一覧"

const TWITTER_ID = "@Prog24_jp"

// 公開URLは末尾スラッシュ付き (/blog/slug/)。スラッシュなしだと GitHub Pages がリダイレクトする
export const absoluteUrl = (path: string) => `${SITE_URL}${path.replace(/\/?$/, "/")}`

type PageMeta = {
  // サイト名を除いたページ名。省略するとサイト名だけを title にする
  title?: string
  description: string
  // 末尾スラッシュの有無はどちらでもよい ("/blog" でも "/blog/" でも同じURLになる)
  path: string
  type?: "website" | "article"
  // 省略するとアイコン画像を小さいカードで出す
  image?: string
}

// 各ルートの meta から呼び、title / description / canonical / OGP / Twitter カードをまとめて返す
export const buildMeta = ({ title, description, path, type = "website", image }: PageMeta): MetaDescriptor[] => {
  const url = absoluteUrl(path)
  return [
    { title: title ? `${title} - ${SITE_NAME}` : SITE_NAME },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "ja_JP" },
    { property: "og:type", content: type },
    { property: "og:title", content: title ?? SITE_NAME },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: image ?? `${SITE_URL}/icon.png` },
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    { name: "twitter:site", content: TWITTER_ID },
    { name: "twitter:creator", content: TWITTER_ID },
  ]
}
