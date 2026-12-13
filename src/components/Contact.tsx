import { Mail, Phone } from 'lucide-react'

import Logo3D from '@/components/Logo3D'
import Reveal from '@/components/Reveal'
import Wordmark from '@/components/Wordmark'
import { NAV_LINKS } from '@/lib/nav'
import { LiquidButton } from '@/components/ui/liquid-glass-button'

const EMAIL = 'ObzidianLabs@gmail.com'
const PHONE_DISPLAY = '+91 81045 06566'
const PHONE_TEL = '+918104506566'

export default function Contact() {
  return (
    <footer id="contact" className="relative overflow-hidden rounded-t-[32px] bg-obz-white px-5 pb-10 text-obz-ink pt-28 sm:px-12 sm:pt-32">
      <div className="pointer-events-none absolute -bottom-40 -left-24 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(217,119,87,0.14),transparent_70%)]" />

      <div className="relative mx-auto max-w-[1200px]">
        <div className="mb-14 grid grid-cols-[minmax(0,1fr)] items-center gap-10 sm:mb-20 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-6">
          <Reveal className="max-w-3xl">
            <p className="mb-4 text-[11px] font-semibold tracking-[0.16em] text-obz-orange">CONTACT</p>
            <h2 className="text-balance text-[clamp(30px,4.5vw,52px)] font-medium leading-[1.08] tracking-[-0.02em] text-obz-ink">
              Let's build something <span className="whitespace-nowrap text-obz-orange">reliable.</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-obz-muted sm:text-[17px]">
              Got a software problem, an underused AI subscription, an idea that needs building, or a system that needs improving? Let's talk.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <LiquidButton
                href={`mailto:${EMAIL}?subject=${encodeURIComponent('Free AI consultation')}`}
                size="lg"
                variant="accent"
              >
                <Mail />
                {EMAIL}
              </LiquidButton>
              <a
                href={`tel:${PHONE_TEL}`}
                className="inline-flex items-center gap-2.5 px-1.5 py-3 text-[15px] text-obz-muted transition-colors hover:text-obz-ink"
              >
                <Phone className="size-4 text-obz-orange" />
                {PHONE_DISPLAY}
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.15} className="flex justify-center">
            <Logo3D className="aspect-square w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[400px]" />
          </Reveal>
        </div>

        <div className="flex flex-col gap-8 border-t border-obz-border pt-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3">
            <Wordmark tone="light" />
            <p className="max-w-sm text-[13px] leading-relaxed text-obz-muted">
              Forging AI into everyday work.
            </p>
          </div>
          <div className="flex flex-col gap-4 md:items-end">
            <nav aria-label="Footer" className="flex flex-wrap gap-7">
              {[...NAV_LINKS, { label: 'Home', href: '#top' }].map((link) => (
                <a key={link.href} href={link.href} className="text-[13px] text-obz-muted transition-colors hover:text-obz-ink">
                  {link.label}
                </a>
              ))}
            </nav>
            <p className="text-[13px] text-obz-muted/80">© {new Date().getFullYear()} Obzidian Labs</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
