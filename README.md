# suzuki.dev

[React Router](https://reactrouter.com/) (framework mode) + [Tailwind CSS](https://tailwindcss.com/) で作った静的サイト。
全ページをビルド時にHTMLへ書き出し、GitHub Pages に配置している。

## 開発

```bash
pnpm install
pnpm dev
```

http://localhost:3000 で確認できる。

## ビルド

```bash
pnpm build
```

1. `pnpm generate:feeds` が `src/static/rss.json` (トップページの記事一覧) と `public/rss/feed.xml`、`public/sitemap.xml` を生成する
2. `react-router build` が `build/client` に静的ファイルを書き出す

Node.js と pnpm のバージョンは `.tool-versions` で管理している (CI もここを読む)。

## デプロイ

`.github/workflows/deploy.yml` が以下のときに自動で公開する。CI (`ci.yml`) のチェックが通ったときだけ `build/client` を `gh-pages` ブランチへ配置し、`suzuki.dev` で公開される。

- `main` にマージ (push) されたとき
- 毎週月曜 6:00 (JST)。Zenn / note の記事一覧はビルド時に取得するので、その新着を反映するため
- 手動実行したとき

```bash
gh workflow run deploy.yml
```

## チェック

```bash
pnpm check      # Biome の lint・フォーマット・import 順のチェック (コミット時にも実行される)
pnpm typecheck
```

## 構成

- `src/routes.ts` : ルート定義
- `src/routes/` : 各ページ
- `src/data/` : ブログ記事 (Markdown)。frontmatter の項目と検証は `src/lib/frontmatter.ts` にまとめている (`draft: true` の記事は公開しない)
- `src/app.css` : Tailwind の設定とライト/ダークの配色
- `react-router.config.ts` : プリレンダー対象のURL一覧。`/404` を書き出して GitHub Pages 用の `404.html` にする
