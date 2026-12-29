import { mvps, worlds, roles, archive } from '../content.js'
import { mark } from './mark.js'
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)]
const root = document.documentElement

// ---------- Fill the page from content.js ----------
const step = (item, i, a, b, go) => `<div class="step" data-at="${i + 1},${b}"><p class="field">${item.field}</p><h3>${item.name}</h3><p>${item.line}</p><p><a class="go" href="${item.url}">${go}</a></p><img class="shot" data-src="assets/img/${item.img}.webp" alt="${item.name}"></div>`
$('#mvps').insertAdjacentHTML('beforeend', mvps.map((m, i) => step(m, i, 0, (.12 + .88 * (i + 1) / 6).toFixed(3), 'Open ' + m.name)).join(''))
$('#cubes').insertAdjacentHTML('beforeend', worlds.map((m, i) => step(m, i, 0, (.36 + .64 * (i + 1) / 6).toFixed(3), m.go)).join(''))
// The 3D card or cube side is a link too: this covers it and follows the step on screen
$$('#mvps, #cubes').forEach(p => p.insertAdjacentHTML('beforeend', '<a class="pane" tabindex="-1" aria-hidden="true"></a>'))
$('#roles').innerHTML = roles.map(r => `<li><p class="when">${r.from}<i> to ${r.to}</i></p><div><h3>${r.name}</h3><p class="as">${r.as}</p><p>${r.did}</p></div></li>`).join('')
$('#old').innerHTML = archive.map(g => `<section><h3>${g.group}</h3><ul>${g.items.map(([n, y, u]) => `<li><a href="${u}"><span>${n}</span><small>${y}</small></a></li>`).join('')}</ul></section>`).join('')
$('#tri').innerHTML = mark.map(m => `<path d="M${m.pts.map(p => [m.x + (p[0] - m.x) * .94, -(m.y + (p[1] - m.y) * .94)].map(n => n.toFixed(3)).join(' ')).join('L')}Z"/>`).join('')

const calm = () => { root.classList.remove('live'); root.classList.add('calm'); $$('[data-src]').forEach(i => { i.src = i.dataset.src; i.loading = 'lazy' }) }

if (root.classList.contains('calm')) calm()
else {
  let mod
  try { await document.fonts.load('700 40px Hanken'); await document.fonts.load('800 40px Anybody'); mod = await import('./stage.js') } catch (e) { console.warn(e) }
  try { mod ? start(mod) : calm() } catch (e) { console.warn('3D is not available here, showing the still version.', e); calm() }
}

function start({ createStage, clamp, span, ease }) {
  const canvas = $('#stage'), stage = createStage(canvas, { mvps, worlds })
  gsap.registerPlugin(ScrollTrigger, SplitText)
  const vh = () => canvas.clientHeight
  const acts = {}
  $$('.act').forEach(el => {
    let last = 0
    const steps = $$('.step', el).map(s => { const [, b] = s.dataset.at.split(',').map(Number), o = { el: s, a: last, b, part: s.dataset.part }; last = b; return o })
    acts[el.dataset.act] = { el, steps, pane: $('.pane', el), p: 0, enter: 0, leave: 0, on: false }
  })
  const measure = () => { for (const a of Object.values(acts)) { const b = a.el.getBoundingClientRect(); a.top = b.top + scrollY; a.h = b.height } }
  measure()

  const fields = { hero: '#d5d6d4', kiosk: '#ff7a00', layers: '#ffcb05', cube: '#c9141c', end: '#d5d6d4' }
  let s = scrollY, field = '', mouse = { x: 0, y: 0 }
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1 } }, { passive: true })
  let w0 = innerWidth
  addEventListener('resize', () => { if (innerWidth !== w0 || !('ontouchstart' in window)) { w0 = innerWidth; stage.resize(); } measure() })
  addEventListener('load', measure); new ResizeObserver(measure).observe($('main'))

  // Tabbing to a link inside a pinned step scrolls to the moment where it shows
  document.addEventListener('focusin', e => { const st = e.target.closest('.act .step'); if (!st || !e.target.matches(':focus-visible')) return; for (const a of Object.values(acts)) { const o = a.steps.find(x => x.el === st); if (o) scrollTo(0, a.top + (a.h - vh()) * (o.a + (o.b - o.a) * .55)) } })

  const line = $('.lead line'), dot = $('.lead circle'), lead = $('.lead'), name = $('.name'), intro = $('.intro')
  let lit = 0
  gsap.ticker.lagSmoothing(0)
  gsap.ticker.add((time, dt) => {
    const y = scrollY, H = vh(); s += (y - s) * (1 - Math.exp(-dt / 85)); if (Math.abs(y - s) < .3) s = y
    let on = false
    for (const [k, a] of Object.entries(acts)) {
      a.enter = k === 'hero' ? 1 : clamp((s - a.top + H) / H); a.leave = clamp((s - (a.top + a.h - H)) / H); a.p = clamp((s - a.top) / Math.max(1, a.h - H))
      a.on = a.enter > 0 && a.leave < 1; on ||= a.on
      if (!a.on) continue
      if (a.enter > .5 && a.leave < .5) { let f = fields[k]; if (k === 'ring') f = mvps[clamp(Math.floor(span(a.p, .12, 1) * 6), 0, 5)].bg; if (f !== field) { field = f; document.body.style.backgroundColor = f; $('meta[name=theme-color]').content = f; document.body.classList.toggle('on-dark', k === 'ring' || k === 'cube') } }
      a.steps.forEach((o, i) => {
        const first = i === 0, end = i === a.steps.length - 1, d = Math.min(.03, (o.b - o.a) * .22)
        const inn = first ? ease(span(a.enter, .55, 1)) : ease(span(a.p, o.a, o.a + d)), out = end ? ease(span(a.leave, .0, .45)) : ease(span(a.p, o.b - d, o.b))
        const v = inn * (1 - out); o.el.style.opacity = v.toFixed(3); o.el.style.setProperty('--y', ((1 - inn) * 36 - out * 36).toFixed(1) + 'px'); o.el.classList.toggle('live', v > .6)
      })
      if (a.pane) { const u = $('.step.live .go', a.el)?.href; if (u) a.pane.href = u; else a.pane.removeAttribute('href') }
    }
    if (acts.hero.on) { const p = acts.hero.p; name.style.fontStretch = (116 - 46 * ease(span(p, 0, .75))).toFixed(1) + '%'; name.style.opacity = 1 - span(p, .72, 1); intro.style.opacity = 1 - span(p, .08, .3); intro.style.visibility = p > .3 ? 'hidden' : '' }
    canvas.style.visibility = on ? '' : 'hidden'
    if (!on || document.hidden) return
    const who = stage.frame(acts, time, mouse), pt = who && acts.kiosk.leave === 0 ? stage.pinpoint(who) : null
    lit += ((pt ? 1 : 0) - lit) * .12; lead.style.opacity = lit.toFixed(2)
    if (pt) { const st = $('.step.live[data-part]', acts.kiosk.el), b = st && $('h3', st).getBoundingClientRect(); dot.setAttribute('cx', pt[0]); dot.setAttribute('cy', pt[1]); if (b) { const up = b.top > pt[1] + 60 && innerWidth < innerHeight; line.setAttribute('x1', up ? b.left + 14 : b.left + $('h3', st).firstChild.parentNode.dataset.w * 1 || b.right); line.setAttribute('y1', up ? b.top - 12 : b.top + b.height / 2); line.setAttribute('x2', pt[0]); line.setAttribute('y2', pt[1]) } }
  })
  // How wide each part title really is, so the pointer line starts right after it
  const fit = () => { const g = name.lastElementChild, was = name.style.fontStretch; name.style.fontStretch = '116%'; name.style.fontSize = '100px'; const q = document.createRange(); q.selectNodeContents(g); const pad = parseFloat(getComputedStyle(name).paddingLeft) * 2; name.style.fontSize = Math.min(innerWidth < innerHeight ? 999 : innerHeight * .42, 98 * (innerWidth - pad) / q.getBoundingClientRect().width) + 'px'; name.style.fontStretch = was }; fit(); addEventListener('resize', fit)
  const widths = () => $$('.step[data-part] h3').forEach(h => { const r = document.createRange(); r.selectNodeContents(h); h.dataset.w = r.getBoundingClientRect().width + 18 }); widths(); addEventListener('resize', widths)

  // ---------- Entrances for the ordinary sections ----------
  const split = new SplitText('.name span', { type: 'chars' })
  if (scrollY < 40) gsap.from(split.chars, { yPercent: 60, opacity: 0, duration: .9, ease: 'expo.out', stagger: .035, onComplete: () => split.revert() }); else split.revert()
  $$('.sheet > h2, .petal h2').forEach(h => { const t = new SplitText(h, { type: 'lines', mask: 'lines' }); gsap.from(t.lines, { yPercent: 105, duration: .9, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: h, start: 'top 88%' } }) })
  $$('#roles li').forEach(li => gsap.fromTo($('.when', li), { fontStretch: '50%' }, { fontStretch: '150%', ease: 'none', scrollTrigger: { trigger: li, start: 'top 95%', end: 'top 45%', scrub: .4 } }))
  gsap.fromTo('.petal svg', { rotate: -50, scale: .72 }, { rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.petal', start: 'top bottom', end: 'top 15%', scrub: .5 } })
  $$('#tri path').forEach((p, i) => { const m = mark[i]; gsap.from(p, { x: m.x * .9, y: -m.y * .9, ease: 'none', scrollTrigger: { trigger: '.petal', start: 'top bottom', end: 'top 15%', scrub: .5 } }) })
  root.classList.add('ready')
}
