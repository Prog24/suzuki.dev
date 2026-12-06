// ビルド時にハイライトしたコードブロックを、描画時に引き当てるためのキー
export const highlightKey = (lang: string, code: string) => `${lang}\n${code}`

// react-markdown が付ける className (language-xxx) から言語名を取り出す
export const languageOf = (className: string | undefined) => /language-(\w+)/.exec(className ?? "")?.[1]
