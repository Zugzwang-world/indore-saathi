// The /explore world (B5): two stylised places, Rajwada and BCC, with the hero, crowds at live pins and floating
// markers. Everything static is drawn unlit (MeshBasicMaterial): its light is baked in Blender (blender/build_places.py).
// Units are metres. A place's JSON is in x east, y north around its places.json point; three.js is x east, z south.
import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader, DRACO_GLTF_CONFIG } from 'three/addons/loaders/DRACOLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js'
import type { Kind, PublicPin } from '../../shared/types'
import { KIND_COLOR, KIND_NAME } from '../lib/look'

export type PlaceId = 'rajwada' | 'bcc'
export const PLACE_NAME: Record<PlaceId, string> = { rajwada: 'Rajwada', bcc: 'Brilliant Convention Centre' }

export interface PlaceMeta {
  place: PlaceId
  name: string
  lat: number
  lon: number
  radius_m: number
  landmark: [number, number][]
  buildings: { p: [number, number][]; h: number }[]
  roads: { k: string; w: number; p: [number, number][] }[]
  labels: Record<string, [number, number]>
  spawn: [number, number]
  gate2?: [number, number]
}

export interface Callbacks {
  onProgress: (fraction: number, label: string) => void
  onNear: (near: { story: boolean }) => void
  onRide?: (riding: boolean) => void
  onFrame?: (w: ExploreWorld) => void
}

const BASE = '/3d/'
const LANDMARK_H: Record<PlaceId, number> = { rajwada: 27, bcc: 18 }
const LABEL_NAMES: Record<string, string> = {
  'bcc-food-court': 'Food Court', 'bcc-gate-2': 'Gate 2', 'bcc-parking-road': 'Parking Road', bcc: 'Brilliant Convention Centre',
  rajwada: 'Rajwada', sarafa: 'Sarafa Bazaar',
}
const SKY = new THREE.Color('#dce6ec')
// Generated textures (blender/textures_fal.py) for the split city meshes, by material id (blender/city_lib.py TEX):
// facades tint the baked vertex colour (gain makes up for the texture's mid-grey); roads and lawn replace it
const CITY_TEX: Record<number, { file: string; size: [number, number]; tint: boolean; gain: number }> = {
  7: { file: 'facade_old.jpg', size: [14, 10], tint: true, gain: 1.45 },
  8: { file: 'facade_modern.jpg', size: [30, 29], tint: true, gain: 1.45 },
  5: { file: 'asphalt.jpg', size: [4, 4], tint: false, gain: 1.15 },
  4: { file: 'lawn.jpg', size: [3, 3], tint: false, gain: 1.0 },
  3: { file: 'paving.jpg', size: [3.6, 3.6], tint: false, gain: 1.0 },
}
const CITIZENS = ['asha', 'ramesh', 'neha', 'vikram', 'kamla']
const MAX_FIGURES = 72
const WALK = 3.4
const AIM = 3.0 // the camera looks a little above the hero's head, so the buildings fit in the frame
const RUN = 7.5

/** Metres from a place's centre: x east, y north (the same equirectangular step as the Blender scripts). */
export function toLocal(lat0: number, lon0: number, lat: number, lon: number): [number, number] {
  return [(lon - lon0) * Math.cos((lat0 * Math.PI) / 180) * 111320, (lat - lat0) * 110540]
}

function insidePoly(x: number, y: number, poly: [number, number][]): boolean {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi) c = !c
  }
  return c
}

/** Footprints in a 20 m grid, for walking and for placing crowds. */
class Blocks {
  private cells = new Map<string, number[]>()
  constructor(readonly polys: { p: [number, number][]; h: number }[]) {
    polys.forEach((b, i) => {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
      for (const [x, y] of b.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
      for (let cx = Math.floor(x0 / 20); cx <= Math.floor(x1 / 20); cx++)
        for (let cy = Math.floor(y0 / 20); cy <= Math.floor(y1 / 20); cy++) {
          const k = `${cx},${cy}`
          const a = this.cells.get(k)
          if (a) a.push(i)
          else this.cells.set(k, [i])
        }
    })
  }
  /** The footprint under (x, y) (local metres), or -1. */
  at(x: number, y: number): number {
    for (const i of this.cells.get(`${Math.floor(x / 20)},${Math.floor(y / 20)}`) ?? []) if (insidePoly(x, y, this.polys[i].p)) return i
    return -1
  }
  blocked(x: number, y: number, r = 0.4): boolean {
    return this.at(x, y) >= 0 || this.at(x + r, y) >= 0 || this.at(x - r, y) >= 0 || this.at(x, y + r) >= 0 || this.at(x, y - r) >= 0
  }
}

interface Place {
  id: PlaceId
  meta: PlaceMeta
  root: THREE.Group
  blocks: Blocks
  markers: THREE.Group
  crowd: THREE.Group
}

interface Figure { obj: THREE.Object3D; mixer: THREE.AnimationMixer }

function labelTexture(lines: { text: string; size: number; weight?: number; color?: string }[], bg: string, border?: string) {
  const pad = 18
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  const font = (l: { size: number; weight?: number }) => `${l.weight ?? 600} ${l.size}px "Noto Sans", system-ui, sans-serif`
  let w = 0
  for (const l of lines) { g.font = font(l); w = Math.max(w, g.measureText(l.text).width) }
  const h = lines.reduce((s, l) => s + l.size * 1.25, 0)
  c.width = Math.ceil(w + pad * 2)
  c.height = Math.ceil(h + pad * 1.4)
  const r = 22
  g.fillStyle = bg
  g.beginPath()
  g.roundRect(2, 2, c.width - 4, c.height - 4, r)
  g.fill()
  if (border) { g.lineWidth = 4; g.strokeStyle = border; g.stroke() }
  let y = pad * 0.7
  for (const l of lines) {
    g.font = font(l)
    g.fillStyle = l.color ?? '#1d2433'
    g.textBaseline = 'top'
    g.fillText(l.text, pad, y)
    y += l.size * 1.25
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return { tex: t, aspect: c.width / c.height }
}

function sprite(tex: THREE.Texture, aspect: number, height: number) {
  const m = new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true, fog: false })
  const s = new THREE.Sprite(m)
  s.scale.set(height * aspect, height, 1)
  return s
}

let blobTex: THREE.Texture | undefined
function blobShadow(r: number) {
  if (!blobTex) {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')!
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31)
    gr.addColorStop(0, 'rgba(30,25,20,0.45)')
    gr.addColorStop(1, 'rgba(30,25,20,0)')
    g.fillStyle = gr
    g.fillRect(0, 0, 64, 64)
    blobTex = new THREE.CanvasTexture(c)
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }))
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.06
  m.renderOrder = 1
  return m
}

// Everyday Indore clothes: kurtas, shirts and T-shirts over jeans, trousers, pyjamas and salwars.
const PAL = {
  skin: ['#c68863', '#a86b4a', '#8d5a3b', '#d9a27a', '#7a4a30', '#b97c58'],
  hair: ['#1c1714', '#2a211b', '#3a2c22', '#141210', '#8f8a84'],
  topM: ['#f2efe8', '#8fb3d9', '#7a2e2e', '#6b7a3a', '#9aa0a6', '#e39a2e', '#2c3e6b', '#d9d2c3', '#3f7f7a'],
  botM: ['#2f3e5c', '#a8916a', '#5d5f63', '#222428', '#e8e4da', '#4a4038'],
  topF: ['#b3305f', '#2a9d8f', '#e9c46a', '#e76f51', '#3d4b8f', '#4f8a4b', '#f4a582', '#7b2d6b', '#c0392b'],
  botF: ['#eee8dc', '#d8c3a5', '#2a2a2a', '#e8a0b4', '#f2d16b', '#5b6b8c'],
  shoes: ['#2b2b2b', '#5a3a28', '#3d3d3d', '#7a5a3a'],
}
const figureMats = new Map<string, THREE.Material>()

/** A figure's clothes: the colour attribute's red channel holds a category (k/8), mapped here to this figure's colours. */
function figureMaterial(female: boolean, seed: number): THREE.Material {
  const pick = (a: string[], s: number) => a[Math.floor(Math.abs(Math.sin(seed * 12.9898 + s * 78.233) * 43758.5453) % 1 * a.length)]
  const cols = [pick(PAL.skin, 1), pick(female ? PAL.topF : PAL.topM, 2), pick(female ? PAL.botF : PAL.botM, 3), pick(PAL.shoes, 4), pick(PAL.hair, 5)]
  const key = cols.join()
  const hit = figureMats.get(key)
  if (hit) return hit
  const m = new THREE.MeshLambertMaterial({ vertexColors: true })
  const u = cols.map((c) => ({ value: new THREE.Color(c) }))
  m.onBeforeCompile = (sh) => {
    ;['uSkin', 'uTop', 'uBottom', 'uShoes', 'uHair'].forEach((n, i) => { sh.uniforms[n] = u[i] })
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSkin, uTop, uBottom, uShoes, uHair;')
      .replace('#include <color_fragment>', `
        float cat = floor(vColor.r * 8.0 + 0.5);
        vec3 cc = uSkin;
        if (cat > 0.5 && cat < 1.5) cc = uTop;
        else if (cat > 1.5 && cat < 2.5) cc = uBottom;
        else if (cat > 2.5 && cat < 3.5) cc = uShoes;
        else if (cat > 3.5 && cat < 4.5) cc = uHair;
        else if (cat > 4.5) cc = vec3(0.04);
        diffuseColor.rgb = cc;`)
  }
  figureMats.set(key, m)
  return m
}

/** Strip the root bone's sideways travel from a clip, so the controller (not the clip) moves the character. */
function inPlace(clip: THREE.AnimationClip): THREE.AnimationClip {
  const c = clip.clone()
  const pos = c.tracks.find((t) => t.name.endsWith('.position') && /hip|pelvis|root/i.test(t.name)) ?? c.tracks.find((t) => t.name.endsWith('.position'))
  if (pos) {
    const v = pos.values
    const x0 = v[0], z0 = v[2]
    for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0 }
  }
  return c
}

export class ExploreWorld {
  readonly renderer: THREE.WebGLRenderer
  readonly scene = new THREE.Scene()
  readonly camera: THREE.PerspectiveCamera
  readonly controls: OrbitControls
  readonly places = new Map<PlaceId, Place>()
  current: PlaceId = 'rajwada'
  hero = new THREE.Group()
  heroYaw = 0
  route?: { rajwada: [number, number]; bcc: [number, number]; route: [number, number][]; roads: { k: string; p: [number, number][] }[]; route_m: number }
  fps = 0
  pinsShown = 0
  private heroMixer?: THREE.AnimationMixer
  private heroActions: Record<string, THREE.AnimationAction> = {}
  private heroState = 'idle'
  private people: { scene: THREE.Object3D; clips: THREE.AnimationClip[]; female: boolean; citizen?: boolean }[] = []
  private figures: Figure[] = []
  private keys = new Set<string>()
  private clock = new THREE.Timer()
  private raf = 0
  private frames = 0
  private fpsT = 0
  private pins: PublicPin[] = []
  private pinSig = ''
  private input = true
  private nearStory = false
  private camFree?: THREE.Vector3
  private phone = false
  private autoTpl?: THREE.Object3D
  private rideCam?: THREE.Vector3
  private ride?: { auto: THREE.Object3D; curve: THREE.CatmullRomCurve3; length: number; s: number }
  private loader: GLTFLoader
  private draco: DRACOLoader
  private disposed = false

  constructor(readonly canvas: HTMLCanvasElement, readonly cb: Callbacks) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.scene.background = SKY
    this.scene.fog = new THREE.Fog(SKY, 140, 560)
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.3, 1500)
    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.12
    this.controls.enablePan = false
    this.controls.minDistance = 3.5
    this.controls.maxDistance = 90
    this.controls.maxPolarAngle = Math.PI * 0.47
    this.controls.minPolarAngle = Math.PI * 0.08
    const hemi = new THREE.HemisphereLight('#ffffff', '#b8a98f', 2.0)
    const sun = new THREE.DirectionalLight('#fff4e2', 1.6)
    sun.position.set(-45, 70, 55) // the baked sun: south-west and high (Blender's (-0.45, -0.55, 0.70))
    this.scene.add(hemi, sun)
    this.draco = new DRACOLoader().setDecoderPath(DRACO_GLTF_CONFIG) // the decoder three ships, bundled by Vite
    this.loader = new GLTFLoader().setDRACOLoader(this.draco)
    this.scene.add(this.hero)
    this.resize()
  }

  private texCache = new Map<string, THREE.Texture>()
  /** A tiling texture from /3d/tex/, repeated every `size` metres (the meshes' UVs are in metres). */
  private tex(file: string, size: [number, number]): THREE.Texture {
    const key = `${file}:${size.join('x')}`
    let t = this.texCache.get(key)
    if (!t) {
      t = new THREE.TextureLoader().load(`${BASE}tex/${file}`)
      t.colorSpace = THREE.SRGBColorSpace
      t.wrapS = t.wrapT = THREE.RepeatWrapping
      t.repeat.set(1 / size[0], 1 / size[1])
      t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy())
      this.texCache.set(key, t)
    }
    return t
  }

  resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  private gltf(url: string, onP?: (f: number) => void): Promise<GLTF> {
    return new Promise((res, rej) => this.loader.load(url, res, (e) => onP?.(e.total ? e.loaded / e.total : 0), rej))
  }

  async load() {
    const steps: [string, string][] = [['rajwada', 'Rajwada'], ['bcc', 'Brilliant Convention Centre'], ['hero', 'Saathi’s citizen']]
    let done = 0
    const tick = (label: string, f = 0) => this.cb.onProgress((done + f) / steps.length, label)
    for (const id of ['rajwada', 'bcc'] as PlaceId[]) {
      tick(PLACE_NAME[id])
      const [g, meta] = await Promise.all([
        this.gltf(`${BASE}${id}.glb`, (f) => tick(PLACE_NAME[id], f)),
        fetch(`${BASE}${id}.json`).then((r) => r.json() as Promise<PlaceMeta>),
      ])
      this.addPlace(id, g, meta)
      done++
    }
    tick('Saathi’s citizen')
    await this.loadHero((f) => tick('Saathi’s citizen', f))
    done++
    this.cb.onProgress(1, 'Ready')
    fetch(`${BASE}route.json`).then((r) => r.json()).then((r) => { this.route = r }).catch(() => {})
    this.loadPeople().catch((e) => console.warn('people', e))
    this.gltf(`${BASE}auto.glb`).then((g) => {
      g.scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })
      })
      this.autoTpl = g.scene
    }).catch((e) => console.warn('auto', e))
    this.setPlace('rajwada')
    this.start()
  }

  private addPlace(id: PlaceId, g: GLTF, meta: PlaceMeta) {
    const root = new THREE.Group()
    root.name = id
    g.scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      const old = m.material as THREE.MeshStandardMaterial
      const landmark = /landmark/.test(m.name) || /landmark/.test(old.name)
      const mid = /_m(\d+)$/.exec(m.name)?.[1] ?? /_m(\d+)$/.exec(old.name)?.[1]
      const tex = mid ? CITY_TEX[Number(mid)] : undefined
      m.material = old.map
        ? new THREE.MeshBasicMaterial({ map: old.map, side: landmark ? THREE.DoubleSide : THREE.FrontSide })
        : tex
          ? new THREE.MeshBasicMaterial({ map: this.tex(tex.file, tex.size), vertexColors: tex.tint, color: new THREE.Color(tex.gain, tex.gain, tex.gain) })
          : new THREE.MeshBasicMaterial({ vertexColors: true, side: landmark ? THREE.DoubleSide : THREE.FrontSide })
      old.dispose()
      m.matrixAutoUpdate = false
      m.updateMatrix()
    })
    root.add(g.scene)
    const polys = [...meta.buildings, { p: meta.landmark, h: LANDMARK_H[id] }]
    const blocks = new Blocks(polys)
    const markers = new THREE.Group()
    const crowd = new THREE.Group()
    root.add(markers, crowd)
    // place labels from places.json
    for (const [pid, [x, y]] of Object.entries(meta.labels)) {
      const name = LABEL_NAMES[pid]
      if (!name || (pid === id) || (id === 'bcc' && pid === 'bcc')) continue
      const { tex, aspect } = labelTexture([{ text: name, size: 44, weight: 700, color: '#ffffff' }], 'rgba(29,36,51,0.82)')
      const s = sprite(tex, aspect, 2.4)
      ;(s.material as THREE.SpriteMaterial).depthTest = false // a place name reads like a map label, over everything
      s.renderOrder = 10
      // a point on a building's edge (Gate 2) moves out to the open ground in front of it
      let lx = x, ly = y
      const d = Math.hypot(x, y) || 1
      for (let r = 0; r < 60 && blocks.blocked(lx, ly, 1.0); r += 2) { lx = x + (x / d) * r; ly = y + (y / d) * r }
      s.position.set(lx, 4.6, -ly)
      s.userData.label = true
      root.add(s)
    }
    root.visible = false
    this.scene.add(root)
    this.places.set(id, { id, meta, root, blocks, markers, crowd })
  }

  private async loadHero(onP: (f: number) => void) {
    const g = await this.gltf(`${BASE}hero.glb`, onP)
    const model = g.scene
    model.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) { m.frustumCulled = false }
    })
    this.hero.add(model, blobShadow(0.7))
    this.heroMixer = new THREE.AnimationMixer(model)
    for (const name of ['idle', 'walk', 'run', 'wave', 'phone', 'phonewalk']) {
      const clip = g.animations.find((c) => c.name === name)
      if (clip) this.heroActions[name] = this.heroMixer.clipAction(/walk|run/.test(name) ? inPlace(clip) : clip)
    }
    const wave = this.heroActions.wave
    if (wave) { wave.setLoop(THREE.LoopOnce, 1); wave.clampWhenFinished = false }
    this.heroMixer.addEventListener('finished', (e) => {
      if ((e as unknown as { action: THREE.AnimationAction }).action === this.heroActions.wave && this.heroState === 'wave') {
        this.heroState = 'wave-done'
        this.playHero(this.phone ? 'phone' : 'idle')
      }
    })
    this.heroActions.idle?.play()
  }

  private async loadPeople() {
    // Original citizens made on fal (blender/citizens_fal.py): clips idle, chat, phone. If they fail to load, the
    // Quaternius bodies (CC0, clothes painted by vertex category) stand in.
    const got = await Promise.all(CITIZENS.map((n) => this.gltf(`${BASE}citizen_${n}.glb`).catch(() => undefined)))
    for (const g of got) {
      if (!g) continue
      g.scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (!m.isMesh) return
        m.frustumCulled = false
        const old = m.material as THREE.MeshStandardMaterial
        m.material = new THREE.MeshLambertMaterial({ map: old.map ?? null }) // cheaper than the standard material
        old.dispose()
      })
      this.people.push({ scene: g.scene, clips: g.animations, female: false, citizen: true })
    }
    if (!this.people.length) {
      const [m, f] = await Promise.all([this.gltf(`${BASE}people_m.glb`), this.gltf(`${BASE}people_f.glb`)])
      for (const [g, female] of [[m, false], [f, true]] as const) {
        g.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.frustumCulled = false })
        this.people.push({ scene: g.scene, clips: g.animations, female })
      }
    }
    this.pinSig = ''
    this.layoutPins()
  }

  setPins(pins: PublicPin[]) {
    this.pins = pins
    this.layoutPins()
  }

  /** Markers and crowds for the pins within this place's reach; rebuilt only when the pins change. */
  private layoutPins() {
    const sig = this.current + '|' + this.people.length + '|' + this.pins.map((p) => `${p.id}:${p.count}:${p.status}:${p.kind}`).join(',')
    if (sig === this.pinSig) return
    this.pinSig = sig
    const place = this.places.get(this.current)
    if (!place) return
    for (const p of this.places.values()) {
      p.markers.traverse((o) => { // geometries, materials and label textures are per marker: free them
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mat = m.material as (THREE.Material & { map?: THREE.Texture | null }) | undefined
        mat?.map?.dispose()
        mat?.dispose()
      })
      p.markers.clear()
      p.crowd.clear()
    }
    for (const f of this.figures) f.mixer.stopAllAction()
    this.figures = []
    const { meta, blocks } = place
    const near = this.pins
      .map((p) => ({ p, xy: toLocal(meta.lat, meta.lon, p.lat, p.lon) }))
      .filter(({ xy }) => Math.hypot(xy[0], xy[1]) < meta.radius_m - 10)
      .sort((a, b) => (a.p.simulated ? 1 : 0) - (b.p.simulated ? 1 : 0) || b.p.count - a.p.count)
    this.pinsShown = near.length
    let budget = MAX_FIGURES
    const rnd = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x) }
    near.forEach(({ p, xy: [x, y] }, k) => {
      const b = blocks.at(x, y)
      const base = b >= 0 ? blocks.polys[b].h : 0
      const closed = p.status === 'closed'
      const color = new THREE.Color(closed ? '#9aa3ad' : KIND_COLOR[p.kind as Kind])
      const g = new THREE.Group()
      // stagger heights a little so pins at the same spot stay readable
      const top = base + 7 + (k % 4) * 2.2
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, top - base, 6), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 }))
      stalk.position.set(x, base + (top - base) / 2, -y)
      const head = p.simulated
        ? new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.17, 10, 24), new THREE.MeshBasicMaterial({ color }))
        : new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 12), new THREE.MeshBasicMaterial({ color }))
      head.position.set(x, top, -y)
      head.userData.bob = { y: top, phase: k * 0.7 }
      const lines = [
        { text: `${closed ? '✓ ' : ''}${KIND_NAME[p.kind as Kind]} · ${p.count} ${p.count === 1 ? 'report' : 'reports'}`, size: 40, weight: 700, color: closed ? '#2f855a' : '#1d2433' },
        { text: p.place_name, size: 30, weight: 500, color: '#4b5563' },
      ]
      if (closed) lines.push({ text: 'closed by officials', size: 28, weight: 600, color: '#2f855a' })
      else if (p.status === 'assigned') lines.push({ text: 'assigned to a team', size: 28, weight: 600, color: '#4b5563' })
      if (p.simulated) lines.push({ text: 'simulated', size: 28, weight: 600, color: KIND_COLOR[p.kind as Kind] })
      const { tex, aspect } = labelTexture(lines, 'rgba(255,255,255,0.94)', closed ? '#2f855a' : KIND_COLOR[p.kind as Kind])
      const s = sprite(tex, aspect, p.simulated ? 2.3 : 1.9)
      s.position.set(x, top + 2.0, -y)
      s.userData.bob = { y: top + 2.0, phase: k * 0.7 }
      g.add(stalk, head, s)
      place.markers.add(g)

      // the crowd: as many figures as reports, up to 12, round the pin (or the nearest open ground). Round a closed pin
      // they stand at ease (nobody on the phone); its grey marker with a tick says it is done
      if (!this.people.length || budget <= 0) return
      const n = Math.min(p.count, 12, budget)
      budget -= n
      let cx = x, cy = y
      if (b >= 0) { // the pin is on a building: gather at the nearest open spot outside it
        for (let r = 4; r < 120; r += 3) {
          const a = Math.atan2(y, x)
          const tx = x + Math.cos(a) * r, ty = y + Math.sin(a) * r
          if (!blocks.blocked(tx, ty, 1.5)) { cx = tx; cy = ty; break }
        }
      }
      let placed = 0
      for (let i = 0; placed < n && i < n * 8; i++) {
        const ang = (i / Math.max(1, n)) * Math.PI * 2 + rnd(k * 31 + i) * 0.6
        const rad = 2.2 + Math.floor(i / 8) * 1.4 + rnd(k * 17 + i) * 0.8
        const fx = cx + Math.cos(ang) * rad, fy = cy + Math.sin(ang) * rad
        if (blocks.blocked(fx, fy, 0.35)) continue
        const kind = this.people[(k + placed) % this.people.length]
        const obj = SkeletonUtils.clone(kind.scene)
        if (!kind.citizen) {
          const mat = figureMaterial(kind.female, k * 101 + i)
          obj.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = mat })
        }
        obj.position.set(fx, 0, -fy)
        obj.rotation.y = Math.atan2(cx - fx, -(cy - fy)) + (rnd(i + k) - 0.5) * 0.6 // face the pin
        const s2 = 0.92 + rnd(i * 3 + k) * 0.16
        obj.scale.setScalar(s2)
        obj.add(blobShadow(0.55))
        const mixer = new THREE.AnimationMixer(obj)
        // the first at each pin is on the phone (reporting it), then talkers and lookers-on
        const want = closed ? (placed % 2 ? 'chat' : 'idle') : placed === 0 ? 'phone' : placed % 3 === 1 ? 'chat' : placed % 3 === 2 ? 'idle' : 'phone'
        const idle = kind.clips.find((c) => c.name === want) ?? kind.clips.find((c) => /idle/i.test(c.name)) ?? kind.clips[0]
        if (idle) {
          const a = mixer.clipAction(idle)
          a.time = rnd(i * 7 + k) * idle.duration
          a.timeScale = 0.85 + rnd(i * 5 + k) * 0.3
          a.play()
        }
        place.crowd.add(obj)
        this.figures.push({ obj, mixer })
        placed++
      }
    })
  }

  setPlace(id: PlaceId) {
    if (!this.places.has(id)) return
    if (this.ride) { this.ride.auto.removeFromParent(); this.ride = undefined; this.hero.visible = true; this.cb.onRide?.(false) }
    this.current = id
    for (const p of this.places.values()) p.root.visible = p.id === id
    const meta = this.places.get(id)!.meta
    const [sx, sy] = meta.spawn
    this.hero.position.set(sx, 0, -sy)
    // face the landmark
    this.heroYaw = Math.atan2(-sx, sy)
    this.hero.rotation.y = this.heroYaw
    const back = new THREE.Vector3(Math.sin(this.heroYaw), 0, Math.cos(this.heroYaw)).multiplyScalar(-15)
    this.camera.position.set(sx + back.x, 6.5, -sy + back.z)
    this.controls.target.set(sx, AIM, -sy)
    this.controls.update()
    this.camFree = undefined
    if (this.heroActions.wave) this.playHero('wave') // a wave hello on arriving
    this.pinSig = ''
    this.layoutPins()
  }

  setKey(code: string, down: boolean) {
    if (down) this.keys.add(code)
    else this.keys.delete(code)
  }

  clearKeys() { this.keys.clear() }

  setInput(on: boolean) {
    this.input = on
    this.controls.enabled = on
    if (!on) this.keys.clear()
  }

  /** While the chat is open the hero holds his phone (Saathi is one key away). */
  setPhone(on: boolean) { this.phone = on }

  private playHero(state: string) {
    if (state === this.heroState) return
    if (this.heroState === 'wave' && (state === 'idle' || state === 'phone')) return // let the wave finish
    const to = this.heroActions[state] ?? this.heroActions.walk ?? this.heroActions.idle
    const from = this.heroActions[this.heroState]
    if (!to) return
    to.reset().fadeIn(0.2).play()
    from?.fadeOut(0.2)
    this.heroState = state
  }

  private step(dt: number) {
    const place = this.places.get(this.current)
    if (!place) return
    const k = this.keys
    const f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0)
    const r = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0)
    const before = this.hero.position.clone()
    if (this.ride) {
      this.stepRide(dt)
    } else if (this.input && (f || r)) {
      const run = k.has('ShiftLeft') || k.has('ShiftRight')
      const fwd = new THREE.Vector3()
      this.camera.getWorldDirection(fwd)
      fwd.y = 0
      fwd.normalize()
      const right = new THREE.Vector3(-fwd.z, 0, fwd.x)
      const dir = fwd.multiplyScalar(f).add(right.multiplyScalar(r)).normalize()
      const sp = (run ? RUN : WALK) * dt
      const nx = this.hero.position.x + dir.x * sp, nz = this.hero.position.z + dir.z * sp
      const { blocks, meta } = place
      const okAt = (x: number, z: number) => !blocks.blocked(x, -z, 0.35) && Math.hypot(x, z) < meta.radius_m - 5
      if (okAt(nx, nz)) this.hero.position.set(nx, 0, nz)
      else if (okAt(nx, this.hero.position.z)) this.hero.position.x = nx
      else if (okAt(this.hero.position.x, nz)) this.hero.position.z = nz
      const want = Math.atan2(dir.x, dir.z)
      let d = want - this.heroYaw
      d = Math.atan2(Math.sin(d), Math.cos(d))
      this.heroYaw += d * Math.min(1, dt * 12)
      this.hero.rotation.y = this.heroYaw
      this.playHero(run ? 'run' : this.phone && this.heroActions.phonewalk ? 'phonewalk' : 'walk')
    } else {
      this.playHero(this.phone && this.heroActions.phone ? 'phone' : 'idle')
    }
    // the camera follows the hero; the orbit runs on the free position, then walls pull the drawn camera in
    const delta = this.hero.position.clone().sub(before)
    if (this.camFree) this.camera.position.copy(this.camFree)
    this.camera.position.add(delta)
    this.controls.target.set(this.hero.position.x, AIM, this.hero.position.z)
    this.controls.update()
    if (this.ride && this.rideCam) { // during a ride the camera swings round behind the auto
      this.camera.position.lerp(this.rideCam, Math.min(1, dt * 1.6))
      this.controls.update()
    }
    this.camFree = this.camera.position.clone()
    this.avoidWalls(place)
    // the story prompt near Rajwada's gate
    const near = this.current === 'rajwada' && Math.hypot(this.hero.position.x - 0, -this.hero.position.z - 40) < 60
    if (near !== this.nearStory) {
      this.nearStory = near
      this.cb.onNear({ story: near })
    }
  }

  get canRide() { return !!this.autoTpl && !this.ride }
  get riding() { return !!this.ride }

  /** The optional stretch: an auto-rickshaw ride of about 240 m along this place's OSM roads, keeping left. */
  startRide(): boolean {
    const place = this.places.get(this.current)
    if (!place || !this.autoTpl || this.ride) return false
    const key = (x: number, y: number) => `${Math.round(x)},${Math.round(y)}`
    const nodes = new Map<string, { x: number; y: number; n: Set<string> }>()
    for (const r of place.meta.roads) {
      if (r.w < 4.5) continue
      for (let i = 0; i < r.p.length; i++) {
        const [x, y] = r.p[i]
        const k = key(x, y)
        if (!nodes.has(k)) nodes.set(k, { x, y, n: new Set() })
        if (i) { const k0 = key(...r.p[i - 1]); nodes.get(k)!.n.add(k0); nodes.get(k0)!.n.add(k) }
      }
    }
    const hx = this.hero.position.x, hy = -this.hero.position.z
    let start = '', best = Infinity
    for (const [k, v] of nodes) {
      const d = Math.hypot(v.x - hx, v.y - hy)
      if (d < best && v.n.size) { best = d; start = k }
    }
    if (!start || best > 80) return false
    const path = [start]
    const seen = new Set(path)
    let len = 0
    while (len < 240) {
      const cur = nodes.get(path[path.length - 1])!
      const prev = path.length > 1 ? nodes.get(path[path.length - 2])! : undefined
      let pick = '', score = -Infinity
      for (const k of cur.n) {
        if (seen.has(k)) continue
        const v = nodes.get(k)!
        if (Math.hypot(v.x, v.y) > place.meta.radius_m - 20) continue
        const straight = prev ? ((v.x - cur.x) * (cur.x - prev.x) + (v.y - cur.y) * (cur.y - prev.y)) / ((Math.hypot(v.x - cur.x, v.y - cur.y) * Math.hypot(cur.x - prev.x, cur.y - prev.y)) || 1) : 0
        const sc = straight + Math.random() * 0.5
        if (sc > score) { score = sc; pick = k }
      }
      if (!pick) break
      const v = nodes.get(pick)!
      len += Math.hypot(v.x - cur.x, v.y - cur.y)
      path.push(pick)
      seen.add(pick)
    }
    if (len < 40) return false
    // keep left (India drives on the left): shift each point 1.4 m to the left of the way ahead
    const pts = path.map((k, i) => {
      const a = nodes.get(path[Math.max(0, i - 1)])!, b = nodes.get(path[Math.min(path.length - 1, i + 1)])!
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1
      const v = nodes.get(k)!
      return new THREE.Vector3(v.x - (dy / L) * 1.4, 0, -(v.y + (dx / L) * 1.4))
    })
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    const auto = this.autoTpl.clone()
    auto.add(blobShadow(1.6))
    place.root.add(auto)
    this.ride = { auto, curve, length: curve.getLength(), s: 0 }
    this.hero.visible = false
    this.cb.onRide?.(true)
    return true
  }

  stopRide() {
    const r = this.ride
    if (!r) return
    const place = this.places.get(this.current)!
    const p = r.auto.position
    // step out on the kerb side, wherever it is free
    let out = p.clone()
    for (let d = 1.5; d < 30; d += 1.5) {
      const tries = [[d, 0], [-d, 0], [0, d], [0, -d]]
      const hit = tries.find(([ox, oz]) => !place.blocks.blocked(p.x + ox, -(p.z + oz), 0.4))
      if (hit) { out = new THREE.Vector3(p.x + hit[0], 0, p.z + hit[1]); break }
    }
    this.camera.position.add(out.clone().sub(this.hero.position))
    this.camFree = undefined
    this.hero.position.copy(out)
    r.auto.removeFromParent()
    this.ride = undefined
    this.hero.visible = true
    this.cb.onRide?.(false)
  }

  private stepRide(dt: number) {
    const r = this.ride!
    // ease in and out over the first and last 15 m
    const v = 8.5 * Math.min(1, 0.25 + r.s / 15, 0.25 + (r.length - r.s) / 15)
    r.s = Math.min(r.length, r.s + v * dt)
    const u = r.s / r.length
    const pos = r.curve.getPointAt(u)
    const tan = r.curve.getTangentAt(u)
    r.auto.position.copy(pos)
    r.auto.rotation.y = Math.atan2(-tan.x, -tan.z) // the model's nose points along -z
    r.auto.position.y = Math.abs(Math.sin(r.s * 1.7)) * 0.03 // a little road bounce
    this.hero.position.set(pos.x, 0, pos.z)
    this.heroYaw = Math.atan2(tan.x, tan.z)
    const back = new THREE.Vector3(tan.x, 0, tan.z).normalize().multiplyScalar(-13)
    this.rideCam = new THREE.Vector3(pos.x + back.x, 6, pos.z + back.z)
    if (r.s >= r.length) this.stopRide()
  }

  /** Keep a building from standing between the hero and the camera: march the line in 2D against the footprints. */
  private avoidWalls(place: Place) {
    const t = this.controls.target, c = this.camera.position
    const dx = c.x - t.x, dy = c.y - t.y, dz = c.z - t.z
    const L = Math.hypot(dx, dy, dz)
    for (let s = 0.8; s < L; s += 0.7) {
      const f = s / L
      const b = place.blocks.at(t.x + dx * f, -(t.z + dz * f))
      if (b >= 0 && t.y + dy * f < place.blocks.polys[b].h + 0.6) {
        const k = Math.max(0.12, (s - 0.7) / L)
        c.set(t.x + dx * k, t.y + dy * k, t.z + dz * k)
        return
      }
    }
  }

  private start() {
    const loop = () => {
      if (this.disposed) return
      this.raf = requestAnimationFrame(loop)
      this.clock.update()
      const dt = Math.min(0.05, this.clock.getDelta())
      this.step(dt)
      this.heroMixer?.update(dt)
      const t = this.clock.getElapsed()
      for (const f of this.figures) f.mixer.update(dt)
      const place = this.places.get(this.current)
      const cam = this.camera.position
      if (place) for (const o of place.root.children) {
        if (o.userData.label) ((o as THREE.Sprite).material as THREE.SpriteMaterial).opacity = Math.min(1, Math.max(0, (o.position.distanceTo(cam) - 6) / 10))
      }
      place?.markers.traverse((o) => {
        const b = o.userData.bob as { y: number; phase: number } | undefined
        if (b) o.position.y = b.y + Math.sin(t * 2 + b.phase) * 0.25
        if ((o as THREE.Sprite).isSprite) { // a label right at the camera fades out instead of filling the screen
          const d = o.position.distanceTo(cam)
          ;((o as THREE.Sprite).material as THREE.SpriteMaterial).opacity = Math.min(1, Math.max(0, (d - 5) / 9))
        }
      })
      this.renderer.render(this.scene, this.camera)
      this.frames++
      if (t - this.fpsT >= 1) {
        this.fps = this.frames / (t - this.fpsT)
        this.frames = 0
        this.fpsT = t
        ;(window as unknown as { __exploreFps?: number[] }).__exploreFps = [
          ...((window as unknown as { __exploreFps?: number[] }).__exploreFps ?? []).slice(-119), Math.round(this.fps * 10) / 10,
        ]
      }
      this.cb.onFrame?.(this)
    }
    this.clock.connect(document)
    loop()
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.raf)
    this.controls.dispose()
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.geometry) m.geometry.dispose()
      const mat = m.material as (THREE.Material & { map?: THREE.Texture | null }) | (THREE.Material & { map?: THREE.Texture | null })[] | undefined
      for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) { x.map?.dispose(); x.dispose() }
    })
    this.clock.dispose()
    figureMats.clear()
    this.draco.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss() // repeated visits must not pile up WebGL contexts
  }
}
