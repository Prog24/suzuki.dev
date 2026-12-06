import { useContext, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Tweet } from "react-twitter-widgets"
import { CheckIcon, ContentCopyIcon } from "src/components/icons"
import { Tooltip } from "src/components/ui"
import { ThemeModeContext } from "src/providers/ThemeModeProvider"

const copyToClipboard = async (text: string) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return true
  }
  // Clipboard API がないブラウザ向け。document.execCommand は非推奨だが互換性のために残している
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.style.position = "fixed"
  textarea.style.opacity = "0"
  document.body.appendChild(textarea)
  textarea.select()
  const successful = document.execCommand("copy")
  document.body.removeChild(textarea)
  return successful
}

const CopyButton = ({ code }: { code: string }) => {
  const [copied, setCopied] = useState(false)
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current)
      }
    }
  }, [])

  const handleCopy = async () => {
    if (copyTimeoutRef.current) {
      clearTimeout(copyTimeoutRef.current)
    }
    try {
      if (await copyToClipboard(code)) {
        setCopied(true)
        copyTimeoutRef.current = setTimeout(() => setCopied(false), 2000)
      }
    } catch (err) {
      console.error("Failed to copy code:", err)
    }
  }

  const label = copied ? "Copied!" : "Copy code"
  return (
    <Tooltip title={label} className="absolute top-2 right-2">
      <button
        type="button"
        aria-label={label}
        className="relative m-0 inline-flex flex-none cursor-pointer appearance-none items-center justify-center rounded-[50%] border-0 bg-copy p-1 text-center align-middle text-[1.125rem] text-copy-fg outline-0 transition-[background-color] duration-150 select-none [-webkit-tap-highlight-color:transparent] hover:bg-copy-hover"
        onClick={handleCopy}
      >
        {copied ? <CheckIcon size="small" /> : <ContentCopyIcon size="small" />}
      </button>
    </Tooltip>
  )
}

type Islands = {
  codeBlocks: HTMLElement[]
  tweets: HTMLElement[]
}

// ビルド時にHTMLへ変換した記事本文 (src/lib/posts.server.ts の renderMarkdown) を表示する。
// 操作が必要な部分 (コピーボタン・埋め込みツイート) だけ、表示後に該当箇所へ React で描画する
const ArticleBody = ({ html }: { html: string }) => {
  const { mode } = useContext(ThemeModeContext)
  const ref = useRef<HTMLDivElement>(null)
  const [islands, setIslands] = useState<Islands>({ codeBlocks: [], tweets: [] })

  // html が変わったときは親が key で作り直すので、マウント時に一度だけ探せばよい
  useEffect(() => {
    const root = ref.current
    if (!root) {
      return
    }
    setIslands({
      codeBlocks: Array.from(root.querySelectorAll<HTMLElement>("[data-code-block]")),
      tweets: Array.from(root.querySelectorAll<HTMLElement>("[data-tweet-id]")),
    })
  }, [])

  return (
    <>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: ビルド時に記事の Markdown から生成したHTML */}
      <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />
      {islands.codeBlocks.map((element, index) =>
        createPortal(<CopyButton code={element.querySelector("pre")?.textContent ?? ""} />, element, `code-${index}`),
      )}
      {islands.tweets.map((element, index) =>
        createPortal(
          <Tweet tweetId={element.dataset.tweetId ?? ""} options={mode === "dark" ? { theme: "dark" } : {}} />,
          element,
          `tweet-${index}`,
        ),
      )}
    </>
  )
}

export default ArticleBody
