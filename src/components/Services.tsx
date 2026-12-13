import { Blocks, Box, LayoutDashboard, Workflow } from 'lucide-react'

import Reveal from '@/components/Reveal'
import { ServiceCard } from '@/components/ui/service-card'

const img = (name: string) => `${import.meta.env.BASE_URL}images/services/${name}.webp`

const SERVICES = [
  {
    icon: <Blocks />,
    title: 'AI Integrations & Claude Setup',
    stack: 'Claude · Projects · MCP connectors',
    overview:
      'Connect Claude and other AI models to your data, documents and tools. We configure projects, connectors and custom integrations so your AI answers with your business context, not generic guesses.',
    imageUrl: img('integrations'),
    imageAlt: 'A network of connected glass cubes',
  },
  {
    icon: <Workflow />,
    title: 'Workflow Automation',
    stack: 'n8n · Zapier · Make · APIs',
    overview:
      'Reports, inbox triage, follow-ups, data entry: we turn repetitive tasks into automated workflows. Your team spends less time on busywork and more time on decisions.',
    imageUrl: img('automation'),
    imageAlt: 'Close-up of a circuit board',
  },
  {
    icon: <LayoutDashboard />,
    title: 'Custom Software & Dashboards',
    stack: 'Dashboards · Internal tools · Web & desktop',
    overview:
      'Live dashboards, internal tools and desktop or web apps built around how you actually work. Software that fits your process, not the other way around.',
    imageUrl: img('software'),
    imageAlt: 'An analytics dashboard with charts on a dark screen',
  },
  {
    icon: <Box />,
    title: 'Interactive 3D Websites',
    stack: 'Three.js · React Three Fiber · GSAP',
    overview:
      'Immersive, high-performance 3D web experiences that make your brand impossible to scroll past. Fast to launch and built to convert.',
    imageUrl: img('web3d'),
    imageAlt: 'Flowing white 3D waves',
  },
]

export default function Services() {
  return (
    <section id="services" className="relative bg-[linear-gradient(to_bottom,var(--color-obz-ink)_50%,var(--color-obz-sand)_50%)] px-2 sm:px-4">
      <div className="relative overflow-hidden rounded-[32px] bg-obz-white px-5 py-24 text-obz-ink sm:rounded-[40px] sm:px-10 sm:py-32">
        {/* Soft brand glow */}
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(217,119,87,0.14),transparent_70%)]" />

        <div className="relative mx-auto max-w-[1240px]">
          <Reveal className="mb-14 max-w-3xl">
            <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-obz-orange">WHAT WE DO</p>
            <h2 className="text-[clamp(30px,4vw,44px)] font-medium leading-[1.1] tracking-[-0.02em]">
              Four ways we put AI to work for you
            </h2>
            <p className="mt-4 text-base leading-relaxed text-obz-muted">
              Whether you're getting started with AI or scaling what you've built, we design, build and ship the
              systems behind it.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {SERVICES.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.08} className="flex">
                <ServiceCard index={i + 1} total={SERVICES.length} {...s} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
