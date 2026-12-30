import * as React from 'react'

import { cn } from '@/lib/utils'
import { LiquidButton } from '@/components/ui/liquid-glass-button'

/*
 * Service card, adapted from https://21st.dev/@lavikatiyar/components/card-7
 *
 * Same motion as the original: the card lifts, the photo zooms, the details slide
 * up and the action row rises into view on hover. Additions:
 *   - photos are toned into a brand-orange duotone that eases off on hover
 *   - keyboard focus inside the card triggers the same reveal
 *   - on touch screens (no hover) the action row is shown from the start
 */

export interface ServiceCardProps extends React.HTMLAttributes<HTMLElement> {
  index: number
  total: number
  imageUrl: string
  imageAlt: string
  icon: React.ReactNode
  title: string
  stack: string
  overview: string
  /** Big figure in the action row (card-7's price slot) */
  highlight?: string
  highlightNote?: string
  ctaLabel?: string
  ctaHref?: string
}

export const ServiceCard = React.forwardRef<HTMLElement, ServiceCardProps>(
  (
    {
      className,
      index,
      total,
      imageUrl,
      imageAlt,
      icon,
      title,
      stack,
      overview,
      highlight = 'Free',
      highlightNote = 'first consult',
      ctaLabel = "Let's talk",
      ctaHref = '#contact',
      ...props
    },
    ref,
  ) => {
    const reveal = 'group-hover:bottom-0 group-hover:opacity-100 group-focus-within:bottom-0 group-focus-within:opacity-100 touch:bottom-0 touch:opacity-100'
    const lift = 'group-hover:-translate-y-20 group-focus-within:-translate-y-20 touch:-translate-y-20'

    return (
      <article
        ref={ref}
        className={cn(
          'group relative isolate flex min-h-[500px] w-full overflow-hidden rounded-2xl border border-obz-ink/10 bg-obz-ink shadow-lg shadow-obz-ink/10',
          'transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-2xl hover:shadow-obz-orange/25 focus-within:-translate-y-2',
          className,
        )}
        {...props}
      >
        {/* Photo, zooms on hover */}
        <img
          src={imageUrl}
          alt={imageAlt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 -z-10 h-full w-full object-cover brightness-[0.72] grayscale-[0.85] transition-[transform,filter] duration-500 ease-in-out group-hover:scale-110 group-hover:brightness-[0.85] group-hover:grayscale-[0.35]"
        />
        {/* Brand duotone */}
        <div className="absolute inset-0 -z-10 bg-obz-orange opacity-60 mix-blend-color transition-opacity duration-500 group-hover:opacity-30" />
        {/* Gradient for legibility */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-obz-ink from-15% via-obz-ink/75 via-55% to-obz-ink/10" />
        <div className="absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-obz-ink/60 to-transparent" />

        <div className="relative flex w-full flex-col justify-between p-6">
          {/* Top: icon + index */}
          <div className="flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/40 bg-obz-ink/30 text-white backdrop-blur-sm transition-colors duration-300 group-hover:border-obz-orange [&_svg]:size-5">
              {icon}
            </div>
            <span className="font-brand text-sm font-medium tracking-widest text-white/60">
              {String(index).padStart(2, '0')}
              <span className="text-white/30"> / {String(total).padStart(2, '0')}</span>
            </span>
          </div>

          {/* Middle: details, slide up on hover */}
          <div className={cn('space-y-4 transition-transform duration-500 ease-in-out', lift)}>
            <div>
              <h3 className="text-2xl font-semibold leading-tight tracking-tight text-white">{title}</h3>
              <p className="mt-1.5 text-[13px] font-medium text-obz-orange">{stack}</p>
            </div>
            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.16em] text-white/85">OVERVIEW</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-white/70">{overview}</p>
            </div>
          </div>

          {/* Bottom: outcome + action, revealed on hover */}
          <div
            className={cn(
              'absolute -bottom-20 left-0 w-full p-6 opacity-0 transition-all duration-500 ease-in-out',
              reveal,
            )}
          >
            <div className="flex items-end justify-between gap-3 border-t border-white/15 pt-4">
              <p className="leading-none">
                <span className="text-3xl font-semibold tracking-tight text-white">{highlight}</span>
                <span className="mt-1.5 block text-[13px] text-white/70">{highlightNote}</span>
              </p>
              <LiquidButton href={ctaHref} size="sm" variant="accent" arrow>
                {ctaLabel}
              </LiquidButton>
            </div>
          </div>
        </div>
      </article>
    )
  },
)
ServiceCard.displayName = 'ServiceCard'
