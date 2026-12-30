import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

/**
 * Interactive 3D chip logo. three.js is a sizeable chunk, so it is only fetched
 * once the stage is close to the viewport; until then the stage sits empty and
 * the model fades in when its first frame is drawn.
 */
export default function Logo3D({ className }: { className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let cleanup: (() => void) | undefined
    let cancelled = false

    const load = () => {
      import('@/lib/logo-3d')
        .then(({ mountLogo3D }) => {
          if (cancelled) return
          cleanup = mountLogo3D(stage, () => setLive(true))
        })
        // No WebGL, or the chunk failed: the stage just stays empty.
        .catch(() => {})
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        load()
      },
      { rootMargin: '500px 0px' },
    )
    io.observe(stage)

    return () => {
      cancelled = true
      io.disconnect()
      cleanup?.()
    }
  }, [])

  return (
    <div
      ref={stageRef}
      role="img"
      aria-label="Obzidian Labs logo in 3D. Drag to rotate it."
      className={cn('transition-opacity duration-700 ease-out', live ? 'opacity-100' : 'opacity-0', className)}
    />
  )
}
