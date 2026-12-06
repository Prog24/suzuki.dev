import { createContext, type Dispatch, type ReactNode, type SetStateAction, useState } from "react"

export type ThemeMode = "light" | "dark"

type ThemeModeContextType = {
  mode: ThemeMode
  setMode: Dispatch<SetStateAction<ThemeMode>>
}

export const ThemeModeContext = createContext<ThemeModeContextType>({ mode: "dark", setMode: () => {} })
ThemeModeContext.displayName = "ThemeModeContext"

export const ThemeModeProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setMode] = useState<ThemeMode>("dark")
  return (
    <ThemeModeContext.Provider value={{ mode, setMode }}>
      {/* 配色は app.css の [data-theme] で切り替える */}
      <div data-theme={mode}>{children}</div>
    </ThemeModeContext.Provider>
  )
}
