import * as T from '../vendor/three.min.js'
import { mark } from './mark.js'
import { kioskScreen, layer } from './draw.js'

const { PI, sin, cos, min, max } = Math
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v))
export const span = (v, a, b) => clamp((v - a) / (b - a))
export const ease = t => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(20160)

export function createStage(canvas, { mvps, worlds }) {
  const small = min(screen.width, screen.height) < 700
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  r.toneMapping = T.NoToneMapping
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 60); cam.position.z = 11
  const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = .42
  const key = new T.DirectionalLight('#fff6ea', 1.75); key.position.set(-4, 6, 7); scene.add(key)
  const rim = new T.DirectionalLight('#ffffff', 1); rim.position.set(6, -2, -3); scene.add(rim)
  const aniso = r.capabilities.getMaxAnisotropy()
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t }
  const loader = new T.TextureLoader()
  const pic = n => { const t = loader.load(`assets/img/${n}.webp`, () => { api.dirty = true }); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t }
  const std = (color, roughness = .5, metalness = 0, more) => new T.MeshStandardMaterial({ color, roughness, metalness, ...more })
  const api = { dirty: true }
  let W = 8, V = 6.3, tall = false

  // ---------- The mark: 24 glossy wedges ----------
  const tri = new T.Shape(), k = .93 / Math.sqrt(3)
  ;[0, 1, 2].forEach(i => tri[i ? 'lineTo' : 'moveTo'](cos(i * 2 * PI / 3) * k, sin(i * 2 * PI / 3) * k)); tri.closePath()
  const wedge = new T.ExtrudeGeometry(tri, { depth: .62, bevelEnabled: true, bevelSize: .035, bevelThickness: .045, bevelSegments: 3 }); wedge.translate(0, 0, -.31)
  const shards = new T.InstancedMesh(wedge, new T.MeshPhysicalMaterial({ roughness: .3, clearcoat: 1, clearcoatRoughness: .16 }), 24)
  shards.frustumCulled = false
  const bits = mark.map((m, i) => {
    shards.setColorAt(i, new T.Color(m.color))
    const a = Math.atan2(m.y, m.x) + (rnd() - .5) * .7, d = 3.2 + rnd() * 3.4
    return { m, z: (rnd() - .5) * .34, far: new T.Vector3(cos(a) * d * 1.25, sin(a) * d, -3 + rnd() * 11), spin: new T.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(9), wait: rnd() * .3, ph: rnd() * 6 }
  })
  const markG = new T.Group(); markG.add(shards); scene.add(markG)
  const dummy = new T.Object3D()
  function poseMark(out, time) {
    bits.forEach((b, i) => {
      const t = ease(span(out, b.wait * .5, .7 + b.wait)), hum = sin(time * .9 + b.ph) * .05 * (1 - t)
      dummy.position.set(b.m.x, b.m.y, b.z + hum).lerp(b.far, t)
      dummy.rotation.set(b.spin.x * t, b.spin.y * t, (b.m.dir > 0 ? 0 : PI) + b.spin.z * t)
      dummy.updateMatrix(); shards.setMatrixAt(i, dummy.matrix)
    })
    shards.instanceMatrix.needsUpdate = true
  }

  // ---------- The kiosk ----------
  const kiosk = new T.Group(); scene.add(kiosk)
  const parts = {}, part = (name, z, out, ...kids) => { const g = new T.Group(); g.userData = { z, out }; g.add(...kids); kiosk.add(g); parts[name] = g; return g }
  const at = (m, x, y, z = 0) => (m.position.set(x, y, z), m)
  const rbox = (w, h, d, rad, mat) => new T.Mesh(new T.RoundedBoxGeometry(w, h, d, 4, rad), mat)
  const rrect = (w, h, q, Kind = T.Shape, x = 0, y = 0) => { const s = new Kind(), a = x - w / 2, b = y - h / 2; s.moveTo(a + q, b); s.lineTo(a + w - q, b); s.absarc(a + w - q, b + q, q, -PI / 2, 0); s.lineTo(a + w, b + h - q); s.absarc(a + w - q, b + h - q, q, 0, PI / 2); s.lineTo(a + q, b + h); s.absarc(a + q, b + h - q, q, PI / 2, PI); s.lineTo(a, b + q); s.absarc(a + q, b + q, q, PI, 1.5 * PI); return s }
  const plate = (shape, depth, mat, bevel = .02) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 14 }); g.translate(0, 0, -depth / 2); return new T.Mesh(g, mat) }
  const shell = std('#f1efe8', .42), dark = std('#1b1c20', .5, .2), steel = std('#b9bcc0', .28, .9), redM = std('#d9161e', .38), gold = std('#ffb400', .35, .7), glassy = new T.MeshPhysicalMaterial({ color: '#08090b', roughness: .12, clearcoat: 1 })
  { // rear body: a tray, post and foot
    const ring = rrect(1.84, 2.7, .26); ring.holes.push(rrect(1.66, 2.52, .19, T.Path))
    const fins = [...Array(7)].map((_, i) => at(rbox(1.1, .05, .06, .02, dark), 0, .5 - i * .14, .1))
    part('body', -.2, -1.75, plate(ring, .52, shell), at(plate(rrect(1.7, 2.56, .2), .05, shell), 0, 0, -.24), ...fins,
      at(rbox(.62, 1.1, .34, .08, dark), 0, -1.86, -.05), at(rbox(1.5, .14, .95, .06, steel), 0, -2.42, .05))
  }
  { // controller board
    const kids = [plate(rrect(1.4, 2.1, .08), .04, std('#7c1017', .55, .1), .008)]
    ;[[-.3, .55, .5, .5], [.36, .72, .36, .28], [.36, .3, .36, .36], [-.36, -.2, .36, .5], [.2, -.35, .62, .3], [-.3, -.78, .5, .24]].forEach(([x, y, w, h]) => kids.push(at(rbox(w, h, .1, .015, dark), x, y, .07)))
    for (let i = 0; i < 9; i++) kids.push(at(new T.Mesh(new T.CylinderGeometry(.045, .045, .16, 14), steel), .05 + (i % 3) * .16, -.72 - (i / 3 | 0) * .13, .1)), kids[kids.length - 1].rotation.x = PI / 2
    for (let i = 0; i < 12; i++) kids.push(at(new T.Mesh(new T.BoxGeometry(.05, .1, .05), gold), -.52 + i * .095, 1.0, .05))
    for (let i = 0; i < 8; i++) kids.push(at(new T.Mesh(new T.BoxGeometry(.012 + rnd() * .02, .3 + rnd() * .7, .006), gold), -.6 + rnd() * 1.2, -.6 + rnd() * 1.3, .026))
    part('board', -.12, -.82, ...kids)
  }
  { // card reader and ticket printer
    const roll = new T.Mesh(new T.CylinderGeometry(.24, .24, .52, 40), std('#ffffff', .85)); roll.rotation.z = PI / 2
    const core = new T.Mesh(new T.CylinderGeometry(.07, .07, .56, 20), dark); core.rotation.z = PI / 2
    const waves = [.09, .16, .23].map(q => { const m = new T.Mesh(new T.TorusGeometry(q, .017, 8, 24, PI * .62), std('#fff', .4)); m.rotation.z = -PI * .31; m.position.set(-.47, -.86, .2); return m })
    part('reader', .02, .12, at(rbox(.66, .56, .3, .07, redM), -.4, -.86, .02), ...waves, at(rbox(.74, .4, .22, .05, steel), .42, -.98, 0), at(roll, .42, -.72, .05), at(core, .42, -.72, .05), at(rbox(1.62, .07, .1, .02, steel), 0, -.48, -.02))
  }
  { // display
    const face = new T.Mesh(new T.ShapeGeometry(rrect(1.28, 1.667, .07)), new T.MeshBasicMaterial({ map: tex(kioskScreen()), toneMapped: false }))
    const p = face.geometry.attributes.position, uv = face.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.28 + .5, p.getY(i) / 1.667 + .5)
    part('screen', .16, 1.0, at(plate(rrect(1.4, 1.76, .11), .07, dark), 0, .4, 0), at(face, 0, .4, .062))
  }
  { // front cover with real cut-outs, and the camera eye above it
    const f = rrect(1.84, 2.7, .26); f.holes.push(rrect(1.3, 1.68, .08, T.Path, 0, .4), rrect(.6, .46, .08, T.Path, -.4, -.86), rrect(.56, .07, .03, T.Path, .42, -.98))
    const slip = at(new T.Mesh(new T.PlaneGeometry(.46, .34), std('#fff', .8, 0, { side: T.DoubleSide })), .42, -1.13, .1); slip.rotation.x = .28
    part('cover', .28, 1.95, plate(f, .06, shell), slip)
    const lens = new T.Mesh(new T.CylinderGeometry(.13, .15, .16, 40), glassy), halo = new T.Mesh(new T.TorusGeometry(.2, .026, 14, 48), new T.MeshBasicMaterial({ color: '#ffd21a', toneMapped: false })); lens.rotation.x = PI / 2; lens.position.z = .12; halo.position.z = .1
    const eye = part('eye', .06, 2.45, rbox(.78, .5, .36, .16, redM), lens, halo); eye.userData.y = 1.66
    const neck = at(rbox(.3, .3, .2, .04, dark), 0, 1.42, 0); parts.body.add(neck)
  }
  function poseKiosk(p, enter, leave, time) {
    const open = ease(span(p, .19, .36)) * (1 - ease(span(p, .8, .95))), who = p < .2 ? '' : p < .36 ? 'screen' : p < .5 ? 'reader' : p < .64 ? 'eye' : p < .8 ? 'board' : ''
    for (const [n, g] of Object.entries(parts)) {
      const u = g.userData; u.up = mix(u.up ?? 0, n === who && open > .5 ? 1 : 0, .1)
      g.position.set(0, (u.y ?? 0) + (tall ? 0 : u.up * .28), u.z + u.out * open * (tall ? .8 : 1)); if (tall) g.position.y -= u.up * .4
    }
    const rise = ease(enter)
    kiosk.position.set(tall ? 0 : W * .2, (tall ? V * mix(.21, .17, open) : .3) - (1 - rise) * 7 + leave * 7, 0)
    kiosk.scale.setScalar(tall ? mix(min(.82, W / 4.4), min(.74, W / 4.9), open) : mix(1.02, .88, open))
    if (tall) kiosk.rotation.set(mix(.06, -1.05, open), mix(mix(-1.6, .3, rise) - span(p, 0, .2) * .5, .0, open), mix(0, -.42, open))
    else kiosk.rotation.set(mix(.04, .2, open), mix(mix(-2.4, -.45, rise) + span(p, 0, .19) * .75, mix(-.92, -1.12, span(p, .3, .8)), open) + span(p, .84, 1) * .35 + sin(time * .5) * .02, 0)
    return who
  }
  const spot = new T.Vector3(), off = { screen: [-.3, .6, .1], reader: [-.45, -.86, .2], eye: [0, 0, .25], board: [-.3, .55, .15] }
  api.pinpoint = name => { if (!off[name]) return null; spot.set(...off[name]); parts[name].localToWorld(spot).project(cam); return [(spot.x + 1) / 2 * innerWidth, (1 - spot.y) / 2 * canvas.clientHeight] }

  // ---------- Four layers of one screen ----------
  const stack = new T.Group(); scene.add(stack)
  const sheets = [0, 1, 2, 3].map(i => {
    const g = new T.Group(), edge = plate(rrect(4.0, 2.8, .14), .035, std(['#fffdf6', '#fff', '#2b2923', '#fffdf6'][i], .6), .012)
    const mat = new T.MeshStandardMaterial({ map: tex(layer(i)), roughness: .55, transparent: true })
    const geo = new T.ShapeGeometry(rrect(4.0, 2.8, .14), 14), p = geo.attributes.position, uv = geo.attributes.uv; for (let j = 0; j < p.count; j++) uv.setXY(j, p.getX(j) / 4 + .5, p.getY(j) / 2.8 + .5)
    g.add(edge, at(new T.Mesh(geo, mat), 0, 0, .034)); stack.add(g); return { g, up: 0 }
  })
  function poseStack(p, enter, leave) {
    const open = ease(span(p, .1, .3)) * (1 - ease(span(p, .8, .97))), who = p < .24 ? -1 : p < .42 ? 0 : p < .58 ? 1 : p < .74 ? 2 : 3
    sheets.forEach((s, i) => { s.up = mix(s.up, i === who ? open : 0, .1); s.g.position.set(-s.up * .95, s.up * -.55, (i - 1.5) * mix(.07, 1.12, open)) })
    const rise = ease(enter), S = tall ? min(.66, W / 6.6) : min(1.05, W / 9.4)
    stack.scale.setScalar(S * mix(1.12, .86, open))
    stack.position.set(tall ? 0 : W * .2, (tall ? V * .2 : 0) - (1 - rise) * 7 + leave * 7, 0)
    stack.rotation.set(mix(-.12, -1.02, open) - (1 - rise) * .8, mix(-.2, 0, open), mix(0, .62 - p * .25, open))
  }

  // ---------- Six products on a wheel ----------
  const wheel = new T.Group(); wheel.rotation.order = 'YXZ'; scene.add(wheel)
  const cards = mvps.map((m, i) => {
    const g = new T.Group(), geo = new T.ShapeGeometry(rrect(4.8, 3, .13), 12), p = geo.attributes.position, uv = geo.attributes.uv; for (let j = 0; j < p.count; j++) uv.setXY(j, p.getX(j) / 4.8 + .5, p.getY(j) / 3 + .5)
    const front = new T.Mesh(geo, new T.MeshBasicMaterial({ map: pic(m.img), toneMapped: false, transparent: true })), back = plate(rrect(4.86, 3.06, .15), .06, std('#0e0e10', .35, .5, { transparent: true }), .015)
    front.position.z = .05; g.add(back, front); const arm = new T.Group(); g.position.z = 3.5; arm.rotation.x = i * PI / 3; arm.add(g); wheel.add(arm); return { front, back, arm }
  })
  function poseWheel(p, enter, leave) {
    const t = span(p, .12, 1) * 6 - .5, i = clamp(Math.floor(t), 0, 5), f = clamp(t - i, 0, 1), turn = p < .12 ? mix(-1.1, 0, ease(p / .12)) : clamp(i + (t < 0 ? 0 : ease(span(f, .22, .78))), 0, 5)
    wheel.rotation.x = -turn * PI / 3
    const S = tall ? W / 5.6 : min(.98, W / 10.6)
    wheel.scale.setScalar(S); wheel.position.set(tall ? 0 : W * .215, (tall ? V * .2 : 0) - (1 - ease(enter)) * 6 + leave * 7, -3.5 * S)
    wheel.rotation.y = tall ? 0 : -.24
    cards.forEach((c, n) => { const face = cos(c.arm.rotation.x - turn * PI / 3), a = clamp((face - .35) / .55); c.front.material.color.setScalar(.25 + .75 * a); c.front.material.opacity = c.back.material.opacity = clamp((face - .15) / .4); c.arm.visible = face > .15 })
  }

  // ---------- The cube that solves itself ----------
  const cube = new T.Group(); scene.add(cube)
  const cubies = [], black = new T.MeshPhysicalMaterial({ color: '#17181b', roughness: .35, clearcoat: .6 }), cubeGeo = new T.RoundedBoxGeometry(.97, .97, .97, 4, .09), sideMats = worlds.map(w => new T.MeshBasicMaterial({ map: pic(w.img), toneMapped: false }))
  // right, up and normal of each side: front, right, back, left, top, bottom
  const V3 = (x, y, z) => new T.Vector3(x, y, z)
  const sides = [[V3(1, 0, 0), V3(0, 1, 0), V3(0, 0, 1)], [V3(0, 0, -1), V3(0, 1, 0), V3(1, 0, 0)], [V3(-1, 0, 0), V3(0, 1, 0), V3(0, 0, -1)], [V3(0, 0, 1), V3(0, 1, 0), V3(-1, 0, 0)], [V3(1, 0, 0), V3(0, 0, -1), V3(0, 1, 0)], [V3(1, 0, 0), V3(0, 0, 1), V3(0, -1, 0)]]
  for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
    const g = new T.Group(), pos = V3(x, y, z); g.add(new T.Mesh(cubeGeo, black))
    sides.forEach(([R, U, N], s) => {
      if (pos.dot(N) !== 1) return
      const geo = new T.ShapeGeometry(rrect(.86, .86, .09), 6), p = geo.attributes.position, uv = geo.attributes.uv, u0 = pos.dot(R) + 1, v0 = pos.dot(U) + 1
      for (let j = 0; j < p.count; j++) uv.setXY(j, (u0 + p.getX(j) + .5) / 3, (v0 + p.getY(j) + .5) / 3)
      const m = new T.Mesh(geo, sideMats[s]); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(R, U, N)); m.position.copy(N).multiplyScalar(.4875); g.add(m)
    })
    cube.add(g); cubies.push(g)
  }
  const moves = [[0, 1, 1], [1, 1, -1], [2, 1, 1], [0, -1, 1], [1, -1, 1], [2, -1, -1], [0, 0, 1], [1, 1, 1], [2, 0, 1], [0, 1, -1], [1, 0, 1]], axes = [V3(1, 0, 0), V3(0, 1, 0), V3(0, 0, 1)], comp = ['x', 'y', 'z']
  const states = [cubies.map((g, i) => ({ p: V3((i / 9 | 0) - 1, (i / 3 | 0) % 3 - 1, i % 3 - 1), q: new T.Quaternion() }))], tq = new T.Quaternion()
  moves.forEach(([a, l, d]) => { tq.setFromAxisAngle(axes[a], d * PI / 2); states.push(states.at(-1).map(c => Math.round(c.p[comp[a]]) === l ? { p: c.p.clone().applyQuaternion(tq).round(), q: tq.clone().multiply(c.q) } : c)) })
  const views = [[.32, -.5], [.3, -.5 - PI / 2], [.3, -.5 - PI], [.3, -.5 - 1.5 * PI], [1.16, -.2 - 2 * PI], [-1.16, -.2 - 2 * PI]]
  function poseCube(p, enter, leave, time) {
    const s = span(p, .04, .32) * moves.length, done = min(moves.length - 1, Math.floor(s)), f = s >= moves.length ? 1 : ease(s - done), i = moves.length - 1 - done, [a, l, d] = moves[i], from = states[i + 1]
    tq.setFromAxisAngle(axes[a], -d * PI / 2 * f)
    cubies.forEach((g, n) => { const c = from[n]; g.position.copy(c.p); g.quaternion.copy(c.q); if (Math.round(c.p[comp[a]]) === l) { g.position.applyQuaternion(tq); g.quaternion.premultiply(tq) } })
    const t = span(p, .36, 1) * 6, v = clamp(Math.floor(t), 0, 5), g = ease(span(t - v, .72, 1)), A = views[v], B = views[min(5, v + 1)], intro = 1 - ease(span(p, 0, .36))
    cube.rotation.set(mix(A[0], B[0], g) + intro * .2, mix(A[1], B[1], g) - intro * 2.6 + sin(time * .6) * .03, 0)
    const S = tall ? min(W / 5.6, V / 8) : min(1.02, W / 7.6)
    cube.scale.setScalar(S); cube.position.set(tall ? 0 : W * .21, (tall ? V * .2 : 0) - (1 - ease(enter)) * 7 + leave * 6.5, 0)
  }

  api.resize = () => {
    const w = innerWidth, h = canvas.clientHeight; r.setPixelRatio(min(devicePixelRatio, small ? 1.75 : 2)); r.setSize(w, h, false)
    cam.aspect = w / h; cam.updateProjectionMatrix(); V = 2 * cam.position.z * Math.tan(cam.fov * PI / 360); W = V * cam.aspect; tall = cam.aspect < .95; api.dirty = true
  }
  api.resize()
  const look = { x: 0, y: 0 }
  // acts: { hero, kiosk, layers, ring, cube, end } each { p, enter, leave, on }
  api.frame = (acts, time, mouse) => {
    look.x = mix(look.x, mouse.x, .06); look.y = mix(look.y, mouse.y, .06)
    const { hero, kiosk: kk, layers: ly, ring, cube: cb, end } = acts
    markG.visible = hero.on || end.on
    if (markG.visible) {
      const closing = end.on && !hero.on, out = closing ? 1 - ease(span(end.enter * .35 + end.p * .65, .1, .92)) : span(hero.p + hero.leave * .35, .06, 1.2)
      poseMark(out, time)
      const S = tall ? min(W / 4.7, V / 8.4) : min(V / 5.4, W / 6.4)
      markG.scale.setScalar(closing ? (tall ? S * .82 : S * .86) : tall ? S * .8 : mix(S * .66, S, span(out, 0, .35)))
      { const t = 1 - ease(span(out, 0, .5)); markG.position.set(closing ? (tall ? 0 : W * .22) : tall ? W * .06 * t : W * .29 * t, closing ? (tall ? V * .2 : 0) : tall ? V * .03 : V * .13 * t, 0) }
      markG.rotation.set(-.12 - look.y * .22 + out * .5, (closing ? -.38 : .42) + look.x * .4 + sin(time * .35) * .12 + out * 1.1, 0)
    }
    let who = ''
    kiosk.visible = kk.on; if (kk.on) who = poseKiosk(kk.p, kk.enter, kk.leave, time)
    stack.visible = ly.on; if (ly.on) poseStack(ly.p, ly.enter, ly.leave)
    wheel.visible = ring.on; if (ring.on) poseWheel(ring.p, ring.enter, ring.leave)
    cube.visible = cb.on; if (cb.on) poseCube(cb.p, cb.enter, cb.leave, time)
    r.render(scene, cam)
    return who
  }
  return api
}
