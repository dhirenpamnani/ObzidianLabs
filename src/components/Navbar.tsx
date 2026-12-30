import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { NAV_LINKS } from '@/lib/nav'
import Wordmark from '@/components/Wordmark'
import { LiquidButton } from '@/components/ui/liquid-glass-button'


export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile menu with Escape, or once the page scrolls away.
  useEffect(() => {
    if (!open) return
    const startY = window.scrollY
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onScroll = () => Math.abs(window.scrollY - startY) > 60 && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll)
    }
  }, [open])

  return (
    <>
      <nav
        className={cn(
          'fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b px-5 py-4 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color] duration-300 sm:px-12 sm:py-[18px]',
          scrolled ? 'border-white/[0.08] bg-obz-ink/90' : 'border-transparent bg-obz-ink/30',
        )}
      >
        <a href="#top" aria-label="Obzidian Labs, back to top" className="rounded-md">
          <Wordmark />
        </a>

        <div className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-white/75 transition-colors duration-200 hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <LiquidButton href="#contact" size="sm">
            Contact us
          </LiquidButton>
        </div>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="flex h-[38px] w-[38px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-white/20 md:hidden"
        >
          <span
            className={cn(
              'h-[1.5px] w-4 bg-white transition-transform duration-300',
              open && 'translate-y-[2.75px] rotate-45',
            )}
          />
          <span
            className={cn(
              'h-[1.5px] w-4 bg-white transition-transform duration-300',
              open && '-translate-y-[2.75px] -rotate-45',
            )}
          />
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={cn(
          'fixed inset-x-5 top-[74px] z-49 flex flex-col gap-4 rounded-2xl border border-white/10 bg-obz-ink/95 p-5 backdrop-blur-2xl transition-[opacity,transform,visibility] duration-200 md:hidden',
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-2 opacity-0',
        )}
      >
        {NAV_LINKS.map((link) => (
          <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="text-base text-white">
            {link.label}
          </a>
        ))}
        <a href="#contact" onClick={() => setOpen(false)} className="text-base text-obz-orange">
          Contact us
        </a>
      </div>
    </>
  )
}
