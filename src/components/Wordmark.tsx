import { cn } from '@/lib/utils'

/**
 * Text wordmark per color.md: "Obzidian" in Space Grotesk 600 (-0.02em) with an
 * orange "z", and "LABS" in Space Grotesk 500 at 0.5em tracking.
 */
export default function Wordmark({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  const light = tone === 'light'
  return (
    <span className={cn('inline-flex items-baseline gap-2.5 font-brand leading-none', light ? 'text-obz-ink' : 'text-white', className)}>
      <span className="text-[19px] font-semibold tracking-[-0.02em]">
        Ob<span className="text-obz-orange">z</span>idian
      </span>
      <span className={cn('text-[11px] font-medium tracking-[0.5em]', light ? 'text-obz-muted' : 'text-obz-tagline')}>LABS</span>
    </span>
  )
}
