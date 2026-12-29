/**
 * ArrowFooter — Temporal Minimal human-first footer (Option A).
 * Three quiet human columns (Presence · Work · Connect) + one subordinate machine line.
 * Deep organ maps & JSON inventories live on /map and /arifos/.
 */

const presenceLinks = [
  { label: 'About', href: '/about' },
  { label: 'Writing', href: '/words/' },
  { label: 'Engage', href: '/engage/' },
  { label: 'Briefing', href: '/institution/' },
] as const

const workLinks = [
  { label: 'Wells & Evidence', href: '/work/' },
  { label: 'Earth', href: '/earth/' },
  { label: 'Observatory', href: '/arifos/' },
] as const

const connectLinks = [
  { label: 'Contact', href: '/contact/', external: false },
  { label: 'Telegram', href: 'https://t.me/ariffazil', external: true },
  { label: 'GitHub', href: 'https://github.com/ariffazil', external: true },
] as const

export default function Footer() {
  return (
    <footer className="border-t border-[#30343B] bg-[#0A0B0D] text-[#E8E6DF]">
      <div className="mx-auto max-w-[1200px] px-6 py-14 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
          {/* Column 1 — Presence */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFD600] mb-4">
              Presence
            </p>
            <ul className="space-y-2.5 font-sans text-sm text-[#B8B6AE]">
              {presenceLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="hover:text-[#E8E6DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2 transition-colors inline-block -my-3 py-3">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2 — Work */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFD600] mb-4">
              Work
            </p>
            <ul className="space-y-2.5 font-sans text-sm text-[#B8B6AE]">
              {workLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="hover:text-[#E8E6DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2 transition-colors inline-block -my-3 py-3">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Connect */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFD600] mb-4">
              Connect
            </p>
            <ul className="space-y-2.5 font-sans text-sm text-[#B8B6AE]">
              {connectLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="hover:text-[#E8E6DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2 transition-colors inline-block -my-3 py-3"
                    {...(l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  >
                    {l.label}
                    {l.external ? ' ↗' : ''}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Single subordinate machine & creed line */}
        <div className="mt-12 pt-6 border-t border-[#30343B] flex flex-col gap-3">
          <p className="font-mono text-[11px] tracking-[0.06em] text-[#9AA0A8]">
            For machines:{' '}
            <a href="/human/" className="underline underline-offset-4 hover:text-[#E8E6DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2 transition-colors">
              /human
            </a>
            {' · '}
            <a href="/llms.txt" className="underline underline-offset-4 hover:text-[#E8E6DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2 transition-colors">
              /llms.txt
            </a>
            {' · '}
            <a href="/index.md" className="underline underline-offset-4 hover:text-[#E8E6DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2 transition-colors">
              /index.md
            </a>
            {' · '}
            <a href="/.well-known/public-capabilities.json" className="underline underline-offset-4 hover:text-[#E8E6DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2 transition-colors">
              capabilities
            </a>
            {' · '}
            <a
              href="https://mcp.arif-fazil.com/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 hover:text-[#E8E6DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2 transition-colors"
            >
              mcp
            </a>
          </p>
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <p className="font-display italic text-sm text-[#FFD600]">
              Ditempa bukan diberi — forged, not given.
            </p>
            <p className="font-mono text-[11px] tracking-[0.06em] text-[#9AA0A8]">
              © 2026 ARIF FAZIL ·{' '}
              <a href="/privacy/" className="underline underline-offset-4 hover:text-[#E8E6DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2 transition-colors">
                Privacy
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
