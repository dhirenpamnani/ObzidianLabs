import { motion, type HTMLMotionProps } from 'framer-motion'

/** Fade-and-rise on first scroll into view (the reference site's .reveal). */
export default function Reveal({ delay = 0, ...props }: HTMLMotionProps<'div'> & { delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.7, ease: 'easeOut', delay }}
      {...props}
    />
  )
}
