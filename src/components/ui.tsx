// MUI の同名コンポーネントと同じ見た目になるよう Tailwind で組んだ部品
import { Children, type ReactNode } from "react"
import { Link } from "react-router"

export const Container = ({ className = "", children }: { className?: string; children: ReactNode }) => (
  <div className={`mx-auto w-full px-4 sm:px-6 md:max-w-[900px] ${className}`}>{children}</div>
)

export const List = ({ children }: { children: ReactNode }) => (
  <ul className="relative m-0 list-none px-0 py-2">{children}</ul>
)

export const ListItem = ({ children }: { children: ReactNode }) => (
  <li className="relative flex w-full items-center justify-start bg-clip-padding text-left [border-bottom:1px_solid_var(--divider)]">
    {children}
  </li>
)

// ListItem の中に置くリンクに付けるクラス
export const listItemButtonClass =
  "relative flex min-w-0 grow cursor-pointer items-center justify-start py-2 text-left text-inherit no-underline outline-0 transition-[background-color] duration-150 select-none [-webkit-tap-highlight-color:transparent] hover:bg-hover focus-visible:bg-focus"

export const ListItemText = ({ children }: { children: ReactNode }) => (
  <div className="my-1.5 min-w-0 flex-auto">{children}</div>
)

export const Breadcrumbs = ({ children }: { children: ReactNode }) => (
  <nav aria-label="breadcrumb" className="m-0 text-fg-muted">
    <ol className="m-0 flex list-none flex-wrap items-center p-0">
      {Children.toArray(children).flatMap((child, index) => [
        index > 0 && (
          // biome-ignore lint/suspicious/noArrayIndexKey: 並びが変わらない静的なリスト
          <li key={`separator-${index}`} aria-hidden="true" className="mx-2 flex select-none">
            /
          </li>
        ),
        // biome-ignore lint/suspicious/noArrayIndexKey: 並びが変わらない静的なリスト
        <li key={`item-${index}`}>{child}</li>,
      ])}
    </ol>
  </nav>
)

export const BreadcrumbLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="cursor-pointer text-fg-muted underline">
    {children}
  </Link>
)

export const Chip = ({ label }: { label: string }) => (
  <div className="m-1 inline-flex h-6 max-w-full items-center justify-center rounded-[16px] bg-chip align-middle text-[0.8125rem] leading-[1.5] whitespace-nowrap text-fg transition-[background-color,box-shadow] duration-300">
    <span className="overflow-hidden px-2 text-ellipsis whitespace-nowrap">{label}</span>
  </div>
)

// ホバーまたはキーボードフォーカスで、子要素の下にラベルを出す
export const Tooltip = ({
  title,
  className = "relative",
  children,
}: {
  title: string
  className?: string
  children: ReactNode
}) => (
  <span className={`group/tooltip inline-flex ${className}`}>
    {children}
    <span
      role="tooltip"
      className="pointer-events-none absolute top-full left-1/2 z-10 mt-[14px] -translate-x-1/2 scale-75 rounded-[4px] bg-[rgba(97,97,97,0.92)] px-2 py-1 text-[0.6875rem] leading-[1.4em] font-medium whitespace-nowrap text-white opacity-0 transition-[opacity,scale] duration-200 group-hover/tooltip:scale-100 group-hover/tooltip:opacity-100 group-hover/tooltip:delay-100 group-has-focus-visible/tooltip:scale-100 group-has-focus-visible/tooltip:opacity-100"
    >
      {title}
    </span>
  </span>
)
