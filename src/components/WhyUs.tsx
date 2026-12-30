import Reveal from '@/components/Reveal'
import AnimatedGradient from '@/components/ui/animated-gradient'
import { LiquidButton } from '@/components/ui/liquid-glass-button'

/*
 * Section 3: a slow swirling gradient (Prism preset) in the hero palette, ink,
 * brand orange #D97757 and peach, behind a dark glass pitch card. It only renders while on screen.
 */

const STATS = [
  { value: 'Free', label: 'AI consultation to start' },
  { value: 'Problem first', label: 'then the right tool for the job' },
  { value: 'Built to last', label: 'reliable systems designs' },
]

export default function WhyUs() {
  return (
    <section id="why-us" className="relative min-h-svh w-full overflow-hidden bg-obz-ink">
      <AnimatedGradient className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-obz-ink to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-obz-ink" />

      <div className="relative z-10 mx-auto flex min-h-svh max-w-4xl flex-col items-center justify-center px-4 py-24 sm:px-5 sm:py-28">
        <Reveal className="w-full rounded-[24px] border border-white/10 bg-obz-ink/55 px-5 py-10 sm:rounded-[28px] sm:px-14 sm:py-14 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl sm:px-14">
          <p className="text-[11px] font-semibold tracking-[0.25em] text-obz-orange">THE OBZIDIAN EDGE</p>
          <h2 className="mt-5 text-balance text-[clamp(28px,5vw,52px)] font-medium leading-[1.1] tracking-[-0.02em] text-white">
            Behind every solution we build is a{' '}
            <span className="text-gradient-orange">focus on solving real business problems</span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-[15px] leading-relaxed text-obz-tagline sm:text-[17px]">
            Most businesses use AI the way they'd use a search bar: one question at a time. We take it further.
            Obzidian Labs connects AI to the systems you already run, automates the tasks that eat your week, and
            builds dashboards that turn your data into decisions. You get less busywork, faster answers and a team
            that spends its time on what matters.
          </p>

          <dl className="mx-auto mt-8 grid max-w-2xl grid-cols-1 gap-5 border-y sm:mt-10 border-white/10 py-7 sm:grid-cols-3 sm:gap-4">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="mt-1 text-[13px] text-white/60">{s.label}</dt>
                <dd className="text-xl font-medium text-white">{s.value}</dd>
              </div>
            ))}
          </dl>

          <LiquidButton href="#contact" size="lg" variant="accent" arrow className="mt-8 sm:mt-10">
            Get your free AI consult
          </LiquidButton>
        </Reveal>
      </div>
    </section>
  )
}
