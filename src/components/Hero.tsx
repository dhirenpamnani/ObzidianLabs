import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'

import { createProgram, startRenderLoop, whenIdle } from '@/lib/render-loop'
import { LiquidButton } from '@/components/ui/liquid-glass-button'

/*
 * Section 1: animated shader hero, adapted from
 * https://21st.dev/@ravikatiyar162/components/animated-shader-hero
 * Shader by Matthias Hurrle (@atzedent), recolored to Obzidian orange on ink.
 *
 * Runtime handling follows the DhirenPamnani hero: WebGL2 only on real GPUs,
 * capped at 30fps, paused off-screen, one static frame for reduced motion.
 */

const VERTEX_SRC = `#version 300 es
precision highp float;
in vec4 position;
void main(){gl_Position=position;}`

const FRAGMENT_SRC = `#version 300 es
precision highp float;
out vec4 O;
uniform vec2 resolution;
uniform float time;
#define FC gl_FragCoord.xy
#define T time
#define R resolution
#define MN min(R.x,R.y)
float rnd(vec2 p){p=fract(p*vec2(12.9898,78.233));p+=dot(p,p+34.56);return fract(p.x*p.y);}
float noise(in vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  float a=rnd(i),b=rnd(i+vec2(1,0)),c=rnd(i+vec2(0,1)),d=rnd(i+1.);
  return mix(mix(a,b,u.x),mix(c,d,u.x),u.y);}
float fbm(vec2 p){float t=.0,a=1.;mat2 m=mat2(1.,-.5,.2,1.2);
  for(int i=0;i<5;i++){t+=a*noise(p);p*=2.*m;a*=.5;}return t;}
float clouds(vec2 p){float d=1.,t=.0;
  for(float i=.0;i<3.;i++){float a=d*fbm(i*10.+p.x*.2+.2*(1.+i)*p.y+d+i*i+p);
  t=mix(t,d,a);d=a;p*=2./(i+1.);}return t;}
void main(void){
  vec2 uv=(FC-.5*R)/MN,st=uv*vec2(2,1);
  vec3 col=vec3(0);
  // Brand: #D97757 orange, warming to a pale peach in the bright cores.
  vec3 orange=vec3(.851,.467,.341);
  vec3 peach=vec3(1.,.82,.72);
  float bg=clouds(vec2(st.x+T*.4,-st.y));
  uv*=1.-.3*(sin(T*.2)*.5+.5);
  for(float i=1.;i<12.;i++){
    uv+=.1*cos(i*vec2(.1+.01*i,.8)+i*i+T*.45+.1*uv.x);
    vec2 p=uv;
    float d=length(p);
    vec3 tint=mix(orange,peach,.5+.5*sin(i*1.7));
    col+=.0021/d*(cos(sin(i)*vec3(1,2,3)).x+1.3)*tint;
    float b=noise(i+p+bg*1.731);
    col+=.0026*b/length(max(p,vec2(b*p.x*.02,p.y)))*orange;
    col=mix(col,vec3(bg*.26,bg*.13,bg*.085),d);
  }
  col+=vec3(.078,.078,.075); // ink #141413, so the edges melt into the page
  O=vec4(col,1);
}`

function useShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    // Compile the shader after first paint, so the headline isn't held up by it
    // (the canvas fades in anyway).
    let teardown: (() => void) | undefined
    const cancel = whenIdle(() => {
      teardown = mountShader(canvas, () => setReady(true))
    })
    return () => {
      cancel()
      teardown?.()
    }
  }, [])

  return { canvasRef, ready }
}

function mountShader(canvas: HTMLCanvasElement, onReady: () => void) {
  // A software-only WebGL2 would pin the CPU; keep the flat background instead.
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, failIfMajorPerformanceCaveat: true })
  if (!gl) return
  const program = createProgram(gl, VERTEX_SRC, FRAGMENT_SRC)
  if (!program) return

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 1, -1, -1, 1, 1, 1, -1]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  gl.useProgram(program)

  const uResolution = gl.getUniformLocation(program, 'resolution')
  const uTime = gl.getUniformLocation(program, 'time')

  let lastSeconds = 0
  const draw = (seconds: number) => {
    lastSeconds = seconds
    gl.uniform2f(uResolution, canvas.width, canvas.height)
    gl.uniform1f(uTime, seconds)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  const resize = () => {
    // The shader is fill-rate heavy; ~1x density reads just as clean.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr))
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (canvas.width === w && canvas.height === h) return
    canvas.width = w
    canvas.height = h
    gl.viewport(0, 0, w, h)
    draw(lastSeconds)
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  // Start a few seconds in, so the first frame already has motion in it.
  const stopLoop = startRenderLoop({ target: canvas, fps: 30, draw: (s) => draw(s + 4) })
  onReady()

  return () => {
    stopLoop()
    ro.disconnect()
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
  }
}

const SERVICES_LINE = ['AI Integrations', 'Automated Workflows', 'Custom Software', '3D Web Experiences']

export default function Hero() {
  const { canvasRef, ready } = useShaderBackground()

  return (
    <section id="top" className="relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-obz-ink">
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`absolute inset-0 h-full w-full touch-none transition-opacity duration-[1200ms] ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
      {/* Fallback / ambient glow, also keeps the copy legible over the shader */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[820px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,119,87,0.16),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_50%,rgba(20,20,19,0.55),rgba(20,20,19,0.2)_60%,transparent_85%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-obz-ink" />

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-6 pb-16 pt-28 text-center">
        {/* Badge */}
        <div className="mb-8 animate-fade-in-down">
          <div className="flex items-center gap-2.5 rounded-full border border-obz-orange/35 bg-obz-orange/10 px-5 py-2 text-xs font-medium tracking-[0.18em] text-obz-orange backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-obz-orange shadow-[0_0_10px_2px_rgba(217,119,87,0.7)]" />
            AI ENGINEERING STUDIO
          </div>
        </div>

        {/* Headline */}
        <h1 className="animate-fade-in-up pb-1 text-[clamp(48px,8.5vw,112px)] font-medium leading-[0.98] tracking-[-0.025em] anim-delay-200">
          <span className="text-gradient-light">Obzidian Labs</span>
        </h1>
        <p className="mt-3 animate-fade-in-up text-balance pb-1 text-[clamp(26px,4vw,48px)] font-medium leading-[1.1] tracking-[-0.02em] anim-delay-400">
          <span className="text-gradient-orange">Forging AI into everyday work.</span>
        </p>

        {/* Subtitle */}
        <p className="mx-auto mt-6 max-w-2xl animate-fade-in-up text-pretty text-[16px] leading-relaxed text-obz-tagline anim-delay-600 sm:text-lg">
          AI engineering studio: Claude integrations, workflow automation, custom software and interactive 3D
          websites.
        </p>

        <ul className="mt-7 flex animate-fade-in-up flex-wrap justify-center gap-2.5 anim-delay-600">
          {SERVICES_LINE.map((s) => (
            <li key={s} className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-white/70">
              {s}
            </li>
          ))}
        </ul>

        {/* CTAs */}
        <div className="mt-10 flex animate-fade-in-up flex-col items-center gap-4 anim-delay-800 sm:flex-row sm:gap-5">
          <LiquidButton href="#contact" size="lg" variant="accent" arrow>
            Book a free AI consult
          </LiquidButton>
          <LiquidButton href="#services" size="lg">
            See what we build
          </LiquidButton>
        </div>
      </div>

      <a
        href="#services"
        aria-label="Scroll to services"
        className="absolute bottom-7 left-1/2 z-10 -translate-x-1/2 text-white/40 hover:text-white/70"
      >
        <ArrowDown className="size-5 animate-cue" strokeWidth={1.6} />
      </a>
    </section>
  )
}
