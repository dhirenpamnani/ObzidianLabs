import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { ArrowRight } from 'lucide-react'

import { cn } from '@/lib/utils'

/*
 * Liquid glass button, adapted from
 * https://21st.dev/@designali-in/components/liquid-glass-button
 *
 * Layers, back to front:
 *   1. frosted blur of whatever is behind the button (works everywhere)
 *   2. SVG displacement of that backdrop: the "liquid" ripple (Chromium)
 *   3. glass rim: stacked inset highlights + brand tint
 *   4. shimmer sweep on hover (from the DhirenPamnani btn-glass)
 *   5. label
 * The <GlassFilter /> the ripple refers to is rendered once, in App.
 */

const liquidButtonVariants = cva(
  'group/btn relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium text-white outline-none transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        /* Neutral glass: secondary actions */
        default:
          'shadow-[0_10px_30px_rgba(0,0,0,0.35)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.4),0_0_0_1px_rgba(217,119,87,0.35)]',
        /* Orange-tinted glass: primary actions */
        accent:
          'shadow-[0_10px_30px_-6px_rgba(217,119,87,0.45)] hover:shadow-[0_16px_38px_-6px_rgba(217,119,87,0.6)]',
      },
      size: {
        sm: 'h-9 px-5 text-[13px] [&_svg]:size-3.5',
        md: 'h-11 px-6 text-sm [&_svg]:size-4',
        lg: 'h-13 px-8 text-[15px] [&_svg]:size-4',
      },
    },
    defaultVariants: { variant: 'default', size: 'md' },
  },
)

const tint: Record<NonNullable<VariantProps<typeof liquidButtonVariants>['variant']>, string> = {
  default: 'bg-white/[0.06] ring-1 ring-inset ring-obz-orange/40 group-hover/btn:bg-white/[0.1]',
  accent:
    'bg-obz-orange/90 ring-1 ring-inset ring-white/25 group-hover/btn:bg-obz-orange',
}

type CommonProps = VariantProps<typeof liquidButtonVariants> & {
  /** Show an arrow that nudges right on hover. */
  arrow?: boolean
  children: React.ReactNode
  className?: string
}

type AsLink = CommonProps & React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
type AsButton = CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }
export type LiquidButtonProps = AsLink | AsButton

export function LiquidButton({ className, variant, size, arrow, children, ...props }: LiquidButtonProps) {
  const inner = (
    <>
      {/* 1. frosted backdrop */}
      <span aria-hidden className="absolute inset-0 -z-20 rounded-full backdrop-blur-md backdrop-saturate-150" />
      {/* 2. liquid ripple of the backdrop */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 overflow-hidden rounded-full"
        style={{ backdropFilter: 'url("#container-glass")' }}
      />
      {/* 3. glass rim + tint */}
      <span
        aria-hidden
        className={cn(
          'absolute inset-0 rounded-full transition-colors duration-300',
          'shadow-[0_0_8px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.08),inset_3px_3px_0.5px_-3.5px_rgba(255,255,255,0.09),inset_-3px_-3px_0.5px_-3.5px_rgba(255,255,255,0.85),inset_1px_1px_1px_-0.5px_rgba(255,255,255,0.6),inset_-1px_-1px_1px_-0.5px_rgba(255,255,255,0.6),inset_0_0_6px_6px_rgba(255,255,255,0.12),inset_0_0_2px_2px_rgba(255,255,255,0.06),0_0_12px_rgba(0,0,0,0.15)]',
          tint[variant ?? 'default'],
        )}
      />
      {/* 4. shimmer sweep */}
      <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
        <span className="absolute inset-0 -translate-x-[120%] bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.22)_50%,transparent_70%)] transition-transform duration-700 ease-out group-hover/btn:translate-x-[120%]" />
      </span>
      {/* 5. label */}
      <span className="relative z-10 inline-flex items-center gap-2 [text-shadow:0_1px_1px_rgba(0,0,0,0.25)]">
        {children}
        {arrow && <ArrowRight className="transition-transform duration-300 group-hover/btn:translate-x-1" />}
      </span>
    </>
  )

  const classes = cn(liquidButtonVariants({ variant, size }), className)

  if (props.href !== undefined) {
    return (
      <a data-slot="button" className={classes} {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {inner}
      </a>
    )
  }
  return (
    <button
      data-slot="button"
      type="button"
      className={classes}
      {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {inner}
    </button>
  )
}

/** The SVG filter the liquid ripple refers to. Render once per page. */
export function GlassFilter() {
  return (
    <svg aria-hidden className="pointer-events-none absolute h-0 w-0 overflow-hidden">
      <defs>
        <filter id="container-glass" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          {/* Turbulent noise for the distortion */}
          <feTurbulence type="fractalNoise" baseFrequency="0.05 0.05" numOctaves="1" seed="1" result="turbulence" />
          <feGaussianBlur in="turbulence" stdDeviation="2" result="blurredNoise" />
          {/* Displace the backdrop with the noise */}
          <feDisplacementMap
            in="SourceGraphic"
            in2="blurredNoise"
            scale="70"
            xChannelSelector="R"
            yChannelSelector="B"
            result="displaced"
          />
          <feGaussianBlur in="displaced" stdDeviation="4" result="finalBlur" />
          <feComposite in="finalBlur" in2="finalBlur" operator="over" />
        </filter>
      </defs>
    </svg>
  )
}
