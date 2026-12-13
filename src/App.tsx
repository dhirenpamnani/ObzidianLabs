import { MotionConfig } from 'framer-motion'

import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import Services from '@/components/Services'
import WhyUs from '@/components/WhyUs'
import Contact from '@/components/Contact'
import { GlassFilter } from '@/components/ui/liquid-glass-button'

export default function App() {
  return (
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
  )
}
