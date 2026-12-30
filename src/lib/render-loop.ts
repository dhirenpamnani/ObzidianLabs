type LoopOptions = {
  /** Element whose visibility gates the loop (usually the canvas). */
  target: Element
  /** Called with time in seconds. */
  draw: (seconds: number) => void
  /** Cap the frame rate. Defaults to 60. */
  fps?: number
}

/**
 * Runs `draw` on requestAnimationFrame only while `target` is on screen and the
 * tab is visible. With prefers-reduced-motion it draws one static frame and stops.
 * Returns a cleanup function.
 */
export function startRenderLoop({ target, draw, fps = 60 }: LoopOptions) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  draw(0)
  if (reduceMotion) return () => {}

  // A few ms of slack so vsync jitter doesn't drop every other frame.
  const minFrameMs = 1000 / fps - 4
  let frame: number | null = null
  let lastDraw = -Infinity
  let onScreen = true

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop)
    if (now - lastDraw < minFrameMs) return
    lastDraw = now
    draw(now * 1e-3)
  }
  const start = () => {
    if (frame === null && onScreen && !document.hidden) frame = requestAnimationFrame(loop)
  }
  const stop = () => {
    if (frame !== null) cancelAnimationFrame(frame)
    frame = null
  }

  const io = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) start()
      else stop()
    },
    { threshold: 0 },
  )
  io.observe(target)

  const onVisibility = () => (document.hidden ? stop() : start())
  document.addEventListener('visibilitychange', onVisibility)

  start()
  return () => {
    stop()
    io.disconnect()
    document.removeEventListener('visibilitychange', onVisibility)
  }
}

export function compileShader(gl: WebGLRenderingContext | WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Shader compile error:', gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export function createProgram(gl: WebGLRenderingContext | WebGL2RenderingContext, vertexSrc: string, fragmentSrc: string) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSrc)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSrc)
  if (!vs || !fs) return null
  const program = gl.createProgram()
  if (!program) return null
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  // The program keeps the shaders alive; flag them for deletion now.
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Program link error:', gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  return program
}

/**
 * Runs `cb` once the browser is idle after first paint (or after `timeout` ms at
 * the latest), so heavy setup like shader compiles stays off the critical path.
 * Returns a cancel function.
 */
export function whenIdle(cb: () => void, timeout = 600) {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(cb, { timeout })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(cb, 1)
  return () => window.clearTimeout(id)
}

/**
 * Runs `cb` once `target` comes within `rootMargin` of the viewport.
 * Returns a cancel function.
 */
export function whenNearViewport(target: Element, cb: () => void, rootMargin = '600px 0px') {
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      cb()
    },
    { rootMargin },
  )
  io.observe(target)
  return () => io.disconnect()
}
