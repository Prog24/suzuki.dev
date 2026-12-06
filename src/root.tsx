import { type ReactNode, useEffect, useRef } from "react"
import { Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router"
import { RouteErrorPage } from "src/components/ErrorPage"
import { GA_TRACKING_ID, pageview } from "src/lib/gtag"
import { ThemeModeProvider } from "src/providers/ThemeModeProvider"
import "./app.css"

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="initial-scale=1, width=device-width" />
        <meta name="theme-color" content="#009688" />
        <link rel="icon" type="image/png" href="/icon.png" />
        <link rel="apple-touch-icon" href="/icon.png" />
        <link rel="alternate" type="application/rss+xml" title="szk - Blog" href="/rss/feed.xml" />
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`} />
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: gtag の初期化スニペット
          dangerouslySetInnerHTML={{
            __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_TRACKING_ID}', {
              page_path: window.location.pathname,
            });
          `,
          }}
        />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

// クライアント側のページ遷移を Google Analytics に送る (初回表示は上の gtag('config') が送る)
const usePageviewTracking = () => {
  const location = useLocation()
  const path = location.pathname + location.search
  const lastPath = useRef(path)
  useEffect(() => {
    if (lastPath.current === path) {
      return
    }
    lastPath.current = path
    pageview(path)
  }, [path])
}

export default function App() {
  usePageviewTracking()
  return (
    <ThemeModeProvider>
      <Outlet />
    </ThemeModeProvider>
  )
}

export function ErrorBoundary() {
  // App を通らないので、配色を切り替える ThemeModeProvider はここで包む
  return (
    <ThemeModeProvider>
      <RouteErrorPage />
    </ThemeModeProvider>
  )
}
