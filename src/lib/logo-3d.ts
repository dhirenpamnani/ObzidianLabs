import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

import { startRenderLoop } from '@/lib/render-loop'

/*
 * The Obzidian Labs chip logo as real 3D geometry, built from the same paths as
 * Logo/Exports/08-3D (viewBox 7..93): a rounded chip body with the Z cut right
 * through it, and twelve pins set back behind its face. Units are viewBox units.
 */

// Body: chip from 23..77 with r=7 corners; front face at z=+5.5, back at -5.5.
const BODY = { min: 23, max: 77, r: 7, zFront: 5.5, zBack: -5.5 }
// Pins: 6x13 tabs, recessed so the chip face stands proud of them.
const PINS = { zFront: -1.2, zBack: -5.5, offsets: [29, 44, 59], width: 6, length: 13 }
const Z_HOLE: Array<[number, number]> = [
  [35, 35], [65, 35], [65, 42], [46, 58], [65, 58], [65, 65], [35, 65], [35, 58], [54, 42], [35, 42],
]

// Colours from the export's gradients and its darkest extrusion layers.
const FACE_STOPS: Array<[number, string]> = [[0, '#EA9478'], [0.45, '#D97757'], [1, '#C4633F']]
const PIN_STOPS: Array<[number, string]> = [[0, '#EC9B7F'], [1, '#C9694B']]
const SIDE_COLOR = '#93462D'

const AUTO_ROTATE_DEG_PER_SEC = 18
const RESUME_AFTER_MS = 1200

/** SVG space (y down, centred on 50) to three space (y up, centred on 0). */
const p = (x: number, y: number) => new THREE.Vector2(x - 50, 50 - y)

function bodyShape() {
  const { min, max, r } = BODY
  const s = new THREE.Shape()
  s.moveTo(...p(min + r, min).toArray())
  s.lineTo(...p(max - r, min).toArray())
  s.quadraticCurveTo(...p(max, min).toArray(), ...p(max, min + r).toArray())
  s.lineTo(...p(max, max - r).toArray())
  s.quadraticCurveTo(...p(max, max).toArray(), ...p(max - r, max).toArray())
  s.lineTo(...p(min + r, max).toArray())
  s.quadraticCurveTo(...p(min, max).toArray(), ...p(min, max - r).toArray())
  s.lineTo(...p(min, min + r).toArray())
  s.quadraticCurveTo(...p(min, min).toArray(), ...p(min + r, min).toArray())
  s.holes.push(new THREE.Path(Z_HOLE.map(([x, y]) => p(x, y))))
  return s
}

function pinShapes() {
  const { offsets, width: w, length: l } = PINS
  const rect = (x: number, y: number, rw: number, rh: number) =>
    new THREE.Shape([p(x, y), p(x + rw, y), p(x + rw, y + rh), p(x, y + rh)])
  return offsets.flatMap((o) => [
    rect(o, 7, w, l), // top
    rect(o, 80, w, l), // bottom
    rect(7, o, l, w), // left
    rect(80, o, l, w), // right
  ])
}

function extrude(shapes: THREE.Shape | THREE.Shape[], zFront: number, zBack: number) {
  const bevel = 0.45
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: zFront - zBack - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.6,
    bevelSegments: 3,
    curveSegments: 10,
  })
  geometry.translate(0, 0, zBack + bevel)

  // Map the faces' UVs across the shape's own bounds so the gradient spans it once.
  geometry.computeBoundingBox()
  const box = geometry.boundingBox!
  const pos = geometry.attributes.position
  const uv = geometry.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(
      i,
      (pos.getX(i) - box.min.x) / (box.max.x - box.min.x),
      (pos.getY(i) - box.min.y) / (box.max.y - box.min.y),
    )
  }
  uv.needsUpdate = true
  return geometry
}

/** Diagonal gradient, top-left (light) to bottom-right (deep), like the SVG fills. */
function gradientTexture(stops: Array<[number, string]>) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createLinearGradient(size * 0.1, 0, size * 0.9, size)
  stops.forEach(([at, color]) => g.addColorStop(at, color))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/**
 * Renders the logo into `container`, auto-rotating slowly and draggable.
 * Calls `onReady` after the first frame. Returns a cleanup function.
 */
export function mountLogo3D(container: HTMLElement, onReady?: () => void) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1
  const canvas = renderer.domElement
  canvas.style.display = 'block'
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  canvas.setAttribute('aria-hidden', 'true')
  container.appendChild(canvas)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTexture
  scene.environmentIntensity = 0.4

  const camera = new THREE.PerspectiveCamera(32, 1, 1, 1000)
  // A key light that travels with the camera keeps whichever face is in view lit.
  const key = new THREE.DirectionalLight(0xffffff, 1.25)
  key.position.set(-60, 90, 120)
  camera.add(key)
  scene.add(camera)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xf1e4dc, 0.55))

  const faceMap = gradientTexture(FACE_STOPS)
  const pinMap = gradientTexture(PIN_STOPS)
  const sideMat = new THREE.MeshStandardMaterial({ color: SIDE_COLOR, roughness: 0.5, metalness: 0.15 })
  const faceMat = new THREE.MeshStandardMaterial({ map: faceMap, roughness: 0.42, metalness: 0.12 })
  const pinMat = new THREE.MeshStandardMaterial({ map: pinMap, roughness: 0.45, metalness: 0.12 })

  const bodyGeo = extrude(bodyShape(), BODY.zFront, BODY.zBack)
  const pinGeo = extrude(pinShapes(), PINS.zFront, PINS.zBack)
  // ExtrudeGeometry groups: 0 = front/back caps, 1 = sides and bevels.
  const logo = new THREE.Group()
  logo.add(new THREE.Mesh(bodyGeo, [faceMat, sideMat]))
  logo.add(new THREE.Mesh(pinGeo, [pinMat, sideMat]))
  scene.add(logo)

  // Same opening angle as the reference viewer: a touch above and to the side.
  const distance = 205
  const theta = THREE.MathUtils.degToRad(12)
  const phi = THREE.MathUtils.degToRad(82)
  camera.position.setFromSphericalCoords(distance, phi, theta)
  camera.lookAt(0, 0, 0)

  const controls = new OrbitControls(camera, canvas)
  controls.enableZoom = false
  controls.enablePan = false
  controls.enableDamping = !reduceMotion
  controls.dampingFactor = 0.08
  controls.rotateSpeed = 0.7
  controls.autoRotate = !reduceMotion
  // OrbitControls: speed 1 = one turn per 60s.
  controls.autoRotateSpeed = AUTO_ROTATE_DEG_PER_SEC / 6
  // Let vertical swipes keep scrolling the page on touch screens.
  canvas.style.touchAction = 'pan-y'
  canvas.style.cursor = 'grab'

  let resumeTimer: number | undefined
  const onStart = () => {
    window.clearTimeout(resumeTimer)
    controls.autoRotate = false
    canvas.style.cursor = 'grabbing'
  }
  const onEnd = () => {
    canvas.style.cursor = 'grab'
    if (reduceMotion) return
    resumeTimer = window.setTimeout(() => (controls.autoRotate = true), RESUME_AFTER_MS)
  }
  controls.addEventListener('start', onStart)
  controls.addEventListener('end', onEnd)

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()
  const ro = new ResizeObserver(() => {
    resize()
    renderer.render(scene, camera)
  })
  ro.observe(container)

  let last = 0
  const draw = (seconds: number) => {
    const delta = last ? Math.min(seconds - last, 0.1) : 1 / 60
    last = seconds
    logo.position.y = reduceMotion ? 0 : Math.sin(seconds * 1.15) * 1.6
    controls.update(delta)
    renderer.render(scene, camera)
  }

  let stopLoop: () => void
  const renderOnChange = () => renderer.render(scene, camera)
  if (reduceMotion) {
    // No loop at all: paint once, then only when the visitor drags it.
    controls.update()
    renderer.render(scene, camera)
    controls.addEventListener('change', renderOnChange)
    stopLoop = () => {}
  } else {
    stopLoop = startRenderLoop({
      target: canvas,
      draw: (s) => {
        // The loop pauses offscreen; don't let a long gap turn into one big step.
        if (s - last > 0.1) last = s - 1 / 60
        draw(s)
      },
    })
  }
  onReady?.()

  return () => {
    stopLoop()
    window.clearTimeout(resumeTimer)
    ro.disconnect()
    controls.removeEventListener('start', onStart)
    controls.removeEventListener('end', onEnd)
    controls.removeEventListener('change', renderOnChange)
    controls.dispose()
    bodyGeo.dispose()
    pinGeo.dispose()
    ;[faceMat, pinMat, sideMat].forEach((m) => m.dispose())
    ;[faceMap, pinMap, envTexture].forEach((t) => t.dispose())
    pmrem.dispose()
    renderer.dispose()
    canvas.remove()
  }
}
