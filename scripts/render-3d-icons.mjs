import http from 'node:http'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')
const THREE_DIR = path.join(ROOT_DIR, 'node_modules', 'three')
const OUT_DIR = path.join(ROOT_DIR, 'public', 'assets', 'icons-3d')

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
}

function findChromiumExecutable() {
  const candidates = []

  if (process.env.CHROME_PATH) {
    candidates.push(process.env.CHROME_PATH)
  }

  candidates.push(
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  )

  const localAppData = process.env.LOCALAPPDATA || ''
  const userHome = process.env.HOME || process.env.USERPROFILE || ''
  const playwrightRoots = [
    path.join(localAppData, 'ms-playwright'),
    path.join(userHome, '.cache', 'ms-playwright'),
  ]

  for (const pwRoot of playwrightRoots) {
    if (!pwRoot || !fs.existsSync(pwRoot)) continue
    try {
      const entries = fs
        .readdirSync(pwRoot)
        .filter((name) => name.startsWith('chromium-'))
        .sort()
        .reverse()
      for (const entry of entries) {
        candidates.push(
          path.join(pwRoot, entry, 'chrome-win64', 'chrome.exe'),
          path.join(pwRoot, entry, 'chrome-win', 'chrome.exe'),
          path.join(pwRoot, entry, 'chrome-linux', 'chrome'),
          path.join(pwRoot, entry, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium')
        )
      }
    } catch {
      // Ignore unreadable directories
    }
  }

  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate
    }
  }

  throw new Error(
    'No Chromium/Chrome/Edge executable found. Set CHROME_PATH to your browser binary.'
  )
}

function buildStudioHtml() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>MR-FIX PBR 3D Icon Studio</title>
  <script type="importmap">
    {
      "imports": {
        "three": "/three/build/three.module.js",
        "three/addons/": "/three/examples/jsm/"
      }
    }
  </script>
  <style>
    html, body { margin: 0; padding: 0; background: transparent; overflow: hidden; }
    canvas { display: block; }
  </style>
</head>
<body>
<script type="module">
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const RENDER_SIZE = 512
const OUTPUT_SIZE = 256

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
})
renderer.setSize(RENDER_SIZE, RENDER_SIZE, false)
renderer.setPixelRatio(1)
renderer.setClearColor(0x000000, 0)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
// Khronos PBR Neutral keeps vivid brand cobalt #1647FF true without ACES lavender shift
renderer.toneMapping = THREE.NeutralToneMapping
renderer.toneMappingExposure = 0.98
renderer.outputColorSpace = THREE.SRGBColorSpace
document.body.appendChild(renderer.domElement)

const outCanvas = document.createElement('canvas')
outCanvas.width = OUTPUT_SIZE
outCanvas.height = OUTPUT_SIZE
const outCtx = outCanvas.getContext('2d')
outCtx.imageSmoothingEnabled = true
outCtx.imageSmoothingQuality = 'high'

const pmrem = new THREE.PMREMGenerator(renderer)
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

function createRadialTexture(stops) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 124)
  for (const [offset, color] of stops) g.addColorStop(offset, color)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// Soft royal-blue translucent bounce caustic on white ceramic face
const blueGlowTex = createRadialTexture([
  [0.0, 'rgba(22, 71, 255, 0.36)'],
  [0.4, 'rgba(22, 71, 255, 0.18)'],
  [0.72, 'rgba(22, 71, 255, 0.045)'],
  [1.0, 'rgba(22, 71, 255, 0.0)'],
])

// Subtle cool floating floor ambient shadow
const floorShadowTex = createRadialTexture([
  [0.0, 'rgba(18, 38, 110, 0.24)'],
  [0.46, 'rgba(20, 48, 136, 0.11)'],
  [0.8, 'rgba(22, 71, 255, 0.025)'],
  [1.0, 'rgba(22, 71, 255, 0.0)'],
])

// Studio ceramic + rich cobalt royal-blue PBR material suite
const ceramicMat = new THREE.MeshPhysicalMaterial({
  color: 0xf4f7ff,
  roughness: 0.3,
  metalness: 0.0,
  clearcoat: 0.36,
  clearcoatRoughness: 0.16,
  reflectivity: 0.6,
  envMapIntensity: 0.54,
})

const whiteAccentMat = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  roughness: 0.22,
  metalness: 0.0,
  clearcoat: 0.5,
  clearcoatRoughness: 0.12,
  envMapIntensity: 0.65,
})

const pearlCeramicMat = new THREE.MeshPhysicalMaterial({
  color: 0xe3ecff,
  roughness: 0.24,
  metalness: 0.02,
  clearcoat: 0.45,
  clearcoatRoughness: 0.14,
  envMapIntensity: 0.65,
})

const recessDotMat = new THREE.MeshStandardMaterial({
  color: 0x9aa8c4,
  roughness: 0.5,
  metalness: 0.04,
})

const subtleGridMat = new THREE.MeshStandardMaterial({
  color: 0xcbd7f0,
  roughness: 0.42,
  metalness: 0.02,
})

// Primary jewel-like glossy cobalt royal blue (#1647FF)
const blueGlassMat = new THREE.MeshPhysicalMaterial({
  color: 0x0b36f5,
  emissive: 0x031166,
  emissiveIntensity: 0.24,
  roughness: 0.11,
  metalness: 0.08,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
  ior: 1.52,
  reflectivity: 0.92,
  transparent: true,
  opacity: 0.95,
  envMapIntensity: 0.72,
})

// Deeper cobalt accent for fins, seals, nibs
const blueDeepMat = new THREE.MeshPhysicalMaterial({
  color: 0x0826b8,
  emissive: 0x020a44,
  emissiveIntensity: 0.22,
  roughness: 0.12,
  metalness: 0.1,
  clearcoat: 1.0,
  clearcoatRoughness: 0.05,
  envMapIntensity: 0.7,
})

// Secondary vibrant medium royal blue for multi-layer depth
const blueLightMat = new THREE.MeshPhysicalMaterial({
  color: 0x2c64ff,
  emissive: 0x071d8a,
  emissiveIntensity: 0.2,
  roughness: 0.1,
  metalness: 0.05,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
  transparent: true,
  opacity: 0.88,
  envMapIntensity: 0.75,
})

// Luminous translucent sapphire glass for lenses & background layers
const blueIceMat = new THREE.MeshPhysicalMaterial({
  color: 0x5d8fff,
  emissive: 0x1035cc,
  emissiveIntensity: 0.16,
  roughness: 0.09,
  metalness: 0.03,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
  transparent: true,
  opacity: 0.64,
  envMapIntensity: 0.75,
})

function setShadow(obj, cast = true, receive = true) {
  obj.castShadow = cast
  obj.receiveShadow = receive
  return obj
}

function extrude(shape, opts = {}) {
  const {
    depth = 0.16,
    bevelThickness = 0.044,
    bevelSize = 0.032,
    bevelSegments = 6,
    curveSegments = 28,
    mat = blueGlassMat,
    cast = true,
    receive = true,
  } = opts
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments,
  })
  geom.translate(0, 0, -depth / 2)
  return setShadow(new THREE.Mesh(geom, mat), cast, receive)
}

function makeRoundedPolygonShape(points, cornerRadius = 0.08) {
  const shape = new THREE.Shape()
  const n = points.length
  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n]
    const curr = points[i]
    const next = points[(i + 1) % n]
    const v1 = new THREE.Vector2(prev[0] - curr[0], prev[1] - curr[1])
    const v2 = new THREE.Vector2(next[0] - curr[0], next[1] - curr[1])
    const r = Math.min(cornerRadius, v1.length() * 0.42, v2.length() * 0.42)
    v1.normalize().multiplyScalar(r)
    v2.normalize().multiplyScalar(r)
    const pStart = new THREE.Vector2(curr[0] + v1.x, curr[1] + v1.y)
    const pEnd = new THREE.Vector2(curr[0] + v2.x, curr[1] + v2.y)
    if (i === 0) shape.moveTo(pStart.x, pStart.y)
    else shape.lineTo(pStart.x, pStart.y)
    shape.quadraticCurveTo(curr[0], curr[1], pEnd.x, pEnd.y)
  }
  shape.closePath()
  return shape
}

// Sculpted flat-faced beveled bar between two 2D points (matches benchmark's architectural </> look)
function makeBeveledBar(x1, y1, x2, y2, halfWidth = 0.075, depth = 0.14, mat = blueGlassMat, z = 0) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  const angle = Math.atan2(dy, dx)
  const shape = makeRoundedPolygonShape(
    [
      [-len / 2 - halfWidth * 0.65, -halfWidth],
      [len / 2 + halfWidth * 0.65, -halfWidth],
      [len / 2 + halfWidth * 0.65, halfWidth],
      [-len / 2 - halfWidth * 0.65, halfWidth],
    ],
    halfWidth * 0.85
  )
  const mesh = extrude(shape, {
    depth,
    bevelThickness: 0.036,
    bevelSize: 0.026,
    bevelSegments: 5,
    mat,
  })
  mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, z)
  mesh.rotation.z = angle
  return mesh
}

// Sculpted beveled chevron (< or >) built from two seamlessly fused architectural beveled bars
function makeExtrudedChevron(x, y, z, dir = 1, w = 0.32, h = 0.36, halfStroke = 0.074, depth = 0.15, mat = blueGlassMat) {
  const g = new THREE.Group()
  const xTip = x + dir * (w * 0.5)
  const xBack = x - dir * (w * 0.5)
  g.add(makeBeveledBar(xBack, y + h, xTip, y, halfStroke, depth, mat, z))
  g.add(makeBeveledBar(xTip, y, xBack, y - h, halfStroke, depth, mat, z))
  return g
}

function makeCapsule(x1, y1, x2, y2, radius = 0.072, mat = blueGlassMat, z = 0) {
  const group = new THREE.Group()
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  const angle = Math.atan2(dy, dx)

  if (len > 0.0001) {
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, len, 28, 1),
      mat
    )
    setShadow(cyl, true, true)
    cyl.rotation.z = angle - Math.PI / 2
    cyl.position.set((x1 + x2) / 2, (y1 + y2) / 2, z)
    group.add(cyl)
  }

  const sphereGeo = new THREE.SphereGeometry(radius, 24, 24)
  const s1 = setShadow(new THREE.Mesh(sphereGeo, mat), true, true)
  s1.position.set(x1, y1, z)
  const s2 = setShadow(new THREE.Mesh(sphereGeo, mat), true, true)
  s2.position.set(x2, y2, z)
  group.add(s1, s2)
  return group
}

function makeCeramicTile(options = {}) {
  const {
    width = 2.04,
    height = 1.94,
    depth = 0.36,
    radius = 0.22,
    withDots = false,
    glowScale = [1.55, 1.38],
    glowOffset = [-0.08, -0.06],
    glowOpacity = 0.92,
  } = options

  const group = new THREE.Group()

  const tile = setShadow(
    new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 7, radius), ceramicMat),
    true,
    true
  )
  group.add(tile)

  if (withDots) {
    const dotGeo = new THREE.SphereGeometry(0.052, 22, 22)
    for (let i = 0; i < 3; i++) {
      const dot = new THREE.Mesh(dotGeo, recessDotMat)
      dot.scale.set(1, 1, 0.32)
      dot.position.set(-width / 2 + 0.32 + i * 0.165, height / 2 - 0.25, depth / 2 - 0.004)
      group.add(dot)
    }
  }

  const glowMat = new THREE.MeshBasicMaterial({
    map: blueGlowTex,
    transparent: true,
    opacity: glowOpacity,
    depthWrite: false,
  })
  const glowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(glowScale[0], glowScale[1]),
    glowMat
  )
  glowPlane.position.set(glowOffset[0], glowOffset[1], depth / 2 + 0.004)
  group.add(glowPlane)

  return { group, frontZ: depth / 2 }
}

function addFloorShadow(sceneRoot, y = -1.2, sx = 2.5, sz = 1.12) {
  const mat = new THREE.MeshBasicMaterial({
    map: floorShadowTex,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  })
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), mat)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(-0.08, y, 0.04)
  sceneRoot.add(shadow)
}

// =========================================================================
// ALL 22 CUSTOM SCULPTED 3D ICONS
// =========================================================================
const ICONS = [
  // 1. Service: Website Development — ceramic browser slab + architectural beveled </>
  {
    name: 'service-development',
    build() {
      const { group, frontZ } = makeCeramicTile({
        withDots: true,
        glowScale: [1.75, 1.38],
        glowOffset: [-0.08, -0.1],
      })
      const z = frontZ + 0.22
      // Architectural flat-faced beveled < / > matching the studio benchmark
      group.add(makeExtrudedChevron(-0.54, -0.06, z, -1, 0.27, 0.31, 0.072, 0.15, blueGlassMat))
      group.add(makeBeveledBar(-0.13, -0.4, 0.13, 0.32, 0.076, 0.16, blueGlassMat, z + 0.06))
      group.add(makeExtrudedChevron(0.54, -0.06, z, 1, 0.27, 0.31, 0.072, 0.15, blueGlassMat))
      return group
    },
  },

  // 2. Service: Website Redesign — ceramic slab + dual curved circular refresh arrows
  {
    name: 'service-redesign',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.65, 1.65],
        glowOffset: [-0.06, -0.05],
      })
      const z = frontZ + 0.23
      const radius = 0.5
      const tube = 0.086

      const makeArcArrow = (rotZ, mat) => {
        const sub = new THREE.Group()
        const arc = setShadow(
          new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 26, 52, Math.PI * 0.72), mat)
        )
        sub.add(arc)

        const startCap = setShadow(new THREE.Mesh(new THREE.SphereGeometry(tube, 20, 20), mat))
        startCap.position.set(radius, 0, 0)
        sub.add(startCap)

        const endAngle = Math.PI * 0.72
        const arrowShape = makeRoundedPolygonShape(
          [
            [0.2, 0],
            [-0.12, 0.17],
            [-0.12, -0.17],
          ],
          0.042
        )
        const head = extrude(arrowShape, {
          depth: 0.13,
          bevelThickness: 0.038,
          bevelSize: 0.026,
          mat,
        })
        head.position.set(Math.cos(endAngle) * radius, Math.sin(endAngle) * radius, 0)
        head.rotation.z = endAngle + Math.PI / 2 - 0.1
        sub.add(head)

        sub.rotation.z = rotZ
        sub.position.z = z
        return sub
      }

      group.add(makeArcArrow(0.28, blueGlassMat))
      group.add(makeArcArrow(Math.PI + 0.28, blueLightMat))
      return group
    },
  },

  // 3. Service: Landing Pages — ceramic webpage slab + hero block + CTA pill
  {
    name: 'service-landing',
    build() {
      const { group, frontZ } = makeCeramicTile({
        withDots: true,
        glowScale: [1.75, 1.45],
        glowOffset: [-0.06, -0.08],
      })
      const z = frontZ + 0.19

      const heroBlock = setShadow(
        new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.68, 0.18, 6, 0.1), blueGlassMat)
      )
      heroBlock.position.set(0, 0.17, z + 0.04)
      group.add(heroBlock)

      const heroBadge = setShadow(
        new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.11, 0.08, 4, 0.045), whiteAccentMat)
      )
      heroBadge.position.set(-0.32, 0.29, z + 0.13)
      group.add(heroBadge)

      const subLine = setShadow(
        new THREE.Mesh(new RoundedBoxGeometry(1.22, 0.14, 0.12, 5, 0.06), blueLightMat)
      )
      subLine.position.set(-0.07, -0.32, z)
      group.add(subLine)

      const ctaPill = setShadow(
        new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.25, 0.18, 6, 0.11), blueGlassMat)
      )
      ctaPill.position.set(-0.29, -0.6, z + 0.1)
      group.add(ctaPill)

      const ctaDot = setShadow(new THREE.Mesh(new THREE.SphereGeometry(0.044, 18, 18), whiteAccentMat))
      ctaDot.position.set(-0.02, -0.6, z + 0.19)
      group.add(ctaDot)

      return group
    },
  },

  // 4. Service: Portfolio Websites — ceramic gallery slab + 2 overlapping 3D showcase cards
  {
    name: 'service-portfolio',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.7, 1.5],
        glowOffset: [-0.06, -0.06],
      })
      const z = frontZ + 0.18

      const backCard = new THREE.Group()
      backCard.add(
        setShadow(new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.78, 0.12, 6, 0.1), blueLightMat))
      )
      backCard.position.set(-0.24, 0.18, z)
      backCard.rotation.set(0.02, -0.05, 0.11)
      group.add(backCard)

      const frontCard = new THREE.Group()
      frontCard.add(
        setShadow(new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.84, 0.16, 6, 0.11), blueGlassMat))
      )
      const previewThumb = setShadow(
        new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.36, 0.07, 4, 0.055), whiteAccentMat)
      )
      previewThumb.position.set(0, 0.11, 0.08)
      frontCard.add(previewThumb)

      const metaBar = setShadow(
        new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.09, 0.06, 4, 0.04), whiteAccentMat)
      )
      metaBar.position.set(-0.14, -0.22, 0.08)
      frontCard.add(metaBar)

      frontCard.position.set(0.2, -0.14, z + 0.18)
      frontCard.rotation.set(-0.03, 0.04, -0.06)
      group.add(frontCard)

      return group
    },
  },

  // 5. Why: Direct Communication — ceramic slab + rounded royal-blue 3D speech bubble + dots
  {
    name: 'why-communication',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.65, 1.5],
        glowOffset: [-0.06, -0.06],
      })
      const z = frontZ + 0.24

      const bubble = setShadow(
        new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.88, 0.24, 7, 0.26), blueGlassMat)
      )
      bubble.position.set(0.04, 0.08, z)
      group.add(bubble)

      const tailShape = makeRoundedPolygonShape(
        [
          [-0.44, -0.2],
          [-0.08, -0.24],
          [-0.56, -0.6],
        ],
        0.075
      )
      const tail = extrude(tailShape, {
        depth: 0.16,
        bevelThickness: 0.04,
        bevelSize: 0.035,
        mat: blueGlassMat,
      })
      tail.position.set(0.04, 0.02, z - 0.01)
      group.add(tail)

      const dotGeo = new THREE.SphereGeometry(0.086, 24, 24)
      for (let i = -1; i <= 1; i++) {
        const dot = setShadow(new THREE.Mesh(dotGeo, whiteAccentMat))
        dot.position.set(0.04 + i * 0.26, 0.08, z + 0.14)
        group.add(dot)
      }

      return group
    },
  },

  // 6. Why: Clean Code — ceramic slab + 3 interlocking precision 3D cubes
  {
    name: 'why-code',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.65, 1.55],
        glowOffset: [-0.06, -0.08],
      })
      const z = frontZ + 0.24

      const cluster = new THREE.Group()
      cluster.position.set(0.02, -0.02, z)

      const cubeGeo = new RoundedBoxGeometry(0.56, 0.56, 0.56, 6, 0.09)

      // 3 distinct crisp cobalt tones so all 3 interlocking cubes read sharply
      const c1 = setShadow(new THREE.Mesh(cubeGeo, blueLightMat))
      c1.position.set(-0.22, 0.34, -0.08)
      c1.rotation.set(0.28, 0.42, 0.05)
      cluster.add(c1)

      const c2 = setShadow(new THREE.Mesh(cubeGeo, blueIceMat))
      c2.position.set(0.36, 0.06, -0.02)
      c2.rotation.set(0.28, 0.42, 0.05)
      cluster.add(c2)

      const c3 = setShadow(new THREE.Mesh(cubeGeo, blueGlassMat))
      c3.position.set(-0.14, -0.26, 0.2)
      c3.rotation.set(0.28, 0.42, 0.05)
      cluster.add(c3)

      group.add(cluster)
      return group
    },
  },

  // 7. Why: Speed & Performance — ceramic slab + sculpted glossy royal-blue lightning bolt
  {
    name: 'why-speed',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.55, 1.65],
        glowOffset: [-0.07, -0.06],
      })
      const z = frontZ + 0.24

      const boltShape = makeRoundedPolygonShape(
        [
          [0.14, 0.68],
          [-0.44, 0.02],
          [-0.02, 0.02],
          [-0.2, -0.68],
          [0.44, -0.02],
          [0.02, -0.02],
        ],
        0.065
      )

      const bolt = extrude(boltShape, {
        depth: 0.18,
        bevelThickness: 0.05,
        bevelSize: 0.038,
        mat: blueGlassMat,
      })
      bolt.position.set(0, 0, z)
      group.add(bolt)
      return group
    },
  },

  // 8. Why: Visual Hierarchy — ceramic slab + 3 stacked floating perspective UI planes
  {
    name: 'why-hierarchy',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.65, 1.55],
        glowOffset: [-0.06, -0.08],
      })
      const z = frontZ + 0.26

      const stack = new THREE.Group()
      stack.position.set(0, -0.04, z)
      stack.rotation.set(0.42, 0.08, 0)

      const planeGeo = new RoundedBoxGeometry(0.92, 0.92, 0.12, 6, 0.12)

      const layer1 = setShadow(new THREE.Mesh(planeGeo, blueIceMat))
      layer1.rotation.z = Math.PI / 4
      layer1.position.set(0, -0.34, -0.08)
      stack.add(layer1)

      const layer2 = setShadow(new THREE.Mesh(planeGeo, blueLightMat))
      layer2.rotation.z = Math.PI / 4
      layer2.position.set(0, 0.0, 0.04)
      stack.add(layer2)

      const layer3 = setShadow(new THREE.Mesh(planeGeo, blueGlassMat))
      layer3.rotation.z = Math.PI / 4
      layer3.position.set(0, 0.34, 0.16)
      stack.add(layer3)

      group.add(stack)
      return group
    },
  },

  // 9. Process: Discovery — ceramic slab + glossy royal-blue 3D magnifying glass (handle down-right)
  {
    name: 'process-discovery',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.6, 1.6],
        glowOffset: [-0.08, 0.04],
      })
      const z = frontZ + 0.25

      const magnifier = new THREE.Group()
      magnifier.position.set(-0.14, 0.14, z)

      const rim = setShadow(new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.092, 28, 56), blueGlassMat))
      magnifier.add(rim)

      const lens = setShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.055, 48), blueIceMat),
        false,
        true
      )
      lens.rotation.x = Math.PI / 2
      magnifier.add(lens)

      // Handle cleanly angled down-right (+PI/4) echoing benchmark discovery icon
      const handleGroup = new THREE.Group()
      handleGroup.rotation.z = Math.PI / 4

      const collar = setShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.16, 24), blueDeepMat)
      )
      collar.position.set(0, -0.52, 0)
      handleGroup.add(collar)

      const grip = setShadow(
        new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.38, 16, 24), pearlCeramicMat)
      )
      grip.position.set(0, -0.78, 0)
      handleGroup.add(grip)

      magnifier.add(handleGroup)
      group.add(magnifier)
      return group
    },
  },

  // 10. Process: Design & Direction — ceramic grid slab + royal-blue 3D drafting stylus
  {
    name: 'process-design',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.65, 1.55],
        glowOffset: [-0.06, -0.06],
      })

      for (const offset of [-0.42, 0, 0.42]) {
        const hLine = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.032, 0.02), subtleGridMat)
        hLine.position.set(0, offset, frontZ + 0.005)
        group.add(hLine)

        const vLine = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.26, 0.02), subtleGridMat)
        vLine.position.set(offset, 0, frontZ + 0.005)
        group.add(vLine)
      }

      const node = setShadow(new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 24), blueLightMat))
      node.position.set(-0.42, -0.42, frontZ + 0.12)
      group.add(node)

      const stylus = new THREE.Group()
      stylus.position.set(0.08, 0.08, frontZ + 0.28)
      stylus.rotation.set(0.05, 0.08, -Math.PI / 4)

      const barrel = setShadow(
        new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.72, 16, 24), blueGlassMat)
      )
      barrel.position.set(0, 0.14, 0)
      stylus.add(barrel)

      const ring = setShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.12, 24), whiteAccentMat)
      )
      ring.position.set(0, -0.22, 0)
      stylus.add(ring)

      const tip = setShadow(
        new THREE.Mesh(new THREE.ConeGeometry(0.108, 0.32, 24), blueDeepMat)
      )
      tip.rotation.z = Math.PI
      tip.position.set(0, -0.44, 0)
      stylus.add(tip)

      group.add(stylus)
      return group
    },
  },

  // 11. Process: Build & Optimization — ceramic slab + glossy royal-blue 3D precision gear
  {
    name: 'process-build',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.65, 1.65],
        glowOffset: [-0.05, -0.04],
      })
      const z = frontZ + 0.22

      const teeth = 8
      const rOuter = 0.64
      const rInner = 0.46
      const gearShape = new THREE.Shape()
      const step = (Math.PI * 2) / teeth

      for (let i = 0; i < teeth; i++) {
        const a0 = i * step
        const a1 = a0 + step * 0.2
        const a2 = a0 + step * 0.32
        const a3 = a0 + step * 0.68
        const a4 = a0 + step * 0.8
        const pts = [
          [Math.cos(a0) * rInner, Math.sin(a0) * rInner],
          [Math.cos(a1) * rInner, Math.sin(a1) * rInner],
          [Math.cos(a2) * rOuter, Math.sin(a2) * rOuter],
          [Math.cos(a3) * rOuter, Math.sin(a3) * rOuter],
          [Math.cos(a4) * rInner, Math.sin(a4) * rInner],
        ]
        if (i === 0) gearShape.moveTo(pts[0][0], pts[0][1])
        else gearShape.lineTo(pts[0][0], pts[0][1])
        for (let k = 1; k < pts.length; k++) gearShape.lineTo(pts[k][0], pts[k][1])
      }
      gearShape.closePath()

      const hole = new THREE.Path()
      hole.absarc(0, 0, 0.22, 0, Math.PI * 2, true)
      gearShape.holes.push(hole)

      const gear = extrude(gearShape, {
        depth: 0.18,
        bevelThickness: 0.045,
        bevelSize: 0.032,
        bevelSegments: 6,
        curveSegments: 32,
        mat: blueGlassMat,
      })
      gear.position.set(0, 0, z)
      gear.rotation.z = Math.PI / 16
      group.add(gear)

      const innerRing = setShadow(
        new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.044, 20, 40), whiteAccentMat)
      )
      innerRing.position.set(0, 0, z + 0.12)
      group.add(innerRing)

      return group
    },
  },

  // 12. Process: Launch — ceramic slab + silky-smooth royal-blue minimalist 3D rocket
  {
    name: 'process-launch',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.65, 1.65],
        glowOffset: [-0.06, -0.04],
      })
      const z = frontZ + 0.28

      const rocket = new THREE.Group()
      rocket.position.set(0.02, 0.02, z)
      rocket.rotation.set(0.06, -0.08, -Math.PI / 4.2)

      // Silky-smooth 32-point spline profile for LatheGeometry fuselage
      const spline = new THREE.SplineCurve([
        new THREE.Vector2(0.001, -0.4),
        new THREE.Vector2(0.16, -0.38),
        new THREE.Vector2(0.25, -0.15),
        new THREE.Vector2(0.28, 0.12),
        new THREE.Vector2(0.22, 0.36),
        new THREE.Vector2(0.11, 0.56),
        new THREE.Vector2(0.001, 0.68),
      ])
      const lathePts = spline.getPoints(32)
      const fuselage = setShadow(new THREE.Mesh(new THREE.LatheGeometry(lathePts, 48), blueGlassMat))
      rocket.add(fuselage)

      // Recessed porthole bezel + crisp white glass window
      const bezel = setShadow(
        new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.025, 16, 32), blueDeepMat)
      )
      bezel.position.set(0, 0.16, 0.255)
      rocket.add(bezel)

      const porthole = setShadow(
        new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 24), whiteAccentMat)
      )
      porthole.scale.set(1, 1, 0.42)
      porthole.position.set(0, 0.16, 0.245)
      rocket.add(porthole)

      const finShape = makeRoundedPolygonShape(
        [
          [0.18, -0.05],
          [0.44, -0.34],
          [0.4, -0.48],
          [0.14, -0.36],
        ],
        0.045
      )
      const rightFin = extrude(finShape, {
        depth: 0.065,
        bevelThickness: 0.025,
        bevelSize: 0.02,
        mat: blueDeepMat,
      })
      rocket.add(rightFin)

      const leftFin = rightFin.clone()
      leftFin.scale.x = -1
      rocket.add(leftFin)

      const flame = setShadow(
        new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.18, 16, 24), blueLightMat)
      )
      flame.position.set(0, -0.58, 0)
      rocket.add(flame)

      group.add(rocket)
      return group
    },
  },

  // 13. Tech: HTML5 — ceramic slab + royal-blue 3D shield + crisp white 5 emblem
  {
    name: 'tech-html5',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.55, 1.65],
        glowOffset: [-0.06, -0.05],
      })
      const z = frontZ + 0.22

      const shieldShape = makeRoundedPolygonShape(
        [
          [-0.56, 0.58],
          [0.56, 0.58],
          [0.46, -0.36],
          [0.0, -0.64],
          [-0.46, -0.36],
        ],
        0.09
      )
      const shield = extrude(shieldShape, {
        depth: 0.18,
        bevelThickness: 0.048,
        bevelSize: 0.036,
        mat: blueGlassMat,
      })
      shield.position.set(0, 0, z)
      group.add(shield)

      const emZ = z + 0.14
      group.add(makeCapsule(-0.24, 0.24, 0.24, 0.24, 0.056, whiteAccentMat, emZ))
      group.add(makeCapsule(-0.24, 0.24, -0.22, 0.0, 0.056, whiteAccentMat, emZ))
      group.add(makeCapsule(-0.22, 0.0, 0.22, 0.0, 0.056, whiteAccentMat, emZ))
      group.add(makeCapsule(0.22, 0.0, 0.18, -0.24, 0.056, whiteAccentMat, emZ))
      group.add(makeCapsule(0.18, -0.24, 0.0, -0.34, 0.056, whiteAccentMat, emZ))
      group.add(makeCapsule(0.0, -0.34, -0.2, -0.24, 0.056, whiteAccentMat, emZ))

      return group
    },
  },

  // 14. Tech: CSS3 — ceramic slab + 3 cascading layered style ribbons in royal blue
  {
    name: 'tech-css3',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.65, 1.55],
        glowOffset: [-0.06, -0.06],
      })
      const z = frontZ + 0.18

      const ribbonDefs = [
        { y: 0.36, x: -0.1, w: 1.14, zOff: 0.0, mat: blueGlassMat },
        { y: 0.0, x: 0.02, w: 1.14, zOff: 0.1, mat: blueLightMat },
        { y: -0.36, x: 0.14, w: 1.14, zOff: 0.2, mat: blueGlassMat },
      ]

      for (const r of ribbonDefs) {
        const bar = setShadow(
          new THREE.Mesh(new RoundedBoxGeometry(r.w, 0.24, 0.15, 6, 0.09), r.mat)
        )
        bar.position.set(r.x, r.y, z + r.zOff)
        bar.rotation.z = -0.05
        group.add(bar)
      }

      const dot = setShadow(new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 20), whiteAccentMat))
      dot.position.set(-0.26, -0.34, z + 0.29)
      group.add(dot)

      return group
    },
  },

  // 15. Tech: JavaScript — ceramic slab + royal-blue 3D curly braces {} + bright geometric spark
  {
    name: 'tech-javascript',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.7, 1.5],
        glowOffset: [-0.05, -0.04],
      })
      const z = frontZ + 0.22

      const makeBrace = (side) => {
        const pts = [
          new THREE.Vector3(side * 0.24, 0.56, 0),
          new THREE.Vector3(side * 0.42, 0.52, 0),
          new THREE.Vector3(side * 0.42, 0.16, 0),
          new THREE.Vector3(side * 0.58, 0.0, 0),
          new THREE.Vector3(side * 0.42, -0.16, 0),
          new THREE.Vector3(side * 0.42, -0.52, 0),
          new THREE.Vector3(side * 0.24, -0.56, 0),
        ]
        const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35)
        const tubeGeo = new THREE.TubeGeometry(curve, 56, 0.085, 20, false)
        const mesh = setShadow(new THREE.Mesh(tubeGeo, blueGlassMat))
        mesh.position.z = z

        const capGeo = new THREE.SphereGeometry(0.085, 20, 20)
        const c1 = setShadow(new THREE.Mesh(capGeo, blueGlassMat))
        c1.position.set(pts[0].x, pts[0].y, z)
        const c2 = setShadow(new THREE.Mesh(capGeo, blueGlassMat))
        c2.position.set(pts[pts.length - 1].x, pts[pts.length - 1].y, z)

        const g = new THREE.Group()
        g.add(mesh, c1, c2)
        return g
      }

      group.add(makeBrace(-1))
      group.add(makeBrace(1))

      const spark = setShadow(
        new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), blueLightMat)
      )
      spark.scale.set(0.92, 1.15, 0.72)
      spark.position.set(0, 0, z + 0.07)
      group.add(spark)

      return group
    },
  },

  // 16. Tech: Node.js — ceramic slab + sculpted royal-blue hexagon crystal + inner node ring
  {
    name: 'tech-nodejs',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.65, 1.65],
        glowOffset: [-0.05, -0.04],
      })
      const z = frontZ + 0.22

      const hexPts = []
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 2 + (i * Math.PI) / 3
        hexPts.push([Math.cos(a) * 0.64, Math.sin(a) * 0.64])
      }
      const hexShape = makeRoundedPolygonShape(hexPts, 0.11)
      const hex = extrude(hexShape, {
        depth: 0.2,
        bevelThickness: 0.05,
        bevelSize: 0.038,
        mat: blueGlassMat,
      })
      hex.position.set(0, 0, z)
      group.add(hex)

      const innerRing = setShadow(
        new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.048, 20, 42), whiteAccentMat)
      )
      innerRing.position.set(0, 0, z + 0.14)
      group.add(innerRing)

      const nodeGeo = new THREE.SphereGeometry(0.074, 20, 20)
      for (let i = 0; i < 3; i++) {
        const a = Math.PI / 2 + (i * Math.PI * 2) / 3
        const dot = setShadow(new THREE.Mesh(nodeGeo, whiteAccentMat))
        dot.position.set(Math.cos(a) * 0.26, Math.sin(a) * 0.26, z + 0.16)
        group.add(dot)
      }

      return group
    },
  },

  // 17. Tech: Express.js — ceramic slab + dual beveled fast-forward routing chevrons >>
  {
    name: 'tech-express',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.7, 1.45],
        glowOffset: [-0.06, -0.04],
      })
      const z = frontZ + 0.22

      group.add(makeExtrudedChevron(-0.24, 0, z, 1, 0.36, 0.38, 0.082, 0.14, blueLightMat))
      group.add(makeExtrudedChevron(0.26, 0, z + 0.1, 1, 0.36, 0.38, 0.085, 0.16, blueGlassMat))

      return group
    },
  },

  // 18. Tech: EJS — ceramic slab + sculpted beveled <%> template mark
  {
    name: 'tech-ejs',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.75, 1.38],
        glowOffset: [-0.06, -0.04],
      })
      const z = frontZ + 0.22

      group.add(makeExtrudedChevron(-0.58, 0, z, -1, 0.23, 0.28, 0.06, 0.14, blueGlassMat))
      group.add(makeBeveledBar(-0.13, -0.32, 0.13, 0.32, 0.064, 0.15, blueGlassMat, z + 0.06))
      const dotGeo = new THREE.SphereGeometry(0.082, 24, 24)
      const topDot = setShadow(new THREE.Mesh(dotGeo, blueLightMat))
      topDot.position.set(-0.17, 0.22, z + 0.09)
      const botDot = setShadow(new THREE.Mesh(dotGeo, blueLightMat))
      botDot.position.set(0.17, -0.22, z + 0.09)
      group.add(topDot, botDot)
      group.add(makeExtrudedChevron(0.58, 0, z, 1, 0.23, 0.28, 0.06, 0.14, blueGlassMat))

      return group
    },
  },

  // 19. Tech: Tailwind CSS — ceramic slab + sculpted iconic twin-wave ribbons
  {
    name: 'tech-tailwind',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.7, 1.45],
        glowOffset: [-0.06, -0.04],
      })
      const z = frontZ + 0.22

      const makeWave = (x, y, zPos, mat) => {
        const s = new THREE.Shape()
        s.moveTo(-0.54, -0.06)
        s.bezierCurveTo(-0.46, 0.24, -0.2, 0.32, 0.0, 0.14)
        s.bezierCurveTo(0.16, 0.0, 0.34, -0.06, 0.54, 0.12)
        s.bezierCurveTo(0.46, -0.18, 0.2, -0.26, 0.0, -0.08)
        s.bezierCurveTo(-0.16, 0.06, -0.34, 0.12, -0.54, -0.06)
        s.closePath()

        const mesh = extrude(s, {
          depth: 0.17,
          bevelThickness: 0.046,
          bevelSize: 0.034,
          bevelSegments: 6,
          curveSegments: 36,
          mat,
        })
        mesh.position.set(x, y, zPos)
        return mesh
      }

      group.add(makeWave(0.08, 0.24, z + 0.08, blueGlassMat))
      group.add(makeWave(-0.08, -0.22, z, blueLightMat))
      return group
    },
  },

  // 20. Tech: SEO & Performance — ceramic slab + 3 rising analytics bars + upward trend arrow
  {
    name: 'tech-seo',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.65, 1.55],
        glowOffset: [-0.06, -0.08],
      })
      const z = frontZ + 0.2

      const bars = [
        { x: -0.44, h: 0.42, mat: blueIceMat },
        { x: 0.0, h: 0.68, mat: blueLightMat },
        { x: 0.44, h: 0.96, mat: blueGlassMat },
      ]
      const baseY = -0.54
      for (const b of bars) {
        const mesh = setShadow(
          new THREE.Mesh(new RoundedBoxGeometry(0.28, b.h, 0.2, 6, 0.065), b.mat)
        )
        mesh.position.set(b.x, baseY + b.h / 2, z)
        group.add(mesh)
      }

      const az = z + 0.15
      group.add(makeCapsule(-0.46, 0.12, -0.02, 0.42, 0.056, blueGlassMat, az))
      group.add(makeCapsule(-0.02, 0.42, 0.4, 0.64, 0.056, blueGlassMat, az))

      const headShape = makeRoundedPolygonShape(
        [
          [0.18, 0],
          [-0.12, 0.15],
          [-0.12, -0.15],
        ],
        0.04
      )
      const head = extrude(headShape, {
        depth: 0.1,
        bevelThickness: 0.03,
        bevelSize: 0.022,
        mat: blueGlassMat,
      })
      head.position.set(0.45, 0.67, az)
      head.rotation.z = Math.atan2(0.22, 0.42)
      group.add(head)

      return group
    },
  },

  // 21. Contact: WhatsApp — ceramic slab + glossy royal-blue 3D speech bubble + satin white handset
  {
    name: 'contact-whatsapp',
    build() {
      const { group, frontZ } = makeCeramicTile({
        glowScale: [1.65, 1.65],
        glowOffset: [-0.06, -0.04],
      })
      const z = frontZ + 0.23

      const bubbleShape = new THREE.Shape()
      bubbleShape.absarc(0, 0.04, 0.58, 0, Math.PI * 2, false)
      const bubble = extrude(bubbleShape, {
        depth: 0.19,
        bevelThickness: 0.055,
        bevelSize: 0.042,
        curveSegments: 48,
        mat: blueGlassMat,
      })
      bubble.position.set(0.02, 0.02, z)
      group.add(bubble)

      const tailShape = makeRoundedPolygonShape(
        [
          [-0.46, -0.24],
          [-0.14, -0.44],
          [-0.58, -0.58],
        ],
        0.06
      )
      const tail = extrude(tailShape, {
        depth: 0.17,
        bevelThickness: 0.045,
        bevelSize: 0.035,
        mat: blueGlassMat,
      })
      tail.position.set(0.02, 0.02, z)
      group.add(tail)

      const handsetCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.22, 0.22, 0),
        new THREE.Vector3(-0.22, -0.02, 0),
        new THREE.Vector3(-0.04, -0.18, 0),
        new THREE.Vector3(0.22, -0.18, 0),
      ])
      const handsetTube = setShadow(
        new THREE.Mesh(new THREE.TubeGeometry(handsetCurve, 36, 0.072, 18, false), whiteAccentMat)
      )
      handsetTube.position.set(0.02, 0.04, z + 0.15)
      group.add(handsetTube)

      const ear1 = setShadow(
        new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.06, 12, 20), whiteAccentMat)
      )
      ear1.position.set(-0.2, 0.24, z + 0.15)
      ear1.rotation.z = -0.35
      group.add(ear1)

      const ear2 = setShadow(
        new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.06, 12, 20), whiteAccentMat)
      )
      ear2.position.set(0.24, -0.14, z + 0.15)
      ear2.rotation.z = 1.25
      group.add(ear2)

      return group
    },
  },

  // 22. Contact: Email — ceramic envelope body + prominent royal-blue peeking card + sculpted V-flap
  {
    name: 'contact-email',
    build() {
      const { group, frontZ } = makeCeramicTile({
        width: 2.08,
        height: 1.48,
        depth: 0.34,
        radius: 0.2,
        glowScale: [1.75, 1.2],
        glowOffset: [-0.06, 0.04],
      })
      // Shift envelope slightly down so peeking card centers nicely inside frame
      group.position.y = -0.18
      const z = frontZ + 0.14

      // Glossy royal-blue message card peeking clearly above the ceramic envelope
      const card = setShadow(
        new THREE.Mesh(new RoundedBoxGeometry(1.48, 1.02, 0.15, 6, 0.12), blueGlassMat)
      )
      card.position.set(0, 0.56, -0.02)
      group.add(card)

      // Crisp white message bars on the peeking card
      const msgLine1 = setShadow(
        new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.095, 0.06, 4, 0.042), whiteAccentMat)
      )
      msgLine1.position.set(-0.14, 0.88, 0.07)
      group.add(msgLine1)

      const msgLine2 = setShadow(
        new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.08, 0.06, 4, 0.038), whiteAccentMat)
      )
      msgLine2.position.set(-0.28, 0.72, 0.07)
      group.add(msgLine2)

      // Sculpted architectural V-flap bars on front ceramic envelope face
      group.add(makeBeveledBar(-0.78, 0.42, 0.0, -0.16, 0.068, 0.12, blueGlassMat, z + 0.03))
      group.add(makeBeveledBar(0.78, 0.42, 0.0, -0.16, 0.068, 0.12, blueGlassMat, z + 0.03))

      // Subtle royal-blue seal button at V vertex
      const seal = setShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.11, 32), blueDeepMat)
      )
      seal.rotation.x = Math.PI / 2
      seal.position.set(0, -0.16, z + 0.09)
      group.add(seal)

      return group
    },
  },
]

function buildScene(iconDef) {
  const scene = new THREE.Scene()
  scene.environment = envTex
  scene.environmentIntensity = 0.75

  // Balanced studio lighting: bright white front face + sculpted cool-pearl left edge + crisp shadows
  const hemi = new THREE.HemisphereLight(0xffffff, 0x9fb4dc, 0.62)
  scene.add(hemi)

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.05)
  keyLight.position.set(3.8, 4.4, 3.9)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(2048, 2048)
  keyLight.shadow.camera.near = 1
  keyLight.shadow.camera.far = 16
  keyLight.shadow.camera.left = -2.2
  keyLight.shadow.camera.right = 2.2
  keyLight.shadow.camera.top = 2.2
  keyLight.shadow.camera.bottom = -2.2
  keyLight.shadow.radius = 4.5
  keyLight.shadow.bias = -0.0005
  keyLight.shadow.normalBias = 0.015
  scene.add(keyLight)

  // Cool blue rim light from back-left to outline the ceramic tile cleanly against white pages
  const rimLight = new THREE.DirectionalLight(0x74a4ff, 0.9)
  rimLight.position.set(-4.6, 2.0, -2.2)
  scene.add(rimLight)

  // Subtle front-left fill so left bevel keeps crisp pearlescent depth
  const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.22)
  fillLight.position.set(-3.2, -0.5, 3.6)
  scene.add(fillLight)

  const root = new THREE.Group()
  const iconGroup = iconDef.build()
  iconGroup.rotation.set(0.05, 0.12, 0)
  root.add(iconGroup)
  addFloorShadow(root, -1.24, 2.45, 1.05)
  scene.add(root)

  return scene
}

const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50)
camera.position.set(-1.45, 0.92, 6.45)
camera.lookAt(0, -0.06, 0)

async function renderAll() {
  try {
    const results = []
    for (const def of ICONS) {
      const scene = buildScene(def)
      renderer.clear()
      renderer.render(scene, camera)

      outCtx.clearRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE)
      outCtx.drawImage(renderer.domElement, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE)

      const blob = await new Promise((resolve) => outCanvas.toBlob(resolve, 'image/png'))
      const res = await fetch('/save/' + encodeURIComponent(def.name), {
        method: 'POST',
        headers: { 'Content-Type': 'image/png' },
        body: blob,
      })
      if (!res.ok) {
        throw new Error('Failed to save ' + def.name + ': HTTP ' + res.status)
      }
      results.push({ name: def.name, bytes: blob.size })
    }

    await fetch('/done', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count: results.length, results }),
    })
  } catch (err) {
    await fetch('/error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: String(err && err.stack ? err.stack : err) }),
    })
  }
}

renderAll()
</script>
</body>
</html>`
}

async function main() {
  const chromePath = findChromiumExecutable()
  await fsp.mkdir(OUT_DIR, { recursive: true })

  let resolveRun
  let rejectRun
  const runDone = new Promise((resolve, reject) => {
    resolveRun = resolve
    rejectRun = reject
  })

  const studioHtml = buildStudioHtml()
  const savedFiles = []

  const server = http.createServer(async (req, res) => {
    try {
      const urlPath = (req.url || '/').split('?')[0]

      if (req.method === 'GET' && urlPath === '/') {
        res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] })
        res.end(studioHtml)
        return
      }

      if (req.method === 'GET' && urlPath.startsWith('/three/')) {
        const rel = urlPath.slice('/three/'.length)
        const target = path.resolve(THREE_DIR, rel)
        if (!target.startsWith(THREE_DIR) || !fs.existsSync(target)) {
          res.writeHead(404)
          res.end('Not found')
          return
        }
        const ext = path.extname(target).toLowerCase()
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' })
        fs.createReadStream(target).pipe(res)
        return
      }

      if (req.method === 'POST' && urlPath.startsWith('/save/')) {
        const iconName = decodeURIComponent(urlPath.slice('/save/'.length))
        if (!/^[a-z0-9-]+$/.test(iconName)) {
          res.writeHead(400)
          res.end('Invalid icon name')
          return
        }
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const buffer = Buffer.concat(chunks)
        const outPath = path.join(OUT_DIR, `${iconName}.png`)
        await fsp.writeFile(outPath, buffer)
        savedFiles.push({ name: `${iconName}.png`, bytes: buffer.length })
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ ok: true, bytes: buffer.length }))
        return
      }

      if (req.method === 'POST' && urlPath === '/done') {
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end('{"ok":true}')
        resolveRun(JSON.parse(Buffer.concat(chunks).toString('utf8')))
        return
      }

      if (req.method === 'POST' && urlPath === '/error') {
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const payload = JSON.parse(Buffer.concat(chunks).toString('utf8'))
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end('{"ok":false}')
        rejectRun(new Error(payload.message || 'Browser rendering error'))
        return
      }

      res.writeHead(404)
      res.end('Not found')
    } catch (err) {
      res.writeHead(500)
      res.end(String(err))
      rejectRun(err)
    }
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  const studioUrl = `http://127.0.0.1:${port}/`

  const browserArgs = [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu-sandbox',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--window-size=600,600',
    studioUrl,
  ]

  let stderrBuf = ''
  const browser = spawn(chromePath, browserArgs, {
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  browser.stderr.on('data', (chunk) => {
    stderrBuf += chunk.toString('utf8')
  })

  const timeout = setTimeout(() => {
    rejectRun(new Error(`Timed out waiting for 3D icon render.\nBrowser stderr:\n${stderrBuf}`))
  }, 60000)

  try {
    await runDone
    clearTimeout(timeout)
    console.log(`Rendered ${savedFiles.length} PBR 3D icons to ${OUT_DIR}:`)
    for (const f of savedFiles) {
      console.log(`  - ${f.name.padEnd(28)} ${(f.bytes / 1024).toFixed(1)} KB`)
    }
  } finally {
    clearTimeout(timeout)
    try {
      browser.kill('SIGTERM')
    } catch {
      // Ignore already exited browser
    }
    server.close()
  }
}

main().catch((err) => {
  console.error('[icons:3d] Render failed:', err)
  process.exit(1)
})
