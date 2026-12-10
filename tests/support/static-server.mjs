// e2e テスト用の静的サーバー。build/client を GitHub Pages と同じ振る舞いで配信する:
// - ディレクトリは index.html を返す。末尾スラッシュなしのディレクトリは付きのURLへリダイレクトする
// - 存在しないURLには 404.html を HTTP 404 で返す
// (`vite preview` は存在しないURLにトップページを 200 で返すので、404 ページを確かめられない)
import { existsSync, readFileSync, statSync } from "node:fs"
import { createServer } from "node:http"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "../../build/client")
const port = Number(process.env.PORT ?? 4173)

if (!existsSync(path.join(root, "index.html"))) {
  console.error(`${root} がありません。先に pnpm build を実行してください`)
  process.exit(1)
}

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".xml": "application/xml; charset=utf-8",
}

const isFile = (file) => statSync(file, { throwIfNoEntry: false })?.isFile() ?? false
const isDirectory = (file) => statSync(file, { throwIfNoEntry: false })?.isDirectory() ?? false

const send = (res, status, file) => {
  const contentType = contentTypes[path.extname(file)] ?? "application/octet-stream"
  res.writeHead(status, { "content-type": contentType, "cache-control": "no-store" })
  res.end(readFileSync(file))
}

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost")
  let pathname
  try {
    pathname = decodeURIComponent(url.pathname)
  } catch {
    pathname = url.pathname
  }
  const file = path.join(root, pathname)

  // build/client の外は返さない
  if (file !== root && !file.startsWith(root + path.sep)) {
    send(res, 404, path.join(root, "404.html"))
    return
  }
  if (isFile(file)) {
    send(res, 200, file)
    return
  }
  if (isDirectory(file) && isFile(path.join(file, "index.html"))) {
    if (!url.pathname.endsWith("/")) {
      res.writeHead(301, { location: `${url.pathname}/${url.search}` })
      res.end()
      return
    }
    send(res, 200, path.join(file, "index.html"))
    return
  }
  send(res, 404, path.join(root, "404.html"))
}).listen(port, "127.0.0.1", () => {
  console.log(`serving ${root} at http://127.0.0.1:${port}/`)
})
