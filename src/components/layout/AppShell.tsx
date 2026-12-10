import { useEffect, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import {
  BarChart3,
  BookOpen,
  Gamepad2,
  Home,
  Library,
  Moon,
  Sparkles,
  Sun,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react'
import { Logo } from '../ui/Logo'
import { ProgressBar } from '../ui/ProgressBar'
import { Toaster } from '../ui/Extras'
import { useProgress } from '../../context/ProgressContext'
import { cn } from '../../lib/utils'

const PRIMARY_NAV = [
  { to: '/', label: 'Beranda', icon: Home, end: true },
  { to: '/learn', label: 'Belajar', icon: BookOpen },
  { to: '/arcade', label: 'Arcade', icon: Gamepad2 },
  { to: '/generate', label: 'Generate Soal', icon: Sparkles },
  { to: '/playground', label: 'Playground', icon: Terminal },
  { to: '/progress', label: 'Progres', icon: BarChart3 },
  { to: '/achievements', label: 'Pencapaian', icon: Trophy },
  { to: '/glossary', label: 'Glosarium', icon: Library },
]

const MOBILE_NAV = PRIMARY_NAV.slice(0, 5)

function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { progress, updateSettings } = useProgress()
  const dark = progress.settings.theme === 'dark'
  return (
    <button
      type="button"
      onClick={() => updateSettings({ theme: dark ? 'light' : 'dark' })}
      className={cn(
        'flex items-center justify-center rounded-lg border border-line text-muted transition hover:bg-surface-2 hover:text-ink',
        compact ? 'h-9 w-9' : 'h-9 gap-2 px-3 text-xs font-medium',
      )}
      aria-label={dark ? 'Aktifkan tema terang' : 'Aktifkan tema gelap'}
      title={dark ? 'Tema terang' : 'Tema gelap'}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
      {!compact && (dark ? 'Terang' : 'Gelap')}
    </button>
  )
}

function Sidebar() {
  const { progress, level } = useProgress()
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-line bg-surface/70 px-4 py-5 backdrop-blur lg:flex">
      <NavLink to="/" className="px-2">
        <Logo />
      </NavLink>

      <nav className="mt-7 flex flex-1 flex-col gap-1" aria-label="Navigasi utama">
        {PRIMARY_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-500/12 text-brand-600 dark:text-brand-300'
                  : 'text-muted hover:bg-surface-2 hover:text-ink',
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  size={18}
                  className={cn(isActive ? 'text-brand-500 dark:text-brand-300' : 'text-muted group-hover:text-ink')}
                />
                {item.label}
                {item.to === '/arcade' && (
                  <span className="ml-auto rounded-full bg-sun-400/15 px-1.5 py-0.5 text-[10px] font-bold text-sun-600 dark:text-sun-400">
                    GAME
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 rounded-2xl border border-line bg-surface-2/70 p-3.5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Zap size={13} className="text-sun-500" /> Level {level.level}
          </span>
          <span className="text-[11px] tabular-nums text-muted">
            {level.xpIntoLevel}/{level.xpForNext} XP
          </span>
        </div>
        <p className="mt-1 text-sm font-bold">{level.title}</p>
        <ProgressBar value={level.progress} className="mt-2" size="sm" />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[11px] text-muted">{progress.xp} XP total</span>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  )
}

function MobileHeader() {
  const { level } = useProgress()
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/85 px-4 py-3 backdrop-blur lg:hidden">
      <NavLink to="/">
        <Logo size={30} showText={false} />
        <span className="sr-only">Python Quest</span>
      </NavLink>
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-semibold">
          <Zap size={12} className="text-sun-500" /> Lv {level.level}
        </span>
        <ThemeToggle compact />
      </div>
    </header>
  )
}

function MobileNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around border-t border-line bg-surface/95 px-2 pb-[max(env(safe-area-inset-bottom),0.35rem)] pt-1.5 backdrop-blur lg:hidden"
      aria-label="Navigasi bawah"
    >
      {MOBILE_NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'flex flex-1 flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-[10px] font-medium transition-colors',
              isActive ? 'text-brand-500 dark:text-brand-300' : 'text-muted',
            )
          }
        >
          <item.icon size={19} />
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

export function AppShell() {
  const { progress } = useProgress()
  return (
    <MotionConfig reducedMotion={progress.settings.reducedMotion ? 'always' : 'never'}>
      <div className="min-h-screen">
        <ScrollToTop />
        <Sidebar />
        <MobileHeader />
        <div className="lg:pl-[264px]">
          <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-14 lg:pt-9">
            <Outlet />
          </main>
        </div>
        <MobileNav />
        <Toaster />
      </div>
    </MotionConfig>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="text-balance text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
