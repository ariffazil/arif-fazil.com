import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useNow, formatKL } from '@/hooks/useNow'
import { brand, primaryNav, type NavItem } from '@/data/navCanon'

export const agenticMirrors = [
  { label: 'mcp', name: 'MCP Gateway', href: 'https://mcp.arif-fazil.com/mcp', icon: '🔌', desc: 'WebMCP & Tool Discovery' },
  { label: 'hermes', name: 'HERMES', href: 'https://hermes.arif-fazil.com', icon: '🪽', desc: 'Meaning Integrity & Civic Voice' },
  { label: 'geox', name: 'GEOX', href: 'https://geox.arif-fazil.com', icon: '🌍', desc: 'Subsurface Earth Engine' },
  { label: 'well', name: 'WELL', href: 'https://well.arif-fazil.com', icon: '🫀', desc: 'Vitality & Homeostasis' },
  { label: 'wealth', name: 'WEALTH', href: 'https://wealth.arif-fazil.com', icon: '💰', desc: 'Capital & Claims Registry' },
  { label: 'aaa', name: 'AAA', href: 'https://aaa.arif-fazil.com', icon: '🏛️', desc: 'Sovereign Agent Cards & Skills' },
  { label: 'arifos', name: 'arifOS', href: 'https://arifos.arif-fazil.com', icon: '⚖️', desc: 'F1-F13 Governance Kernel' },
  { label: 'forge', name: 'A-FORGE', href: 'https://forge.arif-fazil.com', icon: '👐', desc: 'Execution & Mutation Shell' },
]

// Human-first glosses for canonical nav tokens (annotation only — the nav list itself stays canon-derived).
// Purpose: a first-time visitor gets a plain-language hint for 999/000/AAA/words/work without diluting identity.
const navHints: Record<string, string> = {
  '/': 'Home — sovereign surface',
  '/about': 'About — who is Arif Fazil',
  '/earth': 'Earth — live geology globe, wells & basins',
  '/world': 'World — economics & situational atlas',
  '/makcikgpt': 'MakcikGPT — dapur pasar malam. Tanya pasal PETRONAS, MyKad, Sarawak, duit negara. Surat, siasatan, suara jiran dalam Bahasa Makcik.',
  '/words': 'Words — essays & analysis',
  '/work': 'Work — projects, systems & the substrate',
  '/999': '999 — proof, audit & verification',
  '/000': '000 — machine context (for agents)',
  '/AAA': 'AAA — canon & agent federation',
  '/aaa': 'AAA — canon & agent federation',
}

function NavItemLink({
  item,
  className,
  activeClassName,
  onClick,
  mobile,
}: {
  item: NavItem
  className?: string
  activeClassName?: string
  onClick?: () => void
  mobile?: boolean
}) {
  const hrefNorm = item.href.replace(/\/$/, '') || '/'
  const hint = navHints[hrefNorm]
  const base =
    className ??
    'inline-flex items-center min-h-[24px] font-mono text-[11px] lg:text-[12px] uppercase tracking-[0.06em] transition-colors text-[#B8B6AE] hover:text-[#E8E6DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2'
  const active =
    activeClassName ??
    `text-[#FFD600] font-semibold underline decoration-[#FFD600] decoration-2 underline-offset-8`

  const forceStatic =
    item.mode === 'static' ||
    item.mode === 'external' ||
    item.external

  if (forceStatic) {
    return (
      <a
        href={item.href}
        title={hint}
        aria-label={hint}
        onClick={onClick}
        className={base}
        {...(item.external || item.mode === 'external'
          ? { target: '_blank', rel: 'noreferrer' }
          : {})}
      >
        {item.label}
      </a>
    )
  }

  return (
    <NavLink
      to={item.href}
      title={hint}
      aria-label={hint}
      onClick={onClick}
      className={({ isActive }) =>
        `${base} ${isActive ? active : ''} ${mobile ? 'font-display text-3xl tracking-[-0.02em] normal-case no-underline' : ''}`
      }
    >
      {item.label}
    </NavLink>
  )
}

export default function Navbar() {
  const now = useNow()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-[#30343B] bg-[#0A0B0D]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3 shrink-0">
          <Link
            to={brand.href}
            className="flex items-center gap-1.5 font-mono text-[14px] font-semibold tracking-[0.12em] text-[#E8E6DF] hover:text-[#FFD600] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2"
          >
            <span className="font-mono text-sm font-bold text-[#E63946]" aria-hidden="true">Ψ</span>
            <span>{brand.label}</span>
          </Link>
        </div>

        {/* Desktop Primary Nav (8 canonical items) */}
        <nav className="hidden items-center gap-3.5 lg:gap-5 md:flex" aria-label="Primary">
          {primaryNav.filter((l) => l.href !== '/').map((l) => (
            <NavItemLink key={l.href + l.label} item={l} />
          ))}
        </nav>

        <div className="hidden sm:flex items-center gap-3 shrink-0">
          {/* Live Clock */}
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.04em] text-ink-soft pl-2 border-l border-ink-soft/20">
            <span className="w-1.5 h-1.5 rounded-full bg-[#31C48D] animate-pulse" />
            <span className="text-ink font-medium tabular-nums">{formatKL(now)}</span>
            <span className="text-ink-soft">MYT</span>
          </div>
        </div>

        {/* Mobile toggle button */}
        <button
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] font-mono text-[12px] uppercase tracking-[0.06em] text-ink-soft hover:text-ink md:hidden"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          Menu
        </button>
      </div>

      {/* Thin rail accent */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-ember/30 to-transparent" aria-hidden />
    </header>

      {/* Drawer is a sibling of the header. backdrop-filter on the header
          makes it a containing block, which trapped position:fixed inside a 58px bar. */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[80] flex flex-col bg-[#0A0B0D] px-6 py-5 md:hidden overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-[17px] font-semibold text-ink">{brand.label}</span>
              <button
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] font-mono text-[12px] uppercase tracking-[0.06em] text-ink-soft"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
              >
                Close
              </button>
            </div>

            <nav className="mt-8 flex flex-col gap-4" aria-label="Primary mobile">
              {primaryNav.filter((l) => l.href !== '/').map((l, i) => (
                <motion.div
                  key={l.href + l.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.2 }}
                >
                  <NavItemLink
                    item={l}
                    mobile
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center min-h-[44px] font-display text-2xl tracking-[-0.02em] text-ink"
                  />
                </motion.div>
              ))}
            </nav>

            <div className="mt-auto pt-6 flex items-center gap-2 font-mono text-[11px] tabular-nums text-ink-soft">
              <span className="w-1.5 h-1.5 rounded-full bg-[#31C48D] animate-pulse" />
              <span>KUALA LUMPUR · {formatKL(now)} MYT</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
