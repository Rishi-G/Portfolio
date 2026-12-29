// One screen in four sheets, in a yellow studio with window light cutting through the dust.
import * as T from '../../vendor/three.min.js'
import { C, PI, at, back, clamp, drawn, ease, mirrorFloor, mix, particles, pbr, plain, plate, rbox, rrect, screenGeo, shadow, sin, min, span, spot, tube } from '../kit.js'
import { layer } from '../draw.js'

export function layers({ base, post, tier }) {
  const S = base({ fog: ['#ffc21a', .012], env: .42 }), { scene, cam } = S
  S.style = { low: C('#241300'), mid: C('#fff3d8'), high: C('#fffaf0'), glow: .22, cut: 1.5, expose: .86, sat: 1.12, edge: .3, blur: 2.1, beam: 1.1, smoke: .55, reach: 30, volFar: 24 }
  const wall = pbr('concrete', { color: '#ffa800', tile: 9, rough: 1.1 }), back0 = at(new T.Mesh(new T.PlaneGeometry(60, 30), wall), 0, 10, -7.5); back0.receiveShadow = true; scene.add(back0); const floor = S.floor = mirrorFloor(post, 'concrete', { size: 60, tile: 14, color: '#ffa800', wet: .42, rough: .55, y: -3 }); scene.add(floor)
  const key = S.key = spot('#fff0cf', 560, [-11, 10.5, 8], [1.6, -.2, -2], .42, .35, 2048 / (tier < 2 ? 2 : 1)); scene.add(key, key.target); const fill = new T.DirectionalLight('#ffe9b8', .8); fill.position.set(4, 6, 9); scene.add(fill)
  const frame = new T.Group(), wood = plain('#2a1c08', .6); for (let i = -3; i < 4; i++) frame.add(at(rbox(.18, 7, .1, .03, wood), i * 1.05, 0, 0), at(rbox(7, .18, .1, .03, wood), 0, i * 1.05, 0)); at(frame, -7.2, 7.05, 4.95); frame.lookAt(key.position); shadow(frame, true, false); scene.add(frame)
  const stack = new T.Group(); scene.add(stack); const paper = pbr('paper', { tile: 2, bump: 1.4 }), night = pbr('paper', { tile: 2, color: '#2b2923', bump: 1.4 }), steel = pbr('steel', { metal: .95, tile: 1 })
  const sheets = [0, 1, 2, 3].map(i => { const g = new T.Group(), geo = screenGeo(4, 2.8, .14), m = pbr('paper', { tile: 2, bump: .9, albedo: false, color: '#b9b5ac', rough: i === 3 ? .55 : 1 }); m.map = drawn(layer(i)); const code = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { code(s, r); s.vertexShader = s.vertexShader.replace('vMapUv *= tile;', '') }; m.customProgramCacheKey = () => 'sheet'; g.add(plate(rrect(4, 2.8, .14), .035, i === 2 ? night : paper, .012), at(new T.Mesh(geo, m), 0, 0, .034)); stack.add(g); return { g, up: 0, pop: [] } })
  // Parts of the design system and the finished screen stand up from the paper
  const P = (i, x, y, w, h, d, c, q = .08) => { const m = rbox(w, h, d, min(q, d / 2.01, h / 2.01), plain(c, .32)); m.position.set((x + w / 2) - 2, 1.4 - (y + h / 2), .04); sheets[i].g.add(m); sheets[i].pop.push({ m, d }) }, u = 1 / 300
  ;['#e31e26', '#ff7500', '#ffcb05', '#c6c8c8', '#ffffff'].forEach((c, i) => P(2, (48 + i * 104) * u, 48 * u, 88 * u, 88 * u, .26, c, .06)); P(2, 48 * u, 196 * u, 402 * u, 120 * u, .22, '#e31e26', .1); P(2, 518 * u, 500 * u, 300 * u, 112 * u, .18, '#ffcb05', .08); P(2, 846 * u, 500 * u, 306 * u, 112 * u, .18, '#ffffff', .08)
  P(3, 750 * u, 652 * u, 402 * u, 140 * u, .24, '#e31e26', .11); [[130, 360, '#f4f4f2'], [296, 360, '#b9bcbc'], [461, 360, '#e31e26'], [625, 360, '#ff7500'], [130, 630, '#b9bcbc'], [461, 630, '#f4f4f2'], [625, 630, '#e31e26']].forEach(([x, y, c]) => { P(3, (x - 50) * u, (y - 104) * u, 100 * u, 208 * u, .22, c, .1); P(3, (x - 36) * u, (y - 44) * u, 72 * u, 92 * u, .36, '#1b1e23', .1) })
  const rods = [[-1.85, 1.25], [1.85, 1.25], [-1.85, -1.25], [1.85, -1.25]].map(([x, y]) => { const m = tube([x, y, -.5], [x, y, .5], .028, steel); stack.add(m); return m }); shadow(stack)
  const dust = particles('dust', tier > 1 ? 420 : 200, { box: [16, 9, 9], color: '#fff2c4', size: .055, bright: 1.6 }), tri = particles('chip', 26, { box: [18, 9, 6], color: '#e31e26', color2: '#ffffff', size: .3 }); at(tri, 0, .5, -3.5); scene.add(dust, tri)
  S.update = (a, t, dt, f) => {
    const { W, V, tall, look } = f, p = a.p, inn = ease(span(a.enter, .4, 1)), open = ease(span(p, .1, .3)) * (1 - ease(span(p, .84, .98))), who = p < .24 ? -1 : p < .42 ? 0 : p < .58 ? 1 : p < .74 ? 2 : 3, s = tall ? min(.66, W / 6.6) : min(1.02, W / 9.6)
    sheets.forEach((q, i) => { q.up = mix(q.up, i === who ? open : 0, 1 - Math.exp(-dt * 6)); q.g.position.set(-q.up * .85, -q.up * .5, (i - 1.5) * mix(.07, 1.12, open) + sin(t * 1.1 + i) * .025 * open); q.g.rotation.set(0, q.up * .05, q.up * .04); const pop = i === 3 ? 1 : 0; q.pop.forEach((b, j) => { const k = clamp(Math.max(pop * .35, q.up) * 1.5 - j * .028), z = back(clamp(k)); b.m.scale.z = Math.max(.02, z); b.m.position.z = .036 + b.d / 2 * z }) })
    rods.forEach(m => { m.scale.y = mix(.3, 4.1, open) }); stack.scale.setScalar(s * mix(1.1, .84, open)); stack.position.set(tall ? 0 : W * .2, (tall ? V * .2 : .05) - (1 - inn) * 3, 0); stack.rotation.set(mix(-.14, -1.0, open) + look.y * .06, mix(-.24 + look.x * .1, 0, open), mix(0, .62 - p * .3 + look.x * .1, open))
    cam.position.set(look.x * .4 + sin(t * .16) * .1, .15 - look.y * .25, 11 + (1 - inn) * 2.5); cam.lookAt(0, 0, 0); S.focus = 11 - open * (who - 1.5) * .7; key.target.position.x = tall ? 0 : 1.9
  }
  return S
}
