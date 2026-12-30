import { useEffect, useRef } from 'react'

import { createProgram, startRenderLoop, whenNearViewport } from '@/lib/render-loop'
import { cn } from '@/lib/utils'

/*
 * Animated swirl gradient, adapted from 21st.dev "animated-gradient" (Prism
 * preset). Ported to WebGL1 and the shared render loop, so it pauses off screen
 * and honours prefers-reduced-motion.
 */

type Shape = 'checks' | 'stripes' | 'edge'

export type GradientParams = {
  color1: string
  color2: string
  color3: string
  rotation: number
  proportion: number
  scale: number
  speed: number
  distortion: number
  swirl: number
  swirlIterations: number
  softness: number
  offset: number
  shape: Shape
  shapeSize: number
}

/**
 * Prism preset in the hero palette: ink ground (#141413), brand orange bands
 * (#D97757) and pale peach (#FFD1B8) in the bright cores, the same colours as
 * the section 1 cloud.
 */
export const PRISM_ORANGE: GradientParams = {
  color1: '#141413',
  color2: '#D97757',
  color3: '#FFD1B8',
  rotation: -50,
  proportion: 1,
  scale: 0.01,
  speed: 30,
  distortion: 0,
  swirl: 50,
  swirlIterations: 16,
  softness: 47,
  offset: -299,
  shape: 'checks',
  shapeSize: 45,
}

const SHAPES: Record<Shape, number> = { checks: 0, stripes: 1, edge: 2 }

const VERTEX_SRC = `
  attribute vec2 a_position;
  void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`

const FRAGMENT_SRC = `
  precision highp float;

  uniform float u_time;
  uniform float u_pixelRatio;
  uniform vec2 u_resolution;
  uniform float u_scale;
  uniform float u_rotation;
  uniform vec3 u_color1;
  uniform vec3 u_color2;
  uniform vec3 u_color3;
  uniform float u_proportion;
  uniform float u_softness;
  uniform float u_shape;
  uniform float u_shapeScale;
  uniform float u_distortion;
  uniform float u_swirl;
  uniform float u_swirlIterations;

  #define TWO_PI 6.28318530718
  #define PI 3.14159265358979323846

  vec2 rotate(vec2 uv, float th) {
    return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
  }

  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  float noise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  vec3 blend_colors(float mixer, float edgesWidth, float edge_blur) {
    float r1 = smoothstep(.0 + .35 * edgesWidth, .7 - .35 * edgesWidth + .5 * edge_blur, mixer);
    float r2 = smoothstep(.3 + .35 * edgesWidth, 1. - .35 * edgesWidth + edge_blur, mixer);
    return mix(mix(u_color1, u_color2, r1), u_color3, r2);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float t = .5 * u_time;
    float noise_scale = .0005 + .006 * u_scale;

    uv -= .5;
    uv *= (noise_scale * u_resolution);
    uv = rotate(uv, u_rotation * .5 * PI);
    uv /= u_pixelRatio;
    uv += .5;

    float n1 = noise(uv + t);
    float n2 = noise(uv * 2. - t);
    float angle = n1 * TWO_PI;
    uv.x += 4. * u_distortion * n2 * cos(angle);
    uv.y += 4. * u_distortion * n2 * sin(angle);

    float swirl = clamp(u_swirl, 0., 2.);
    float iterations = ceil(clamp(u_swirlIterations, 0., 30.));
    for (int k = 1; k <= 30; k++) {
      float i = float(k);
      if (i > iterations) break;
      uv.x += swirl / i * cos(t + i * 1.5 * uv.y);
      uv.y += swirl / i * cos(t + i * 1. * uv.x);
    }

    float proportion = clamp(u_proportion, 0., 1.);
    float bias = .48 * sign(proportion - .5) * pow(abs(proportion - .5), .5);
    float mixer = 0.;
    if (u_shape < .5) {
      vec2 suv = uv * (.5 + 3.5 * u_shapeScale);
      mixer = .5 + .5 * sin(suv.x) * cos(suv.y) + bias;
    } else if (u_shape < 1.5) {
      vec2 suv = uv * (.25 + 3. * u_shapeScale);
      float f = fract(suv.y);
      mixer = smoothstep(.0, .55, f) * smoothstep(1., .45, f) + bias;
    } else {
      float sh = 1. - uv.y;
      sh -= .5;
      sh /= (noise_scale * u_resolution.y);
      sh += .5;
      float s = .2 * (1. - u_shapeScale);
      mixer = smoothstep(.45 - s, .55 + s, sh + .3 * (proportion - .5));
    }

    vec3 color = blend_colors(mixer, 1. - clamp(u_softness, 0., 1.), .01 + .01 * u_scale);
    gl_FragColor = vec4(color, 1.0);
  }
`

function hexToRgb(hex: string): [number, number, number] {
  const c = hex.replace('#', '')
  const full = c.length === 3 ? c.split('').map((ch) => ch + ch).join('') : c.slice(0, 6)
  const n = parseInt(full, 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

type Props = {
  params?: GradientParams
  className?: string
}

export default function AnimatedGradient({ params = PRISM_ORANGE, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    // This sits below the fold: skip the WebGL setup on page load and do it
    // once the section is close to the viewport.
    let teardown: (() => void) | undefined
    const cancel = whenNearViewport(canvas, () => {
      teardown = mountGradient(canvas, params)
    })
    return () => {
      cancel()
      teardown?.()
    }
  }, [params])

  return <canvas ref={canvasRef} aria-hidden className={cn('block h-full w-full', className)} />
}

function mountGradient(canvas: HTMLCanvasElement, params: GradientParams) {
  const gl = canvas.getContext('webgl', { antialias: false })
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

  const u = (name: string) => gl.getUniformLocation(program, name)
  const uTime = u('u_time')
  const uResolution = u('u_resolution')
  const uPixelRatio = u('u_pixelRatio')

  // Static uniforms: set once.
  gl.uniform1f(u('u_scale'), params.scale)
  gl.uniform1f(u('u_rotation'), (params.rotation * Math.PI) / 180)
  gl.uniform3fv(u('u_color1'), hexToRgb(params.color1))
  gl.uniform3fv(u('u_color2'), hexToRgb(params.color2))
  gl.uniform3fv(u('u_color3'), hexToRgb(params.color3))
  gl.uniform1f(u('u_proportion'), params.proportion / 100)
  gl.uniform1f(u('u_softness'), params.softness / 100)
  gl.uniform1f(u('u_shape'), SHAPES[params.shape])
  gl.uniform1f(u('u_shapeScale'), params.shapeSize / 100)
  gl.uniform1f(u('u_distortion'), params.distortion / 50)
  gl.uniform1f(u('u_swirl'), params.swirl / 100)
  gl.uniform1f(u('u_swirlIterations'), params.swirl === 0 ? 0 : params.swirlIterations)

  const resize = () => {
    // The pattern is pixel-ratio independent, so cap the ratio for speed.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uResolution, canvas.width, canvas.height)
    gl.uniform1f(uPixelRatio, dpr)
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  const speed = (params.speed / 100) * 5
  const draw = (seconds: number) => {
    gl.uniform1f(uTime, seconds * speed + params.offset * 0.01)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  const stopLoop = startRenderLoop({ target: canvas, draw })

  return () => {
    stopLoop()
    ro.disconnect()
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
  }
}
