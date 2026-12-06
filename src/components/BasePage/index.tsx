import type { ReactNode } from "react"
import Profile from "src/components/Profile"
import { Container } from "src/components/ui"

const BasePage = ({ children }: { children: ReactNode }) => {
  return (
    <div className="bg-page">
      <Profile />
      <Container className="py-4 md:py-8">
        <div className="rounded-[8px] bg-paper [background-image:var(--paper-overlay)] p-4 text-fg shadow-paper transition-shadow duration-300">
          {children}
        </div>
      </Container>
    </div>
  )
}

export default BasePage
