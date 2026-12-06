import { type ReactNode, useContext, useEffect, useRef, useState } from "react"
import { Tweet } from "react-twitter-widgets"
import { CheckIcon, ContentCopyIcon } from "src/components/icons"
import { Tooltip } from "src/components/ui"
import { highlightKey, languageOf } from "src/lib/highlightKey"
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

type CodeBlockProps = {
  className?: string
  children?: ReactNode
  // ビルド時にハイライト済みのHTML (highlightKey で引く)
  highlighted: Record<string, string>
}

const CodeBlock = ({ className, children, highlighted }: CodeBlockProps) => {
  const { mode } = useContext(ThemeModeContext)
  const lang = languageOf(className)
  // 末尾の改行は react-markdown が付けるものなので落とす
  const code = String(children).replace(/\n$/, "")

  if (!lang) {
    return <code className={className}>{children}</code>
  }

  if (lang === "twitter") {
    return <Tweet tweetId={code} options={mode === "dark" ? { theme: "dark" } : {}} />
  }

  const html = highlighted[highlightKey(lang, code)]
  if (!html) {
    return (
      <pre>
        <code>{code}</code>
      </pre>
    )
  }

  return (
    <div className="relative [&_pre]:m-0">
      <CopyButton code={code} />
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: ビルド時に shiki が生成したHTML */}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}

export default CodeBlock
