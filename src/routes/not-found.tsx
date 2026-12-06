import { NotFoundPage } from "src/components/ErrorPage"

// どのルートにも一致しないURL用。ビルド時に /404 として書き出し、404.html に置き換える (react-router.config.ts)
export default function NotFound() {
  return <NotFoundPage />
}
