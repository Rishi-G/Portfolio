// Chooses which set is on stage, keeps the quality right for the device, and hands each frame to the film pipeline.
import * as T from '../vendor/three.min.js'
import { createPost, TIERS } from './post.js'
import { clamp, ease, hooks, mix, span, tex, time } from './kit.js'
import { shore } from './sets/shore.js'
import { gate } from './sets/gate.js'
import { layers } from './sets/layers.js'
import { wheel } from './sets/wheel.js'
import { cube } from './sets/cube.js'
import { worlds } from './sets/worlds.js'
import { music } from './sets/music.js'
export { clamp, ease, span }

const MAKE = { hero: shore, kiosk: gate, layers, ring: wheel, cube, worlds, music }, INK = { kiosk: '#ff7a00', layers: '#ffcb05', ring: '#17140e', cube: '#c9141c', worlds: '#0d2136', music: '#e3a01a', end: '#d8532a' }
export async function createStage(canvas, data) {
  const phone = min2(screen.width, screen.height) < 700, touch = matchMedia('(pointer: coarse)').matches, asked = new URLSearchParams(location.search).get('q')
  const r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }); r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.VSMShadowMap; r.shadowMap.autoUpdate = true; r.autoClear = true
  let tier = asked ? +asked : phone ? 1 : touch ? 2 : 3; hooks.aniso = Math.min(8, r.capabilities.getMaxAnisotropy())
  const noise = tex('assets/tex/noise.png', { srgb: false, wrap: true }), letters = await (await fetch('assets/letters.json')).json(), post = createPost(r, noise), pm = new T.PMREMGenerator(r), env = pm.fromScene(new T.RoomEnvironment(), .04).texture
  const base = ({ fog, env: k }) => { const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .25, 120); scene.fog = new T.FogExp2(fog[0], fog[1]); scene.background = scene.fog.color; scene.environment = env; scene.environmentIntensity = k; return { scene, cam } }
  const sets = {}, get = k => sets[k] ??= (() => { const s = MAKE[k]({ base, post, noise, letters, tier, data }); size(s); return s })()
  const inkC = new T.Color(), f = { W: 8, V: 6.3, tall: false, look: { x: 0, y: 0 }, intro: 0 }; let w = 1, h = 1, now = null, slow = 0, wait = 90, veil = 0; const times = []
  const size = s => { s.cam.aspect = w / h; s.cam.updateProjectionMatrix() }
  const api = { frame, get tier() { return tier }, resize() { w = innerWidth; h = canvas.clientHeight; f.V = 2 * 11 * Math.tan(32 * Math.PI / 360); f.W = f.V * w / h; f.tall = w / h < .95; post.setSize(w, h, TIERS[tier]); Object.values(sets).forEach(size); wait = 30 }, warm(k) { if (sets[k]) return false; const s = get(k); r.compile(s.scene, s.cam); return true } }
  api.resize()
  function frame(acts, t, dt, mouse, rush) {
    time.value = t; f.look.x = mix(f.look.x, mouse.x, 1 - Math.exp(-dt * 4)); f.look.y = mix(f.look.y, mouse.y, 1 - Math.exp(-dt * 4)); f.intro = clamp(f.intro + dt / 1.9)
    let id = 'hero', wipe = 0, ink = '#000'; const order = ['hero', 'kiosk', 'layers', 'ring', 'cube', 'worlds', 'music', 'end']; for (const k of order) { const a = acts[k]; if (a.enter > (k === 'end' ? .001 : .5) || k === 'hero') id = k; if (k !== 'hero' && k !== 'end' && a.enter > 0 && a.enter < 1) { wipe = a.enter < .5 ? ease(span(a.enter, .2, .47)) : 1 - ease(span(a.enter, .53, .8)); ink = INK[k] } }
    const key = id === 'end' ? 'hero' : id, a = acts[id], s = get(key); a.closing = id === 'end'; if (now !== key) { sets[now]?.rest?.(); now = key; wait = Math.max(wait, 20) }
    s.rush = 0; const who = s.update(a, t, dt, f); s.cam.updateMatrixWorld(); s.before?.(t); if (s.floor) post.reflect(s.scene, s.cam, s.floor, s.floor.userData.y, s.floor.userData.u.reflMat.value)
    const u = post.last.uniforms, sw = post.show.uniforms; sw.wipe.value = wipe; inkC.set(ink); sw.ink.value.set(inkC.r ** .4545, inkC.g ** .4545, inkC.b ** .4545); u.rush.value = clamp((s.rush || 0) * .3 + Math.min(.012, Math.abs(rush) * .005), 0, .016); u.streak.value = Math.min(.5, .006 / Math.max(dt, .004)); veil = mix(veil, id === 'layers' ? 0 : .8, 1 - Math.exp(-dt * 6)); if (id === 'end') veil = .86; id === 'hero' ? u.veil.value.set(.26, .0, veil, 1) : f.tall ? u.veil.value.set(.46, .20, veil, 1) : u.veil.value.set(id === 'music' ? .5 : .58, .16, veil * 1.08, 0); post.render(s, s.cam, t)
    // Lower the quality only after two slow stretches in a row. One long frame, such as a scene being built, does not count.
    if (wait > 0) wait--; else { times.push(dt); if (times.length === 45) { const ms = times.sort((a, b) => a - b)[22] * 1000; times.length = 0; slow = ms > 26 ? slow + 1 : 0; if (slow > 1 && tier > 0 && !asked) { tier--; slow = 0; api.resize(); wait = 60 } } }
    return who && a.leave === 0 ? s.pin(who, w, h) : null
  }
  return api
}
const min2 = (a, b) => Math.min(a, b)
