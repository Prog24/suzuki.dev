import { type ReactNode, useContext } from "react"
import { Link } from "react-router"
import {
  DarkModeIcon,
  GitHubIcon,
  LightModeIcon,
  NoteIcon,
  RssFeedIcon,
  TwitterIcon,
  ZennIcon,
} from "src/components/icons"
import { Container, Tooltip } from "src/components/ui"
import { ThemeModeContext } from "src/providers/ThemeModeProvider"

const ProfileLink = ({ icon, href, children }: { icon: ReactNode; href: string; children: ReactNode }) => (
  <p className="inline-flex items-center align-text-bottom">
    {icon}
    <a className="mr-2 text-fg" href={href} target="_blank" rel="noreferrer">
      {" "}
      {children}
    </a>
  </p>
)

const Profile = () => {
  const { mode, setMode } = useContext(ThemeModeContext)
  const toggleLabel = mode === "light" ? "Dark Mode" : "Light Mode"
  return (
    <div className="w-full bg-paper [border-top:8px_solid_var(--color-primary)] p-4 md:p-16 md:pt-8">
      <Container>
        <div className="flex flex-row-reverse p-2">
          <Tooltip title={toggleLabel}>
            <button
              type="button"
              aria-label={toggleLabel}
              className="relative m-0 inline-flex flex-none cursor-pointer appearance-none items-center justify-center rounded-[50%] border-0 bg-transparent p-3 text-center align-middle text-[1.75rem] text-primary outline-0 transition-[background-color] duration-150 select-none [-webkit-tap-highlight-color:transparent] hover:bg-primary-hover"
              onClick={() => setMode(mode === "light" ? "dark" : "light")}
            >
              {mode === "light" ? <DarkModeIcon /> : <LightModeIcon />}
            </button>
          </Tooltip>
        </div>
        <div className="flex">
          <div className="min-w-[100px]">
            <img className="size-[100px] rounded-[50%]" src="/icon.webp" width={100} height={100} alt="Icon" />
          </div>
          <div className="ml-6">
            <h5 className="m-0 mb-2 text-[1.5rem] leading-[1.334] font-normal tracking-normal text-fg">szk</h5>
            <p className="m-0 text-fg-muted">
              Webエンジニア
              <br />
              最近はWeb系の開発をしている．
            </p>
          </div>
        </div>
        <div className="mt-4">
          <ProfileLink icon={<TwitterIcon className="text-[#1DA1F2]" />} href="https://twitter.com/Prog24_jp">
            Prog24_jp
          </ProfileLink>
          <ProfileLink icon={<GitHubIcon className="text-[#171515]" />} href="https://github.com/Prog24">
            Prog24
          </ProfileLink>
          <ProfileLink icon={<NoteIcon className="text-[#41C9B4]" />} href="https://note.com/Prog24">
            Prog24
          </ProfileLink>
          <ProfileLink icon={<ZennIcon className="text-[#1DA1F2]" />} href="https://zenn.dev/prog24">
            prog24
          </ProfileLink>
          <p className="inline-flex items-center align-text-bottom">
            <RssFeedIcon className="text-primary" />
            <Link className="mr-2 cursor-pointer text-fg underline" to="/blog/">
              Blog
            </Link>
          </p>
        </div>
      </Container>
    </div>
  )
}

export default Profile
