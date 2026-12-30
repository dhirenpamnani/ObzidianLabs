import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'

import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import Services from '@/components/Services'
import WhyUs from '@/components/WhyUs'
import Contact from '@/components/Contact'
import { GlassFilter } from '@/components/ui/liquid-glass-button'

export default function App() {
  return (
    // LazyMotion + `m` ships only the animation features the site uses
    // (animate, whileInView) instead of framer-motion's full bundle.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <GlassFilter />
        <Navbar />
        <main>
          <Hero />
          <Services />
          <WhyUs />
        </main>
        <Contact />
      </MotionConfig>
    </LazyMotion>
  )
}
