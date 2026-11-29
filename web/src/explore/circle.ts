// The compact Rajwada circle (B8 SCENE lane): the three.js world behind RajwadaScene. One GLB holds the palace, the
// square, the shopfronts, carts, trees, lamps, the soft edge and the one stall (blender/rajwada_circle.py); its empties
// carry the layout (at_* points, ob_* round obstacles). The hero, the owner and the five citizens are fal-made rigs
// (blender/prep_people.py). Units are metres; three.js is x east, z south. No pins, counts or complaint props here.
import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader, DRACO_GLTF_CONFIG } from 'three/addons/loaders/DRACOLoader.js'
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js'

export type Near = 'story' | 'stall' | null
type Mode = 'arrival' | 'free' | 'talk' | 'story' | 'guide' | 'mission'

export interface WorldEvents {
  onProgress: (fraction: number) => void
  onNear: (near: Near) => void
  /** The hero stepped into the marker and lifted his phone: show the title card. */
  onMission: () => void
  onArrived: () => void
  /** Every frame, with the world's own clock (seconds): the scene's timers and the recorder's reel run on it. */
  onFrame?: (t: number) => void
}

/** The painted faces: the stall's signboard and menu board (from stall.json, drawn by RajwadaScene). */
export interface Paint { sign: HTMLCanvasElement; menu: HTMLCanvasElement; mission: HTMLCanvasElement }

const BASE = '/3d/'
const CITIZENS = ['asha', 'ramesh', 'neha', 'vikram', 'kamla']
const FOG = new THREE.Color('#3b2c4e')
const WALK = 1.9
const HERO_R = 0.35

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const damp = (k: number, dt: number) => 1 - Math.exp(-k * dt)

/** Strip the root bone's travel from a walk clip, so the controller (not the clip) moves the character. */
function inPlace(clip: THREE.AnimationClip): THREE.AnimationClip {
  const c = clip.clone()
  const pos = c.tracks.find((t) => t.name.endsWith('.position') && /hip|pelvis|root/i.test(t.name)) ?? c.tracks.find((t) => t.name.endsWith('.position'))
  if (pos) {
    const v = pos.values
    for (let i = 0; i < v.length; i += 3) { v[i] = v[0]; v[i + 2] = v[2] }
  }
  return c
}

function radial(inner: string, outer: string, size = 128) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gr.addColorStop(0, inner)
  gr.addColorStop(1, outer)
  g.fillStyle = gr
  g.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(c)
}

class Rig {
  mixer: THREE.AnimationMixer
  actions: Record<string, THREE.AnimationAction> = {}
  state = ''
  constructor(readonly obj: THREE.Object3D, clips: THREE.AnimationClip[], walkInPlace = true) {
    this.mixer = new THREE.AnimationMixer(obj)
    for (const c of clips) this.actions[c.name] = this.mixer.clipAction(walkInPlace && c.name === 'walk' ? inPlace(c) : c)
    obj.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.frustumCulled = false })
  }
  play(name: string, fade = 0.35, once = false) {
    const to = this.actions[name]
    if (!to || name === this.state) return
    const from = this.actions[this.state]
    to.reset()
    to.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity)
    to.clampWhenFinished = once
    to.fadeIn(fade).play()
    from?.fadeOut(fade)
    this.state = name
  }
}

export class RajwadaWorld {
  readonly renderer: THREE.WebGLRenderer
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.2, 600)
  fps = 0
  manual = false
  mode: Mode = 'arrival'
  private loader: GLTFLoader
  private draco = new DRACOLoader().setDecoderPath(DRACO_GLTF_CONFIG)
  private at = new Map<string, THREE.Object3D>()
  private obstacles: { p: THREE.Vector3; r: number }[] = []
  private center = new THREE.Vector3()
  private walkR = 19
  private hero = new THREE.Group()
  private heroRig?: Rig
  private heroYaw = 0
  private owner?: Rig
  private crowd: Rig[] = []
  private walkers: { rig: Rig; a: number; r: number; v: number }[] = []
  private auto?: { obj: THREE.Object3D; curve: THREE.CatmullRomCurve3; len: number; s: number; stop: number; t: number }
  private marker = new THREE.Group()
  private glows: THREE.Sprite[] = []
  private keys = new Set<string>()
  private goal?: THREE.Vector3
  private goalRing?: THREE.Mesh
  private input = false
  private near: Near = null
  private inMarker = false
  private modeT = 0
  private camYaw = 0
  private camPitch = 0.2
  private camDist = 3.5
  private camPos = new THREE.Vector3()
  private camLook = new THREE.Vector3()
  private dragT = -10
  private drag?: { x: number; y: number; t: number; moved: boolean }
  private timer = new THREE.Timer()
  private raf = 0
  private running = false
  private time = 0
  private frames = 0
  private fpsT = 0
  private disposed = false

  constructor(readonly canvas: HTMLCanvasElement, readonly ev: WorldEvents, private paint: Paint, embedded: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, embedded ? 1.25 : 1.5))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.scene.fog = new THREE.Fog(FOG, 26, 95)
    this.loader = new GLTFLoader().setDRACOLoader(this.draco)
    this.scene.add(new THREE.HemisphereLight('#7565a8', '#3a2820', 0.95))
    const key = new THREE.DirectionalLight('#ffb070', 0.75) // the palace's floodlights, from the south, low
    key.position.set(-10, 14, 30)
    const rim = new THREE.DirectionalLight('#8f9cff', 0.45) // cool sky light from the north
    rim.position.set(8, 20, -40)
    this.scene.add(key, rim, this.hero, this.marker)
    this.sky()
    this.bindPointer(embedded)
    this.resize()
  }

  private gltf(url: string, onP?: (f: number) => void): Promise<GLTF> {
    return new Promise((res, rej) => this.loader.load(BASE + url, res, (e) => onP?.(e.total ? e.loaded / e.total : 0), rej))
  }

  async load() {
    const f = [0, 0, 0]
    const tick = (i: number) => (x: number) => { f[i] = x; this.ev.onProgress((f[0] * 0.5 + f[1] * 0.45 + f[2] * 0.05)) }
    const [circle, hero, auto] = await Promise.all([this.gltf('rajwada_circle.glb', tick(0)), this.gltf('hero.glb', tick(1)), this.gltf('auto.glb', tick(2))])
    if (this.disposed) return
    this.buildCircle(circle)
    this.hero.add(hero.scene, this.blob(0.55))
    this.heroRig = new Rig(hero.scene, hero.animations)
    this.heroRig.play('idle', 0)
    this.buildAuto(auto)
    this.buildMarker()
    this.startArrival()
    this.ev.onProgress(1)
    // the people come in after the place is up
    this.gltf('owner.glb').then((g) => this.placeOwner(g)).catch((e) => console.warn('owner', e))
    Promise.all(CITIZENS.map((n) => this.gltf(`citizen_${n}.glb`).catch(() => undefined))).then((gs) => this.placeCrowd(gs.filter((g): g is GLTF => !!g)))
  }

  // ---- the place

  private buildCircle(g: GLTF) {
    const paving = new THREE.TextureLoader().load(`${BASE}tex/paving.jpg`)
    paving.colorSpace = THREE.SRGBColorSpace
    paving.wrapS = paving.wrapT = THREE.RepeatWrapping
    paving.repeat.set(1 / 3.2, 1 / 3.2)
    paving.anisotropy = 8
    const lit = new THREE.MeshLambertMaterial({ vertexColors: true })
    const leaf = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: new THREE.Color('#0b120c') })
    const glow = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.5, 1.5, 1.5), fog: false })
    const palaceGlow = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.1, 0.98, 0.86), fog: false }) // warm amber, not white
    const canvasMat = (c: HTMLCanvasElement) => {
      const t = new THREE.CanvasTexture(c)
      t.flipY = false // glTF UVs start at the top left
      this.painted.push(t)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      return new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(0.92, 0.92, 0.92) })
    }
    g.scene.updateMatrixWorld(true)
    g.scene.traverse((o) => {
      if (/^(at|ob)_/.test(o.name)) {
        const p = o.getWorldPosition(new THREE.Vector3())
        if (o.name.startsWith('ob_')) this.obstacles.push({ p, r: Number(o.userData.r) || 0.5 })
        else this.at.set(o.name, o)
        return
      }
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      const old = m.material as THREE.MeshStandardMaterial
      const n = m.name
      if (n.startsWith('palace_glow')) m.material = palaceGlow
      else if (n.startsWith('palace')) m.material = this.palaceMaterial(n)
      else if (n.startsWith('ground')) m.material = new THREE.MeshLambertMaterial({ map: paving, vertexColors: true })
      else if (n === 'stall_sign') m.material = canvasMat(this.paint.sign)
      else if (n === 'stall_menu') m.material = canvasMat(this.paint.menu)
      else if (/glow/.test(n)) m.material = glow
      else if (n.startsWith('foliage')) m.material = leaf
      else m.material = lit
      if (m.material !== old) old.dispose()
      m.matrixAutoUpdate = false
    })
    this.scene.add(g.scene)
    const c = this.at.get('at_center')!
    this.center.copy(c.getWorldPosition(new THREE.Vector3()))
    this.walkR = Number(c.userData.r) || 19
    // lamps: a warm light each (the pools on the paving) and a soft halo
    const halo = new THREE.SpriteMaterial({ map: radial('rgba(255,200,130,0.85)', 'rgba(255,170,90,0)'), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    for (const [name, o] of this.at) {
      if (!name.startsWith('at_lamp_')) continue
      const p = o.getWorldPosition(new THREE.Vector3())
      const l = new THREE.PointLight('#ffc37e', 30, 13, 1.7)
      l.position.copy(p)
      const s = new THREE.Sprite(halo)
      s.position.copy(p)
      s.scale.setScalar(1.9)
      this.scene.add(l, s)
      this.glows.push(s)
    }
    const st = this.pos('at_stall'), face = this.fwd(this.at.get('at_stall')!.userData.yaw)
    const sl = new THREE.PointLight('#ffd49a', 14, 9, 1.5)
    sl.position.copy(st).addScaledVector(face, 1.3).setY(2.3)
    this.scene.add(sl)
  }

  /** B9: the rebuilt palace (blender/rajwada_palace.py), its fal-made textures by mesh name: tiling stone, plaster and
   *  wood (UVs in metres), and one elevation per quad for the windows, the gate and the gallery over it. Drawn unlit,
   *  lit by its vertex colours, and re-graded for dusk: warm floodlight at its foot fading to mauve at the top. */
  private palaceTex = new Map<string, THREE.Texture>()
  private baseFov = 50
  private palaceMaterial(name: string) {
    const kind = (/^palace_(stone|plaster|wood|window|door|gallery)/.exec(name) ?? [])[1]
    const TILE: Record<string, [number, number, boolean]> = { stone: [3.2, 3.2, false], plaster: [4.5, 2.25, true], wood: [2.4, 2.4, false] }
    let map: THREE.Texture | null = null
    if (kind) {
      map = this.palaceTex.get(kind) ?? null
      if (!map) {
        map = new THREE.TextureLoader().load(`${BASE}tex/rj_${kind}.webp`)
        map.colorSpace = THREE.SRGBColorSpace
        map.flipY = false // glTF UVs
        map.anisotropy = 8
        const t = TILE[kind]
        if (t) {
          map.wrapS = map.wrapT = t[2] ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping
          map.repeat.set(1 / t[0], 1 / t[1])
        }
        this.palaceTex.set(kind, map)
      }
    }
    const m = new THREE.MeshBasicMaterial({ map, vertexColors: true, side: kind && !TILE[kind] ? THREE.FrontSide : THREE.DoubleSide })
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vH;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = (modelMatrix * vec4(position, 1.0)).y;')
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vH;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float k = smoothstep(0.0, 31.0, vH);
          diffuseColor.rgb *= mix(vec3(1.06, 0.80, 0.60), vec3(0.50, 0.44, 0.64), k);`)
    }
    return m
  }

  private sky() {
    const geo = new THREE.SphereGeometry(400, 32, 16)
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { fog: { value: FOG }, top: { value: new THREE.Color('#110b24') }, mid: { value: new THREE.Color('#2c1f47') }, warm: { value: new THREE.Color('#b7664f') } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 fog, top, mid, warm; varying vec3 vP;
        void main(){
          float h = clamp(vP.y, -0.2, 1.0);
          vec3 c = mix(fog, mid, smoothstep(0.0, 0.2, h));
          c = mix(c, top, smoothstep(0.2, 0.8, h));
          float west = max(0.0, dot(normalize(vP.xz), vec2(-0.8, 0.6)));
          c = mix(c, warm, pow(west, 2.5) * (1.0 - smoothstep(0.0, 0.25, h)) * step(-0.02, h) * 0.75);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    })
    this.scene.add(new THREE.Mesh(geo, mat))
    const pts: number[] = []
    for (let i = 0; i < 260; i++) {
      const a = Math.random() * Math.PI * 2, y = 0.25 + Math.random() * 0.75, r = Math.sqrt(1 - y * y)
      pts.push(Math.cos(a) * r * 380, y * 380, Math.sin(a) * r * 380)
    }
    const sg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    this.scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#f4e9ff', size: 1.4, sizeAttenuation: false, transparent: true, opacity: 0.7, fog: false })))
  }

  private blob(r: number) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: radial('rgba(10,6,18,0.55)', 'rgba(10,6,18,0)', 64), transparent: true, depthWrite: false }))
    m.rotation.x = -Math.PI / 2
    m.position.y = 0.03
    return m
  }

  private pos(name: string) { return this.at.get(name)!.getWorldPosition(new THREE.Vector3()) }
  private fwd(yaw: number) { return new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)) }

  private buildMarker() {
    const p = this.pos('at_marker'), r = Number(this.at.get('at_marker')!.userData.r) || 1.25
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { t: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float t; varying vec2 vUv;
        void main(){ float a = pow(1.0 - vUv.y, 1.7) * (0.55 + 0.12 * sin(t * 2.2));
          gl_FragColor = vec4(vec3(1.0, 0.78, 0.22) * a, a); }`,
    })
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 2.4, 40, 1, true), mat)
    cyl.position.y = 1.2
    const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.92, r * 1.04, 48), new THREE.MeshBasicMaterial({ color: '#ffd04a', transparent: true, opacity: 0.85, depthWrite: false }))
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.04
    const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ map: radial('rgba(255,205,80,0.5)', 'rgba(255,190,60,0.05)', 64), transparent: true, depthWrite: false }))
    disc.rotation.x = -Math.PI / 2
    disc.position.y = 0.035
    const t = new THREE.CanvasTexture(this.paint.mission)
    t.colorSpace = THREE.SRGBColorSpace
    this.painted.push(t)
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, fog: false, transparent: true }))
    label.scale.set(2.2, 2.2 * (this.paint.mission.height / this.paint.mission.width), 1)
    label.position.y = 3.1
    label.userData.bob = 3.1
    this.marker.add(cyl, ring, disc, label)
    this.marker.position.copy(p)
    this.marker.userData = { mat, r, label }
  }

  private buildAuto(g: GLTF) {
    g.scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(0.62, 0.56, 0.62), side: THREE.DoubleSide })
    })
    const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(255,240,200,0.95)', 'rgba(255,230,180,0)'), blending: THREE.AdditiveBlending, depthWrite: false }))
    head.position.set(0, 0.8, -1.4)
    head.scale.setScalar(1.1)
    g.scene.add(head, this.blob(1.5))
    const pts: THREE.Vector3[] = []
    for (let i = 0; this.at.has(`at_auto_${i}`); i++) pts.push(this.pos(`at_auto_${i}`))
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    const len = curve.getLength()
    const stopP = this.pos('at_auto_stop')
    let stop = 0, best = Infinity
    for (let i = 0; i <= 400; i++) {
      const d = curve.getPointAt(i / 400).distanceTo(stopP)
      if (d < best) { best = d; stop = (i / 400) * len }
    }
    this.auto = { obj: g.scene, curve, len, s: Math.max(0, stop - 40), stop, t: 0 }
    this.scene.add(g.scene)
    this.placeAuto()
  }

  private placeAuto() {
    const a = this.auto!
    const u = Math.min(1, a.s / a.len)
    const p = a.curve.getPointAt(u), tan = a.curve.getTangentAt(u)
    a.obj.position.copy(p)
    a.obj.position.y = Math.abs(Math.sin(a.s * 1.9)) * 0.02
    a.obj.rotation.y = Math.atan2(-tan.x, -tan.z) // the model's nose is -z
  }

  private placeOwner(g: GLTF) {
    if (this.disposed) return
    const o = this.at.get('at_owner')!
    g.scene.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { const old = m.material as THREE.MeshStandardMaterial; m.material = new THREE.MeshLambertMaterial({ map: old.map }); old.dispose() } })
    g.scene.position.copy(o.getWorldPosition(new THREE.Vector3()))
    g.scene.rotation.y = Number(o.userData.yaw) || 0
    this.owner = new Rig(g.scene, g.animations)
    this.owner.play('idle', 0)
    this.scene.add(g.scene)
  }

  private placeCrowd(gs: GLTF[]) {
    if (this.disposed || !gs.length) return
    for (const g of gs) g.scene.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { const old = m.material as THREE.MeshStandardMaterial; m.material = new THREE.MeshLambertMaterial({ map: old.map }); old.dispose() } })
    const spots = [...this.at.entries()].filter(([n]) => n.startsWith('at_crowd_')).map(([, o]) => o)
    spots.forEach((o, i) => {
      const g = gs[i % gs.length]
      const obj = SkeletonUtils.clone(g.scene)
      obj.position.copy(o.getWorldPosition(new THREE.Vector3()))
      obj.rotation.y = Number(o.userData.yaw) || 0
      obj.add(this.blob(0.45))
      const rig = new Rig(obj, g.animations)
      const clip = rig.actions[o.userData.clip as string] ? (o.userData.clip as string) : 'idle'
      rig.play(clip, 0)
      rig.actions[clip].time = (i * 1.37) % rig.actions[clip].getClip().duration
      rig.actions[clip].timeScale = 0.85 + (i % 3) * 0.1
      this.scene.add(obj)
      this.crowd.push(rig)
    })
    for (let k = 0; k < 2; k++) { // two people strolling round the chabutra, calmly
      const g = gs[(k + 2) % gs.length]
      const obj = SkeletonUtils.clone(g.scene)
      obj.add(this.blob(0.45))
      const rig = new Rig(obj, g.animations)
      rig.play('walk', 0)
      rig.actions.walk.timeScale = 0.82
      this.scene.add(obj)
      this.walkers.push({ rig, a: k * Math.PI, r: 5.0, v: (k ? -1 : 1) * 1.0 })
    }
  }

  // ---- input

  setInput(on: boolean) { this.input = on; if (!on) this.keys.clear() }
  key(code: string, down: boolean) { if (down) this.keys.add(code); else this.keys.delete(code) }

  private bindPointer(embedded: boolean) {
    const c = this.canvas
    c.addEventListener('pointerdown', (e) => {
      if (!this.input) return
      this.drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false }
      c.setPointerCapture(e.pointerId)
    })
    c.addEventListener('pointermove', (e) => {
      const d = this.drag
      if (!d) return
      const dx = e.clientX - d.x, dy = e.clientY - d.y
      if (!d.moved && Math.hypot(dx, dy) < 5) return
      d.moved = true
      d.x = e.clientX
      d.y = e.clientY
      this.camYaw -= dx * 0.0055
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.004, 0.02, 0.62)
      this.dragT = this.time
    })
    c.addEventListener('pointerup', (e) => {
      const d = this.drag
      this.drag = undefined
      if (!d || d.moved || this.mode !== 'free') return
      const r = c.getBoundingClientRect()
      const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      const ray = new THREE.Raycaster()
      ray.setFromCamera(ndc, this.camera)
      const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3())
      if (hit && hit.distanceTo(this.hero.position) < 40) this.walkTo(hit)
    })
    if (!embedded) c.addEventListener('wheel', (e) => {
      e.preventDefault()
      this.camDist = THREE.MathUtils.clamp(this.camDist * (1 + Math.sign(e.deltaY) * 0.08), 2.4, 7)
    }, { passive: false })
  }

  walkTo(p: THREE.Vector3) {
    const v = p.clone().sub(this.center).setY(0)
    if (v.length() > this.walkR - 0.6) v.setLength(this.walkR - 0.6)
    this.goal = this.center.clone().add(v)
    if (!this.goalRing) {
      this.goalRing = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.32, 32), new THREE.MeshBasicMaterial({ color: '#ffd04a', transparent: true, opacity: 0.9, depthWrite: false }))
      this.goalRing.rotation.x = -Math.PI / 2
      this.scene.add(this.goalRing)
    }
    this.goalRing.position.copy(this.goal).setY(0.05)
    this.goalRing.visible = true
  }

  /** Walk to a named spot (the reel and the click-to-talk). */
  walkToSpot(name: 'stall' | 'marker' | 'gate') {
    this.walkTo(this.pos(name === 'stall' ? 'at_talk' : name === 'marker' ? 'at_marker' : 'at_gate'))
  }

  // ---- story beats

  private startArrival() {
    this.mode = 'arrival'
    this.modeT = 0
    this.hero.visible = false
    const sp = this.pos('at_spawn')
    this.heroYaw = Number(this.at.get('at_spawn')!.userData.yaw) || 0
    this.hero.position.copy(sp)
    this.hero.rotation.y = this.heroYaw
    this.camYaw = this.heroYaw
    this.camPos.set(this.center.x + 3, 3.6, this.center.z + 6.5)
    this.camLook.copy(this.auto!.obj.position).setY(1.1)
  }

  skipArrival() {
    const a = this.auto
    if (this.mode !== 'arrival' || !a) return
    a.s = a.stop
    a.t = 1.4
    this.stepOut()
  }

  private stepOut() {
    if (this.hero.visible) return
    this.hero.visible = true
    this.heroRig?.play('wave', 0.2, true)
    this.modeT = 0
  }

  setTalk(open: boolean) {
    if (open && this.mode === 'free') {
      this.mode = 'talk'
      this.goal = undefined
      if (this.goalRing) this.goalRing.visible = false
      this.owner?.play('talk')
    } else if (!open && this.mode === 'talk') {
      this.mode = 'free'
      this.owner?.play('idle')
    }
    this.modeT = 0
  }

  setStory(open: boolean) {
    if (open && this.mode === 'free') { this.mode = 'story'; this.goal = undefined }
    else if (!open && this.mode === 'story') this.mode = 'free'
    this.modeT = 0
  }

  /** The hero's phone (Saathi as a tour guide): he stops, turns to the palace and lifts his phone; the camera frames
   *  him on the left with Rajwada beyond. Asked during the arrival, it opens once he has stepped out. */
  setGuide(open: boolean) {
    if (open && this.mode === 'arrival') { this.guidePending = true; return }
    if (open && this.mode === 'free') {
      this.mode = 'guide'
      this.goal = undefined
      if (this.goalRing) this.goalRing.visible = false
      this.heroRig?.play('phone', 0.35)
    } else if (!open) {
      this.guidePending = false
      if (this.mode === 'guide') { this.mode = 'free'; this.heroRig?.play('idle', 0.35) }
    }
    this.modeT = 0
  }
  /** A question was asked: a small nod of the camera toward the palace. */
  guideAsk() { if (this.mode === 'guide') this.guideNudge = this.time }
  private guidePending = false
  private guideNudge = -10

  /** The title card was dismissed: the hero puts his phone away and the walk goes on. */
  endMission() {
    if (this.mode !== 'mission') return
    this.mode = 'free'
    this.heroRig?.play('idle')
  }

  // ---- the frame

  private step(dt: number) {
    this.time += dt
    this.modeT += dt
    const hero = this.hero.position
    const k = this.input ? this.keys : new Set<string>()
    let moving = false
    if (this.mode === 'arrival') this.stepArrival(dt)
    if (this.mode === 'free') {
      const f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0)
      const r = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0)
      const dir = new THREE.Vector3()
      if (f || r) {
        this.goal = undefined
        if (this.goalRing) this.goalRing.visible = false
        const d = this.fwd(this.camYaw), right = new THREE.Vector3(-d.z, 0, d.x)
        dir.addScaledVector(d, f).addScaledVector(right, r).normalize()
      } else if (this.goal) {
        dir.subVectors(this.goal, hero).setY(0)
        if (dir.length() < 0.25) { this.goal = undefined; if (this.goalRing) this.goalRing.visible = false; dir.set(0, 0, 0) }
        else this.steer(dir.normalize())
      }
      if (dir.lengthSq() > 0) {
        moving = true
        const before = hero.clone()
        hero.addScaledVector(dir, WALK * dt)
        this.collide(hero)
        // a goal that cannot be reached (walled in for a moment) is dropped after half a second, not at the first bump
        this.stuckT = this.goal && hero.distanceTo(before) < WALK * dt * 0.25 ? this.stuckT + dt : 0
        if (this.stuckT > 0.5) { this.goal = undefined; this.stuckT = 0; if (this.goalRing) this.goalRing.visible = false }
        this.heroYaw += wrap(Math.atan2(dir.x, dir.z) - this.heroYaw) * damp(10, dt)
        // the camera drifts back behind the hero while he walks (not while he walks toward it, nor just after a drag)
        const diff = wrap(this.heroYaw - this.camYaw)
        if (this.time - this.dragT > 1.2 && Math.abs(diff) < 2.2) this.camYaw += diff * damp(1.1, dt)
      }
      this.heroRig?.play(moving ? 'walk' : 'idle', 0.25)
      if (this.heroRig?.actions.walk) this.heroRig.actions.walk.timeScale = 1.3
      this.checkZones()
    } else if (this.mode === 'guide') {
      const g = this.palaceLook()
      this.heroYaw += wrap(Math.atan2(g.x - hero.x, g.z - hero.z) - this.heroYaw) * damp(4, dt)
      this.heroRig?.play('phone', 0.35)
    } else if (this.mode === 'talk' || this.mode === 'story') {
      // at the stall he steps up to the counter first, then faces the owner; at the gate he looks up at it
      const spot = this.mode === 'talk' ? this.pos('at_talk') : undefined
      const to = spot ? spot.clone().sub(hero).setY(0) : new THREE.Vector3()
      if (spot && to.length() > 0.12) {
        hero.addScaledVector(to.normalize(), Math.min(WALK * dt, to.length()))
        this.heroYaw += wrap(Math.atan2(to.x, to.z) - this.heroYaw) * damp(10, dt)
        this.heroRig?.play('walk', 0.25)
      } else {
        const at = this.mode === 'talk' ? this.pos('at_owner') : new THREE.Vector3(hero.x * 0.6, 0, -30)
        this.heroYaw += wrap(Math.atan2(at.x - hero.x, at.z - hero.z) - this.heroYaw) * damp(6, dt)
        this.heroRig?.play('idle')
      }
    }
    this.hero.rotation.y = this.heroYaw
    this.stepCamera(dt)
    // ambient life
    this.heroRig?.mixer.update(dt)
    this.owner?.mixer.update(dt)
    for (const c of this.crowd) c.mixer.update(dt)
    for (const w of this.walkers) {
      w.a += (w.v / w.r) * dt
      w.rig.obj.position.set(this.center.x + Math.cos(w.a) * w.r, 0, this.center.z + Math.sin(w.a) * w.r)
      w.rig.obj.rotation.y = Math.atan2(-Math.sin(w.a) * Math.sign(w.v), Math.cos(w.a) * Math.sign(w.v))
      w.rig.mixer.update(dt)
    }
    const m = this.marker.userData as { mat: THREE.ShaderMaterial; label: THREE.Sprite }
    if (m.mat) { m.mat.uniforms.t.value = this.time; m.label.position.y = 3.1 + Math.sin(this.time * 1.6) * 0.12 }
    this.ev.onFrame?.(this.time)
  }

  private stepArrival(dt: number) {
    const a = this.auto!
    if (!this.hero.visible) {
      const left = a.stop - a.s
      a.s = Math.min(a.stop, a.s + 11 * Math.min(1, 0.07 + left / 10) * dt)
      if (left < 0.02) { a.t += dt; if (a.t > 0.5) this.stepOut() }
    } else {
      a.t += dt
      if (a.t > 2.0) a.s += Math.min(8, (a.t - 2.0) * 3.2) * dt // it pulls away along the palace front
      if (this.modeT > 1.6 && this.heroRig?.state === 'wave') this.heroRig.play('idle', 0.4)
      if (this.modeT > 2.2) {
        this.mode = 'free'
        this.ev.onArrived()
        if (this.guidePending) { this.guidePending = false; this.setGuide(true) }
      }
    }
    if (a.s < a.len) this.placeAuto()
    else a.obj.visible = false
  }

  /** Free mode keeps going after arrival: the auto leaves on its own. */
  private stepAutoAway(dt: number) {
    const a = this.auto
    if (!a || this.mode === 'arrival' || !a.obj.visible) return
    a.t += dt
    a.s += Math.min(8, Math.max(0, a.t - 2.0) * 3.2) * dt
    if (a.s < a.len) this.placeAuto()
    else a.obj.visible = false
  }

  /** Click-to-walk goes round what is in the way (stalls, the platform, people) instead of stopping at it, and round
   *  the mission marker too unless the marker is where you clicked. */
  private steer(dir: THREE.Vector3) {
    const p = this.hero.position
    const perp = new THREE.Vector3(dir.z, 0, -dir.x)
    const push = new THREE.Vector3()
    const mk = { p: this.marker.position, r: (this.marker.userData as { r: number }).r + 0.3 }
    const avoid = this.goal && this.goal.distanceTo(mk.p) > mk.r ? [...this.obstacles, mk] : this.obstacles
    for (const o of avoid) {
      const to = new THREE.Vector3(o.p.x - p.x, 0, o.p.z - p.z)
      const d = to.length(), clear = o.r + HERO_R + 0.35
      if (to.dot(dir) <= 0 || d > clear + 2.2) continue
      const lat = to.dot(perp)
      if (Math.abs(lat) > clear) continue
      push.addScaledVector(perp, (lat > 0 ? -1 : 1) * (1 - Math.max(0, d - clear) / 2.2) * 1.8)
    }
    dir.add(push).normalize()
  }

  private collide(p: THREE.Vector3) {
    for (const o of this.obstacles) {
      const dx = p.x - o.p.x, dz = p.z - o.p.z, d = Math.hypot(dx, dz), min = o.r + HERO_R
      if (d < min && d > 1e-4) { p.x = o.p.x + (dx / d) * min; p.z = o.p.z + (dz / d) * min }
    }
    for (const w of this.walkers) {
      const q = w.rig.obj.position, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz)
      if (d < 0.8 && d > 1e-4) { p.x = q.x + (dx / d) * 0.8; p.z = q.z + (dz / d) * 0.8 }
    }
    const v = p.clone().sub(this.center).setY(0)
    if (v.length() > this.walkR) p.copy(this.center).add(v.setLength(this.walkR)).setY(0)
  }

  private checkZones() {
    const p = this.hero.position
    const gate = this.at.get('at_gate')!
    let near: Near = null
    if (p.distanceTo(this.pos('at_talk')) < 2.3) near = 'stall'
    else if (p.distanceTo(gate.getWorldPosition(new THREE.Vector3())) < (Number(gate.userData.r) || 4.5)) near = 'story'
    if (near !== this.near) {
      if (near === 'stall' && this.owner && this.owner.state === 'idle') { this.owner.play('wave', 0.3, true); this.waveBack = this.time + 3.6 }
      this.near = near
      this.ev.onNear(near)
    }
    if (this.waveBack && this.time > this.waveBack && this.owner?.state === 'wave') { this.owner.play('idle'); this.waveBack = 0 }
    const mk = this.marker.userData as { r: number }
    const inside = p.distanceTo(this.marker.position) < mk.r * 0.9
    if (inside && !this.inMarker) {
      this.mode = 'mission'
      this.modeT = 0
      this.goal = undefined
      if (this.goalRing) this.goalRing.visible = false
      this.heroRig?.play('phone', 0.3)
      if (this.near) { this.near = null; this.ev.onNear(null) }
      this.missionAt = this.time + 1.5
    }
    this.inMarker = inside
  }
  private waveBack = 0
  private stuckT = 0
  private missionAt = 0
  private painted: THREE.Texture[] = []

  /** The canvases were drawn again (the web fonts arrived): upload them. */
  repaint() { for (const t of this.painted) t.needsUpdate = true }

  private stepCamera(dt: number) {
    const h = this.hero.position
    const want = new THREE.Vector3(), look = new THREE.Vector3()
    if (this.mode === 'arrival') {
      const a = this.auto!.obj.position
      if (!this.hero.visible) {
        // B9: Rajwada first. From the north-east of the square (clear of the peepal tree), a slow dolly with the whole
        // palace in frame; as the auto pulls up at the gap, the view eases round to it.
        const u = THREE.MathUtils.smootherstep(Math.min(1, this.modeT / 6), 0, 1)
        const left = this.auto!.stop - this.auto!.s
        const w = 1 - THREE.MathUtils.smoothstep(left, 3, 16)
        const c = this.center, tall = this.camera.aspect < 1
        want.set(c.x + 12.5 + u * 1.5, 5.2 - u * 1.4, c.z - 15.5 + u * 3)
        if (tall) want.set(c.x + 11 + u * 1.5, 4.4 - u * 1.0, c.z - 17 + u * 3)
        const palace = new THREE.Vector3(-1.5, tall ? 13 : 13.5, this.gateZ())
        look.copy(palace).lerp(new THREE.Vector3(a.x, 1.4, a.z), w)
      } else {
        this.chase(want, look, 4.2)
      }
    } else if (this.mode === 'talk') {
      // a two-shot from the square, from the side away from the menu easel: the owner over the counter, the hero
      // in the right half of the frame (the panel sits on the left)
      const st = this.pos('at_stall'), f = this.fwd(Number(this.at.get('at_stall')!.userData.yaw) || 0)
      const away = new THREE.Vector3(f.z, 0, -f.x) // the stall's left as you face it
      if (this.camera.aspect < 1) { // a tall frame (the phone loop): the panel takes the bottom, so the pair sits high
        want.copy(st).addScaledVector(f, 6.4).addScaledVector(away, 1.2).setY(2.9)
        look.copy(st).addScaledVector(f, 1.6).addScaledVector(away, -0.3).setY(0.15)
      } else {
        want.copy(st).addScaledVector(f, 5.5).addScaledVector(away, 2.4).setY(2.15)
        look.copy(st).addScaledVector(f, 1.2).addScaledVector(away, -1.15).setY(1.6)
      }
    } else if (this.mode === 'story') {
      // a slow crane back and up from behind the hero, from the gate's door to its top
      const u = THREE.MathUtils.smootherstep(Math.min(1, this.modeT / 12), 0, 1)
      want.set(h.x * 0.85 + 0.8, 1.5 + u * 3.0, h.z - 3.6 - u * 5.4)
      look.set(h.x * 0.4, 4 + u * 9, -33.6)
    } else if (this.mode === 'guide') {
      // over the hero's right shoulder toward the palace: he stands in the left third, Rajwada fills the rest (the
      // phone panel takes the right edge); a question nudges the view up the facade a little
      const g = this.palaceLook(), f = g.clone().sub(h).setY(0).normalize(), right = new THREE.Vector3(-f.z, 0, f.x)
      const nod = Math.max(0, 1 - Math.abs(this.time - this.guideNudge - 1.2) / 1.2)
      want.copy(h).addScaledVector(f, -5.2).addScaledVector(right, 1.5).setY(1.85)
      look.copy(g).addScaledVector(right, 5).setY(8.5 + nod * 1.2)
    } else if (this.mode === 'mission') {
      const f = this.fwd(this.heroYaw), right = new THREE.Vector3(-f.z, 0, f.x)
      want.copy(h).addScaledVector(f, 2.3).addScaledVector(right, -0.9).setY(1.65)
      look.copy(h).setY(1.5)
      if (this.missionAt && this.time >= this.missionAt) { this.missionAt = 0; this.ev.onMission() }
    } else {
      this.chase(want, look, this.camDist)
    }
    const wide = (this.mode === 'arrival' && !this.hero.visible) || this.mode === 'guide' ? 8 : 0
    const fov = this.baseFov + wide
    if (Math.abs(this.camera.fov - fov) > 0.01) {
      this.camera.fov += (fov - this.camera.fov) * damp(2.2, dt)
      this.camera.updateProjectionMatrix()
    }
    const k = this.mode === 'free' ? 7 : 2.4
    this.camPos.lerp(want, damp(k, dt))
    this.camLook.lerp(look, damp(k * 1.4, dt))
    this.camera.position.copy(this.camPos)
    this.camera.lookAt(this.camLook)
  }

  /** The palace's front (three.js z): the story spot in front of the gate, 4.8 m on. */
  private gateZ() { return this.at.get('at_gate')!.getWorldPosition(new THREE.Vector3()).z + 4.8 }
  /** The point the hero faces in guide mode: the palace's gate, at his own x within the gate block. */
  private palaceLook() {
    return new THREE.Vector3(THREE.MathUtils.clamp(this.hero.position.x * 0.5, -8, 8), 0, this.gateZ())
  }

  /** Behind the hero's right shoulder. */
  private chase(want: THREE.Vector3, look: THREE.Vector3, dist: number) {
    const d = this.fwd(this.camYaw), right = new THREE.Vector3(-d.z, 0, d.x)
    const head = this.hero.position.clone().setY(1.42).addScaledVector(right, 0.42)
    want.copy(head).addScaledVector(d, -dist * Math.cos(this.camPitch)).setY(head.y + dist * Math.sin(this.camPitch) + 0.15)
    look.copy(head).addScaledVector(d, 2.0).setY(1.32)
    // B9: facing Rajwada, the view tilts up a little, so more of the palace is in frame
    const toP = new THREE.Vector3(0, 0, this.gateZ()).sub(this.hero.position).setY(0).normalize()
    const face = Math.max(0, d.dot(toP)) ** 2
    look.y += 0.8 * face
    want.y -= 0.1 * face
  }

  // ---- loop

  resize() {
    const w = this.canvas.clientWidth || 960, h = this.canvas.clientHeight || 540
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.baseFov = w / h < 1 ? 62 : 50
    this.camera.fov = this.baseFov + (this.mode === 'arrival' || this.mode === 'guide' ? 8 : 0)
    this.camera.updateProjectionMatrix()
  }

  private frame(dt: number) {
    this.step(dt)
    this.stepAutoAway(this.mode === 'arrival' ? 0 : dt)
    this.renderer.render(this.scene, this.camera)
    this.frames++
    if (this.time - this.fpsT >= 1) { this.fps = this.frames / (this.time - this.fpsT); this.frames = 0; this.fpsT = this.time }
  }

  /** Render only while the scene is on screen (the story page scrolls past it). */
  setRunning(on: boolean) {
    if (on === this.running || this.disposed || this.manual) return
    this.running = on
    if (!on) { cancelAnimationFrame(this.raf); return }
    this.timer.reset()
    const loop = (ts: number) => {
      if (!this.running || this.disposed) return
      this.raf = requestAnimationFrame(loop)
      this.timer.update(ts)
      this.frame(Math.min(0.05, this.timer.getDelta()))
    }
    this.raf = requestAnimationFrame(loop)
  }

  /** The recorder's clock: one fixed step, then a render (no requestAnimationFrame). */
  advance(dt: number) { this.manual = true; this.running = false; cancelAnimationFrame(this.raf); this.frame(dt) }

  stats() {
    const i = this.renderer.info
    return { fps: Math.round(this.fps * 10) / 10, calls: i.render.calls, triangles: i.render.triangles, mode: this.mode,
      people: this.crowd.length + this.walkers.length + (this.owner ? 1 : 0), time: Math.round(this.time * 100) / 100 }
  }

  dispose() {
    this.disposed = true
    this.running = false
    cancelAnimationFrame(this.raf)
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      const mat = m.material as (THREE.Material & { map?: THREE.Texture | null }) | undefined
      if (mat && !Array.isArray(mat)) { mat.map?.dispose(); mat.dispose() }
    })
    this.timer.dispose()
    this.draco.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }
}
