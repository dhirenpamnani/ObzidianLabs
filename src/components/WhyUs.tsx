import { useEffect, useRef } from 'react'

import { createProgram, startRenderLoop } from '@/lib/render-loop'
import Reveal from '@/components/Reveal'
import { LiquidButton } from '@/components/ui/liquid-glass-button'

/*
 * Section 3: the neural vortex from the original Obzidian Labs site, drawn in
 * a peach → brand orange → burnt orange → crimson ramp so the sparks read on a light background. It follows the pointer and shifts tone with
 * scroll position; it only renders while on screen.
 */

const VERTEX_SRC = `
  precision mediump float;
  attribute vec2 a_position;
  varying vec2 vUv;
  void main() {
    vUv = .5 * (a_position + 1.);
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`

const FRAGMENT_SRC = `
  precision mediump float;
  varying vec2 vUv;
  uniform float u_time;
  uniform float u_ratio;
  uniform vec2 u_pointer_position;
  uniform float u_scroll_progress;

  vec2 rotate(vec2 uv, float th) {
    return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
  }

  float neuro_shape(vec2 uv, float t, float p) {
    vec2 sine_acc = vec2(0.);
    vec2 res = vec2(0.);
    float scale = 8.;
    for (int j = 0; j < 15; j++) {
      uv = rotate(uv, 1.);
      sine_acc = rotate(sine_acc, 1.);
      vec2 layer = uv * scale + float(j) + sine_acc - t;
      sine_acc += sin(layer) + 2.4 * p;
      res += (.5 + .5 * cos(layer)) / scale;
      scale *= 1.2;
    }
    return res.x + res.y;
  }

  void main() {
    vec2 uv = .5 * vUv;
    uv.x *= u_ratio;
    vec2 pointer = vUv - u_pointer_position;
    pointer.x *= u_ratio;
    float p = clamp(length(pointer), 0., 1.);
    p = .5 * pow(1. - p, 2.);
    float t = .001 * u_time;
    float noise = neuro_shape(uv, t, p);
    noise = 1.2 * pow(noise, 3.);
    noise += pow(noise, 10.);
    noise = max(.0, noise - .5);
    // Softer falloff than the original so filaments reach the edges
    // instead of pooling behind the content card.
    noise *= (1. - .75 * length(vUv - .5));

    // "Ink on paper" ramp for a light background: glow colours vanish on
    // sand, so intensity maps to *darker* tones. Faint haze is peach, the
    // body is brand orange #D97757, filaments deepen to burnt orange and the
    // hottest sparks to crimson-coral that drifts toward raspberry on scroll.
    vec3 peach  = vec3(0.976, 0.800, 0.670);
    vec3 orange = vec3(0.851, 0.467, 0.341);
    vec3 ember  = vec3(0.800, 0.345, 0.200); // #CC5833 burnt orange
    // Hottest sparks: rich crimson-coral drifting to raspberry with scroll.
    // Saturated mid-dark tones (never near-black) so they pop on sand.
    vec3 spark  = mix(vec3(0.745, 0.227, 0.204), vec3(0.690, 0.220, 0.380),
                      .5 + .5 * sin(2.0 * u_scroll_progress + 1.2));

    float n = noise * (1.6 + .25 * sin(2.0 * u_scroll_progress + 1.5));
    vec3 col = mix(peach, orange, smoothstep(.04, .30, n));
    col = mix(col, ember, smoothstep(.30, .70, n));
    col = mix(col, spark, smoothstep(.70, 1.40, n));

    // Pointer proximity warms the strands slightly so the hover reads.
    col = mix(col, vec3(0.910, 0.420, 0.200), clamp(p * 1.2, 0., .35) * smoothstep(.1, .6, n));

    float a = smoothstep(.0, .45, n) * .88;
    gl_FragColor = vec4(col * a, a);
  }
`

function useVortex() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl')
    if (!gl) return
    const program = createProgram(gl, VERTEX_SRC, FRAGMENT_SRC)
    if (!program) return
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(program, 'u_time')
    const uRatio = gl.getUniformLocation(program, 'u_ratio')
    const uPointer = gl.getUniformLocation(program, 'u_pointer_position')
    const uScroll = gl.getUniformLocation(program, 'u_scroll_progress')

    const pointer = { x: 0, y: 0, tX: 0, tY: 0 }
    let width = canvas.clientWidth
    let height = canvas.clientHeight

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(uRatio, canvas.width / canvas.height)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // Start the pointer at the centre so the first frame is balanced.
    pointer.x = pointer.tX = width / 2
    pointer.y = pointer.tY = height / 2

    const draw = (seconds: number) => {
      pointer.x += (pointer.tX - pointer.x) * 0.2
      pointer.y += (pointer.tY - pointer.y) * 0.2
      const vh = window.innerHeight
      const rectTop = canvas.getBoundingClientRect().top
      const progress = Math.min(1, Math.max(0, (vh - rectTop) / (vh + height)))
      gl.uniform1f(uTime, seconds * 1000)
      gl.uniform2f(uPointer, pointer.x / width, 1 - pointer.y / height)
      gl.uniform1f(uScroll, progress * 2)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    const section = canvas.parentElement!
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.tX = e.clientX - rect.left
      pointer.tY = e.clientY - rect.top
    }
    section.addEventListener('pointermove', onPointerMove)

    const stopLoop = startRenderLoop({ target: canvas, draw })

    return () => {
      stopLoop()
      ro.disconnect()
      section.removeEventListener('pointermove', onPointerMove)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [])

  return canvasRef
}

const STATS = [
  { value: 'Free', label: 'AI consultation to start' },
  { value: 'Days, not months', label: 'to your first automation' },
  { value: '1 partner', label: 'for AI, software and web' },
]

export default function WhyUs() {
  const canvasRef = useVortex()

  return (
    <section id="why-us" className="relative min-h-svh w-full overflow-hidden bg-obz-sand">
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_55%,rgba(244,242,237,0.45)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-obz-sand to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-obz-white" />

      <div className="relative z-10 mx-auto flex min-h-svh max-w-4xl flex-col items-center justify-center px-5 py-28">
        <Reveal className="w-full rounded-[28px] border border-obz-border bg-white/75 px-7 py-14 text-center shadow-[0_12px_40px_-12px_rgba(20,20,19,0.18),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl sm:px-14">
          <p className="text-[11px] font-semibold tracking-[0.25em] text-obz-orange">THE OBZIDIAN EDGE</p>
          <h2 className="mt-5 text-[clamp(30px,5vw,52px)] font-medium leading-[1.08] tracking-[-0.02em] text-obz-ink">
            Your team has AI.
            <br />
            <span className="text-obz-orange">Now make it work.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-obz-muted sm:text-[17px]">
            Most businesses use AI the way they'd use a search bar: one question at a time. We take it further.
            Obzidian Labs connects AI to the systems you already run, automates the tasks that eat your week, and
            builds dashboards that turn your data into decisions. You get less busywork, faster answers and a team
            that spends its time on what matters.
          </p>

          <dl className="mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-6 border-y border-obz-border py-7 sm:grid-cols-3 sm:gap-4">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="mt-1 text-[13px] text-obz-muted">{s.label}</dt>
                <dd className="text-xl font-medium text-obz-ink">{s.value}</dd>
              </div>
            ))}
          </dl>

          <LiquidButton href="#contact" size="lg" variant="accent" arrow className="mt-10">
            Get your free AI consult
          </LiquidButton>
        </Reveal>
      </div>
    </section>
  )
}
