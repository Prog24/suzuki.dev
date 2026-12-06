import type { ReactNode } from "react"
import { isRouteErrorResponse, Link, useRouteError } from "react-router"
import BasePage from "src/components/BasePage"
import { BreadcrumbLink, Breadcrumbs } from "src/components/ui"
import { SITE_NAME } from "src/lib/seo"

const linkClass = "cursor-pointer text-primary underline"

const ErrorPage = ({ title, children }: { title: string; children: ReactNode }) => (
  <BasePage>
    {/* ルートの meta を持たない画面なので、title と noindex はここで出す (React が head に移す) */}
    <title>{`${title} - ${SITE_NAME}`}</title>
    <meta name="robots" content="noindex" />
    <Breadcrumbs>
      <BreadcrumbLink to="/">HOME</BreadcrumbLink>
      <p className="m-0 text-fg">{title}</p>
    </Breadcrumbs>
    <h1 className="m-0 mt-4 text-[1.75rem] leading-[1.3] font-bold text-fg">{title}</h1>
    {children}
    <p className="m-0 mt-4 mb-2">
      <Link className={linkClass} to="/">
        トップページ
      </Link>
      {" / "}
      <Link className={linkClass} to="/blog/">
        ブログ記事一覧
      </Link>
    </p>
  </BasePage>
)

// 存在しないURLで表示する。GitHub Pages では build/client/404.html として配信される
export const NotFoundPage = () => (
  <ErrorPage title="ページが見つかりません">
    <p className="m-0 mt-4">お探しのページは移動または削除されたか、URLが間違っている可能性があります。</p>
  </ErrorPage>
)

const UnexpectedErrorPage = ({ detail }: { detail?: string }) => (
  <ErrorPage title="エラーが発生しました">
    <p className="m-0 mt-4">ページを表示できませんでした。時間をおいて再読み込みしてください。</p>
    {detail && <pre className="mt-4 overflow-x-auto text-[0.875rem] text-fg-muted">{detail}</pre>}
  </ErrorPage>
)

// ErrorBoundary から使う。404 なら NotFoundPage、それ以外はエラー画面 (開発中だけ詳細を出す)
export const RouteErrorPage = () => {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />
  }
  return <UnexpectedErrorPage detail={import.meta.env.DEV && error instanceof Error ? error.stack : undefined} />
}
