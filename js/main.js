import { mvps, worlds, songs, roles, early, profiles } from '../content.js'
import { mark } from './mark.js'
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)], root = document.documentElement, fine = matchMedia('(hover: hover) and (pointer: fine)').matches

// ---------- Fill the page from content.js ----------
const step = (o, i, n, from, go, url, img, field) => `<div class="step" data-at="${i + 1},${(from + (1 - from) * (i + 1) / n).toFixed(4)}"><p class="field">${field}</p><h3>${o.name}</h3>${o.line ? `<p>${o.line}</p>` : ''}<p><a class="go" href="${url}">${go}</a></p><img class="shot" data-src="${img}" alt="${o.name}"></div>`
const put = (id, html) => $(id).insertAdjacentHTML('beforeend', html), pane = '<a class="pane" tabindex="-1" aria-hidden="true"></a>'
put('#mvps', mvps.map((m, i) => step(m, i, 6, .12, 'Open ' + m.name, m.url, `assets/img/${m.img}.webp`, m.field)).join('') + pane)
put('#doors', worlds.map((m, i) => step(m, i, 6, 0, m.go, m.url, `assets/img/${m.img}.webp`, m.field)).join('') + pane)
put('#songs', songs.map((s, i) => step(s, i, songs.length, .08, 'Watch on YouTube', 'https://www.youtube.com/watch?v=' + s.id, `assets/songs/${s.id}.webp`, s.kind)).join('') + pane)
$('#roles').innerHTML = roles.map(r => `<li><p class="when">${r.from}<i> to ${r.to}</i></p><div><h3>${r.name}</h3><p class="as">${r.as}</p><p>${r.did}</p></div></li>`).join('')
$('#early').innerHTML = early.map((e, i) => `<li><button type="button" data-i="${i}"><span class="card"><img src="assets/early/${e.img}.webp" alt="" loading="lazy"><i></i></span><b>${e.name}</b><small>${e.kind}</small></button></li>`).join('')
$('#profiles').innerHTML = profiles.filter(p => p[1]).map(([n, u]) => `<a href="${u}">${n}</a>`).join('')
const tris = (q = .94) => mark.map(m => `<path style="--c:${m.color}" d="M${m.pts.map(p => [m.x + (p[0] - m.x) * q, -(m.y + (p[1] - m.y) * q)].map(n => n.toFixed(3)).join(' ')).join('L')}Z"/>`).join('')
$('#tri').innerHTML = tris(); $('#gauge').innerHTML = tris(.9); $('#load svg').innerHTML = tris(.9); $$('#load path').forEach((p, i) => p.style.setProperty('--i', i))

// ---------- Small interactions that work everywhere ----------
{ const d = $('#view'), im = $('img', d), cap = $('span', d), film = $('.go', d); let at = 0
  const show = i => { at = (i + early.length) % early.length; const e = early[at]; im.src = `assets/early/${e.img}.webp`; im.alt = e.name; cap.textContent = `${e.name}. ${e.kind}.`; film.hidden = !e.film; if (e.film) film.href = 'https://www.youtube.com/watch?v=' + e.film; im.animate?.([{ opacity: 0, transform: 'perspective(900px) rotateY(14deg) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }) }
  $('#early').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { show(+b.dataset.i); d.showModal() } }); d.addEventListener('click', e => { const g = e.target.dataset.go; if (g === '0' || e.target === d) d.close(); else if (g) show(at + +g) }); d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1) }) }
$('#copy').addEventListener('click', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText('rishi.g1987@gmail.com'); b.textContent = 'Copied' } catch { b.textContent = 'Press and hold the address' } setTimeout(() => { b.textContent = 'Copy' }, 1800) })

const calm = () => { root.classList.remove('live'); root.classList.add('calm', 'ready'); $$('[data-src]').forEach(i => { i.src = i.dataset.src; i.loading = 'lazy' }); $$('#gauge path').forEach(p => p.classList.add('on')) }
if (root.classList.contains('calm')) calm()
else { try { await Promise.all([document.fonts.load('700 40px Hanken'), document.fonts.load('800 40px Anybody')]); const m = await import('./stage.js'); const stage = await m.createStage($('#stage'), { mvps, worlds, songs }); start(stage, m) } catch (e) { console.warn('3D is not available here, showing the still version.', e); calm() } }

function start(stage, { clamp, span, ease }) {
  gsap.registerPlugin(ScrollTrigger, SplitText)
  const canvas = $('#stage'), vh = () => canvas.clientHeight, acts = {}
  $$('.act').forEach(el => { let last = 0; const steps = $$('.step', el).map(s => { const b = +s.dataset.at.split(',')[1], o = { el: s, a: last, b }; last = b; $$('h2,h3', s).forEach(h => { h.innerHTML = h.textContent.trim().split(/ +/).map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ') }); return o }); acts[el.dataset.act] = { el, steps, pane: $('.pane', el), dark: el.classList.contains('dark'), p: 0, enter: 0, leave: 0, on: false } })
  const measure = () => { for (const a of Object.values(acts)) { const b = a.el.getBoundingClientRect(); a.top = b.top + scrollY; a.h = b.height } }; measure()
  let s = scrollY, before = s, w0 = innerWidth, fails = 0, first = true, lit = 0, tone = ''; const mouse = { x: 0, y: 0 }
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1 } }, { passive: true })
  if (!fine) addEventListener('deviceorientation', e => { if (e.gamma != null) { mouse.x = clamp(e.gamma / 28, -1, 1); mouse.y = clamp((e.beta - 45) / 35, -1, 1) } })
  addEventListener('resize', () => { if (innerWidth !== w0 || fine) { w0 = innerWidth; stage.resize() } measure() }); addEventListener('load', measure); new ResizeObserver(measure).observe($('main'))
  document.addEventListener('focusin', e => { const st = e.target.closest('.act .step'); if (!st || !e.target.matches(':focus-visible')) return; for (const a of Object.values(acts)) { const o = a.steps.find(x => x.el === st); if (o) scrollTo(0, a.top + (a.h - vh()) * (o.a + (o.b - o.a) * .5)) } })
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload() })

  const line = $('.lead line'), dot = $('.lead circle'), lead = $('.lead'), intro = $('.intro'), gauge = $$('#gauge path'), sheets = $$('.sheet'), bar = $('.bar')
  gsap.ticker.lagSmoothing(0)
  const tick = (t, ms) => {
    const dt = Math.min(.1, ms / 1000), y = scrollY, H = vh(); s += (y - s) * (1 - Math.exp(-ms / 95)); if (Math.abs(y - s) < .3) s = y; const rush = (s - before) / H / Math.max(dt, .008); before = s
    let on = false, cur = null
    for (const [k, a] of Object.entries(acts)) {
      a.enter = k === 'hero' ? 1 : clamp((s - a.top + H) / H); a.leave = clamp((s - (a.top + a.h - H)) / H); a.p = clamp((s - a.top) / Math.max(1, a.h - H)); const was = a.on; a.on = a.enter > 0 && a.leave < 1; on ||= a.on; if (!a.on) { if (was) a.steps.forEach(o => o.el.classList.remove('live')); continue }
      if (a.enter > .5) cur = a
      a.steps.forEach((o, i) => { const d = Math.min(.012, (o.b - o.a) * .12), cut = k === 'worlds' ? (o.b - o.a) * .22 : 0, one = i === 0, end = i === a.steps.length - 1, inn = one ? span(a.enter, .60, .76) : span(a.p, o.a, o.a + d), out = end ? span(a.leave, 0, .4) : span(a.p, o.b - d - cut, o.b - cut), v = ease(inn) * (1 - ease(out)); o.el.style.opacity = v.toFixed(3); o.el.style.setProperty('--y', ((1 - inn) * 30 - out * 40).toFixed(1) + 'px'); o.el.classList.toggle('live', v > .35) })
      if (a.pane) { const u = $('.step.live .go', a.el)?.href; if (u) a.pane.href = u; else a.pane.removeAttribute('href') }
    }
    if (acts.hero.on) { const v = 1 - span(acts.hero.p, .08, .3); intro.style.opacity = v; intro.style.visibility = v ? '' : 'hidden' }
    const sh = sheets.find(q => { const b = q.getBoundingClientRect(); return b.top < 40 && b.bottom > 40 }), dark = sh ? sh.dataset.tone === 'dark' : cur?.dark ?? true, nt = dark ? 'dark' : 'light'; if (nt !== tone) document.body.dataset.tone = tone = nt; bar.classList.toggle('solid', !!sh)
    const g = Math.round(clamp(y / (document.body.scrollHeight - innerHeight)) * 24); gauge.forEach((p, i) => p.classList.toggle('on', i < g)); if (Math.abs(y - (tick.y ?? 0)) > 6) { bar.classList.toggle('up', y > tick.y && y > H * .5); tick.y = y }
    canvas.style.visibility = on ? '' : 'hidden'; if (!on || document.hidden) return
    let pt; try { pt = stage.frame(acts, t, dt, mouse, rush); fails = 0 } catch (e) { if (++fails > 3) { gsap.ticker.remove(tick); console.warn(e); calm() } throw e }
    if (first) { first = false; root.classList.add('ready'); measure(); (window.requestIdleCallback || setTimeout)(warm) }
    lit += ((pt ? 1 : 0) - lit) * .12; lead.style.opacity = lit.toFixed(2)
    if (pt) { const h = $('.step.live[data-part] h3', acts.kiosk.el), b = h?.getBoundingClientRect(); dot.setAttribute('cx', pt[0]); dot.setAttribute('cy', pt[1]); if (b) { const up = b.top > pt[1] + 60 && innerWidth < innerHeight, e = $$('.w', h).at(-1).getBoundingClientRect(); line.setAttribute('x1', up ? b.left + 14 : e.right + 16); line.setAttribute('y1', up ? b.top - 12 : e.top + e.height / 2); line.setAttribute('x2', pt[0]); line.setAttribute('y2', pt[1]) } }
  }
  // Build the later scenes one at a time while nothing is moving, so scrolling never waits for them
  const queue = ['kiosk', 'layers', 'ring', 'cube', 'worlds', 'music'], warm = () => { if (Math.abs(scrollY - s) > 2) return setTimeout(warm, 500); const k = queue.shift(); if (!k) return; stage.warm(k); setTimeout(() => (window.requestIdleCallback || setTimeout)(warm), 350) }
  gsap.ticker.add(tick)

  // ---------- The ordinary sections ----------
  $$('.sheet > h2, .petal h2').forEach(h => { const t = new SplitText(h, { type: 'lines', mask: 'lines' }); gsap.from(t.lines, { yPercent: 105, duration: .9, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: h, start: 'top 88%' } }) })
  $$('#roles li').forEach(li => { gsap.fromTo($('.when', li), { fontStretch: '50%' }, { fontStretch: '150%', ease: 'none', scrollTrigger: { trigger: li, start: 'top 95%', end: 'top 45%', scrub: .4 } }); gsap.from($('div', li).children, { y: 36, opacity: 0, duration: .7, ease: 'power3.out', stagger: .07, scrollTrigger: { trigger: li, start: 'top 82%' } }) })
  gsap.fromTo('.petal svg', { rotate: -50, scale: .72 }, { rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.petal', start: 'top bottom', end: 'top 15%', scrub: .5 } })
  $$('#tri path').forEach((p, i) => { const m = mark[i]; gsap.from(p, { x: m.x * .9, y: -m.y * .9, ease: 'none', scrollTrigger: { trigger: '.petal', start: 'top bottom', end: 'top 15%', scrub: .5 } }) })
  gsap.set('#early .card', { transformPerspective: 900 }); ScrollTrigger.batch('#early li', { start: 'top 94%', onEnter: b => gsap.fromTo(b.map(l => $('.card', l)), { rotateX: -42, y: 90, opacity: 0, transformOrigin: '50% 100%' }, { rotateX: 0, y: 0, opacity: 1, duration: .95, ease: 'expo.out', stagger: .07, overwrite: 'auto' }) })
  gsap.set('#early .card', { opacity: 0 })

  // ---------- Pointer: a hexagon that follows, cards that lean, buttons that pull ----------
  if (fine) {
    const c = $('#cursor'), lab = $('b', c), X = gsap.quickTo(c, 'x', { duration: .28, ease: 'power3' }), Y = gsap.quickTo(c, 'y', { duration: .28, ease: 'power3' }); root.classList.add('mouse')
    addEventListener('pointermove', e => { X(e.clientX); Y(e.clientY); const el = e.target.closest?.('a,button'), word = !el ? '' : el.classList.contains('pane') ? (el.closest('#songs') ? 'Play' : 'Open') : el.closest('#early') ? 'View' : ''; c.className = 'go1 ' + (el ? (word ? 'big' : 'near') : ''); if (word) lab.textContent = word })
    addEventListener('pointerdown', () => gsap.fromTo('#cursor svg', { scale: .7 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' }))
    $$('#early button').forEach(b => { const k = $('.card', b), sh = $('i', k); b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; gsap.to(k, { rotateY: x * 20, rotateX: -y * 16, z: 30, duration: .4 }); sh.style.background = `radial-gradient(circle at ${(x + .5) * 100}% ${(y + .5) * 100}%, #fff6, transparent 55%)` }); b.addEventListener('pointerleave', () => { gsap.to(k, { rotateY: 0, rotateX: 0, z: 0, duration: .8, ease: 'elastic.out(1,.5)' }); sh.style.background = '' }) })
    $$('.go, #profiles a, #copy, .bar a').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .28, y: (e.clientY - r.top - r.height / 2) * .38, duration: .3 }) }); b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.35)' })) })
  }
}
