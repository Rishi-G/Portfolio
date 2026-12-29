import { mvps, worlds, songs, roles, skills, studies, early, profiles } from '../content.js'
import { mark } from './mark.js'
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)], root = document.documentElement, fine = matchMedia('(hover: hover) and (pointer: fine)').matches

// ---------- Fill the page from content.js ----------
const step = (o, i, n, from, go, url, img, field) => `<div class="step" data-at="${i + 1},${(from + (1 - from) * (i + 1) / n).toFixed(4)}"><p class="field">${field}</p><h3>${o.name}</h3>${o.line ? `<p>${o.line}</p>` : ''}<p><a class="go" href="${url}">${go}</a></p><img class="shot" data-src="${img}" alt="${o.name}"></div>`
const put = (id, html) => $(id).insertAdjacentHTML('beforeend', html), pane = '<a class="pane" tabindex="-1" aria-hidden="true"></a>'
put('#mvps', mvps.map((m, i) => step(m, i, 6, .12, 'Open ' + m.name, m.url, `assets/img/${m.img}.webp`, m.field)).join('') + pane)
put('#doors', worlds.map((m, i) => step(m, i, 6, 0, m.go, m.url, `assets/img/${m.img}.webp`, m.field)).join('') + pane)
put('#songs', songs.map((s, i) => step(s, i, songs.length, .08, 'Watch on YouTube', 'https://www.youtube.com/watch?v=' + s.id, `assets/songs/${s.id}.webp`, s.kind)).join('') + pane)
$('#roles').innerHTML = roles.map(r => `<li><p class="when">${r.from}<i> to ${r.to}</i></p><div><h3>${r.name}</h3><p class="as">${r.as}</p><p>${r.did}</p></div></li>`).join('')
const pics = e => e.shots ? Array.from({ length: e.shots }, (_, i) => `assets/early/${e.img}/${String(i + 1).padStart(2, '0')}.webp`) : [`assets/early/${e.img}.webp`]
$('#early').innerHTML = early.map((e, i) => `<li${e.big ? ' class="big"' : ''}><button type="button" data-i="${i}"><span class="card"><img src="assets/early/${e.img}.webp" alt="" loading="lazy">${e.shots ? '<img class="peek" alt="">' : ''}<i></i><s></s></span><b>${e.name}</b><small>${e.kind}${e.shots ? `, ${e.shots} pictures` : e.film && !/film/.test(e.kind) ? ', film' : ''}</small></button></li>`).join('')
$('#studies').innerHTML = studies.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')
$('#profiles').innerHTML = profiles.filter(p => p[1]).map(([n, u]) => `<a href="${u}">${n}</a>`).join('')
const tris = (q = .94) => mark.map(m => `<path style="--c:${m.color}" d="M${m.pts.map(p => [m.x + (p[0] - m.x) * q, -(m.y + (p[1] - m.y) * q)].map(n => n.toFixed(3)).join(' ')).join('L')}Z"/>`).join('')
// Skill panels: each carries the mark, whose triangles fly apart under the pointer
$('#skills').innerHTML = skills.map(k => `<section><svg viewBox="-1.8 -2.07 3.6 4.14" aria-hidden="true">${mark.map((t, i) => `<path style="--x:${(t.x * .55).toFixed(2)}px;--y:${(-t.y * .55).toFixed(2)}px;--r:${(i * 47 % 130) - 65}deg;opacity:${[.95, .3, .6, .16, .45][i * 7 % 5]}" d="M${t.pts.map(p => [t.x + (p[0] - t.x) * .92, -(t.y + (p[1] - t.y) * .92)].map(n => n.toFixed(3)).join(' ')).join('L')}Z"/>`).join('')}</svg><h3>${k.name}</h3><ul>${k.tools.map(t => `<li>${t}</li>`).join('')}</ul><p>${k.big ? `<strong>${k.big}</strong> ` : ''}${k.proof}</p></section>`).join('')
$('#tri').innerHTML = tris(); $('#gauge').innerHTML = tris(.9); $('#load svg').innerHTML = tris(.9); $$('#load path').forEach((p, i) => p.style.setProperty('--i', i))

// ---------- Small interactions that work everywhere ----------
// One gallery per project: every picture in a row that scrolls sideways
{ const d = $('#view'), strip = $('.strip', d), film = $('.go', d), count = $('footer b', d), nav = $('.nav', d), more = $('[data-go=project]', d); let at = 0, n = 0, list = []
  const open = i => { at = (i + early.length) % early.length; n = 0; const e = early[at], src = pics(e); $('h3', d).textContent = e.name; $('header p', d).textContent = e.kind; strip.classList.toggle('one', src.length === 1); strip.innerHTML = src.map((s, j) => `<img src="${s}" alt="${e.name}${src.length > 1 ? `, picture ${j + 1} of ${src.length}` : ''}">`).join(''); list = [...strip.children]; strip.scrollLeft = 0; nav.hidden = src.length < 2; tell(); film.hidden = !e.film; if (e.film) film.href = 'https://www.youtube.com/watch?v=' + e.film; more.textContent = 'Next project: ' + early[(at + 1) % early.length].name
    if (!root.classList.contains('calm')) list.slice(0, 6).forEach((im, j) => im.animate([{ opacity: 0, transform: 'perspective(900px) translateX(90px) rotateY(-24deg)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: j * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })) }
  const tell = () => { count.textContent = list.length > 1 ? `${n + 1} of ${list.length}` : ''; $('[data-go="-1"]', d).disabled = n === 0; $('[data-go="1"]', d).disabled = n === list.length - 1 }
  const centre = im => im.offsetLeft + im.offsetWidth / 2 - strip.clientWidth / 2
  const go = by => { n = Math.max(0, Math.min(list.length - 1, n + by)); strip.scrollTo({ left: centre(list[n]), behavior: root.classList.contains('calm') ? 'auto' : 'smooth' }); hold = performance.now() + 700; tell() }; let hold = 0
  strip.addEventListener('scroll', () => { if (performance.now() < hold || list.length < 2) return; const x = strip.scrollLeft, end = strip.scrollWidth - strip.clientWidth; n = x < 8 ? 0 : x > end - 8 ? list.length - 1 : list.reduce((b, im, j) => Math.abs(centre(im) - x) < Math.abs(centre(list[b]) - x) ? j : b, 0); tell() }, { passive: true })
  $('#early').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { d.showModal(); open(+b.dataset.i) } })
  d.addEventListener('click', e => { const g = e.target.dataset.go; if (g === 'close' || e.target === d || e.target === strip) d.close(); else if (g === 'project') open(at + 1); else if (g) go(+g) })
  d.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); go(k) } }) }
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
  $$('#skills section').forEach(p => { const st = { trigger: p, start: 'top 84%' }; gsap.from($$('path', p), { x: i => (i % 2 ? 1 : -1) * (1 + i % 4 * .5), y: i => (i % 3 - 1) * 1.6, rotate: i => i * 53 % 300 - 150, opacity: 0, transformOrigin: '50% 50%', duration: 1.1, ease: 'expo.out', stagger: .018, clearProps: 'transform,translate,rotate,scale', scrollTrigger: st }); gsap.from([$('h3', p), ...$$('li', p), $('p', p)], { y: 30, opacity: 0, duration: .6, ease: 'power3.out', stagger: .04, clearProps: 'all', scrollTrigger: st }) })
  gsap.set('#early .card', { transformPerspective: 900 }); ScrollTrigger.batch('#early li', { start: 'top 94%', onEnter: b => gsap.fromTo(b.map(l => $('.card', l)), { rotateX: -42, y: 90, opacity: 0, transformOrigin: '50% 100%' }, { rotateX: 0, y: 0, opacity: 1, duration: .95, ease: 'expo.out', stagger: .07, overwrite: 'auto' }) })
  gsap.set('#early .card', { opacity: 0 })

  // ---------- Pointer: a hexagon that follows, cards that lean, buttons that pull ----------
  if (fine) {
    const c = $('#cursor'), lab = $('b', c), X = gsap.quickTo(c, 'x', { duration: .28, ease: 'power3' }), Y = gsap.quickTo(c, 'y', { duration: .28, ease: 'power3' }); root.classList.add('mouse')
    addEventListener('pointermove', e => { X(e.clientX); Y(e.clientY); const el = e.target.closest?.('a,button'), word = !el ? '' : el.classList.contains('pane') ? (el.closest('#songs') ? 'Play' : 'Open') : el.closest('#early') ? 'View' : ''; c.className = 'go1 ' + (el ? (word ? 'big' : 'near') : ''); if (word) lab.textContent = word })
    addEventListener('pointerdown', () => gsap.fromTo('#cursor svg', { scale: .7 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' }))
    // Move across a card to leaf through its pictures
    $$('#early button').forEach(b => { const e = early[+b.dataset.i], pk = $('.peek', b), bar = $('s', b); if (!pk) return; const src = pics(e); let on = -1; b.addEventListener('pointerenter', () => { if (!b.ready) { b.ready = 1; src.forEach(s => { new Image().src = s }) } }); b.addEventListener('pointermove', v => { const r = $('.card', b).getBoundingClientRect(), j = Math.max(0, Math.min(src.length - 1, Math.floor((v.clientX - r.left) / r.width * src.length))); if (j !== on) { on = j; pk.src = src[j]; b.classList.add('leaf'); bar.style.cssText = `width:${100 / src.length}%;left:${j * 100 / src.length}%` } }); b.addEventListener('pointerleave', () => { on = -1; b.classList.remove('leaf') }) })
    $$('#early button').forEach(b => { const k = $('.card', b), sh = $('i', k); b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; gsap.to(k, { rotateY: x * 20, rotateX: -y * 16, z: 30, duration: .4 }); sh.style.background = `radial-gradient(circle at ${(x + .5) * 100}% ${(y + .5) * 100}%, #fff6, transparent 55%)` }); b.addEventListener('pointerleave', () => { gsap.to(k, { rotateY: 0, rotateX: 0, z: 0, duration: .8, ease: 'elastic.out(1,.5)' }); sh.style.background = '' }) })
    $$('.go, #profiles a, #copy, .bar a').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .28, y: (e.clientY - r.top - r.height / 2) * .38, duration: .3 }) }); b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.35)' })) })
  }
}
