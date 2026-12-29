// The screens shown on the 3D models, drawn in code so no client artwork is involved.
const INK = '#16140f', RED = '#e31e26', YEL = '#ffcb05', PAPER = '#f4f2ec', GREY = '#c6c8c8'
const make = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); return c }
const box = (g, x, y, w, h, r, fill, line, lw = 3) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill() } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke() } }
const say = (g, t, x, y, size, fill = INK, weight = 600, align = 'left', face = 'Hanken') => { g.font = `${weight} ${size}px ${face}, sans-serif`; g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(t, x, y) }

function car(g, x, y, s, body, plain) {
  g.save(); g.translate(x, y); g.scale(s, s)
  box(g, -46, -96, 92, 192, 34, body, plain, 4)
  const glass = plain ? null : '#22262c'
  box(g, -34, -46, 68, 34, 12, glass, plain, 4); box(g, -32, 44, 64, 24, 10, glass, plain, 4)
  if (!plain) { box(g, -36, -8, 72, 48, 10, 'rgba(255,255,255,.18)'); box(g, -38, -92, 20, 10, 5, '#fff6cf'); box(g, 18, -92, 20, 10, 5, '#fff6cf'); box(g, -38, 82, 20, 9, 4, '#8e0f14'); box(g, 18, 82, 20, 9, 4, '#8e0f14') }
  g.restore()
}

// Face of the kiosk
export const kioskScreen = () => make(768, 1000, (g, w, h) => {
  g.fillStyle = '#141519'; g.fillRect(0, 0, w, h)
  say(g, 'Bay B12', 56, 104, 46, '#fff', 700); say(g, '14:40', w - 56, 104, 46, '#a9adb3', 600, 'right')
  box(g, 56, 150, w - 112, 400, 36, '#24262c')
  for (let i = 0; i < 4; i++) { g.strokeStyle = '#4a4e57'; g.lineWidth = 6; g.beginPath(); g.moveTo(120 + i * 176, 190); g.lineTo(120 + i * 176, 510); g.stroke() }
  box(g, 303, 176, 162, 348, 20, YEL); car(g, 384, 350, 1.32, RED)
  say(g, '2 h 10 min', 56, 656, 58, '#fff', 700); say(g, '$18.00', w - 56, 656, 58, YEL, 700, 'right')
  box(g, 56, 712, w - 112, 150, 40, RED); say(g, 'Pay and leave', w / 2, 808, 60, '#fff', 700, 'center')
  say(g, 'Tap a card, phone or watch', w / 2, 938, 38, '#a9adb3', 500, 'center')
})

// Words for the raised buttons
export const label = (t, c, w, h) => make(Math.round(w * 300), Math.round(h * 300), (g, W, H) => say(g, t, W / 2, H / 2 + 16, 46, c, 700, 'center'))

// The receipt that comes out of the kiosk
export const slip = () => make(368, 352, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); say(g, 'Bay B12', 30, 70, 46, INK, 700); say(g, '2 h 10 min', 30, 132, 34); say(g, 'Paid', 30, 232, 38, INK, 700); say(g, '$18.00', w - 30, 232, 46, INK, 700, 'right'); for (let x = 30, i = 0; x < w - 30; i++) { const b = 3 + (i * 7 % 5) * 2; g.fillStyle = INK; g.fillRect(x, 268, b, 58); x += b + 5 + (i * 5 % 3) * 2 } })

// Four stages of the same screen
export const layer = n => make(1200, 840, (g, w, h) => {
  if (n === 0) {
    g.fillStyle = PAPER; g.fillRect(0, 0, w, h)
    g.fillStyle = '#cfcbbf'; for (let x = 30; x < w; x += 40) for (let y = 30; y < h; y += 40) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill() }
    const node = (x, y, t, f, c = INK) => { box(g, x - 130, y - 52, 260, 104, 26, f, INK, 5); say(g, t, x, y + 12, 36, c, 700, 'center') }
    const go = pts => { g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); const [a, b] = pts.slice(-2), t = Math.atan2(b[1] - a[1], b[0] - a[0]); g.save(); g.translate(...b); g.rotate(t); g.fillStyle = INK; g.beginPath(); g.moveTo(4, 0); g.lineTo(-24, -14); g.lineTo(-24, 14); g.fill(); g.restore() }
    node(210, 200, 'Car stops', '#fff'); node(600, 200, 'Plate read?', YEL); node(990, 200, 'Show price', '#fff'); node(600, 460, 'Ask for plate', '#fff'); node(990, 460, 'Paid?', YEL); node(990, 710, 'Gate opens', RED, '#fff'); node(210, 460, 'Call a person', '#fff')
    go([[342, 200], [466, 200]]); go([[732, 200], [856, 200]]); go([[600, 254], [600, 404]]); go([[990, 254], [990, 404]]); go([[990, 514], [990, 654]]); go([[468, 460], [344, 460]]); go([[732, 440], [800, 440], [800, 230], [856, 230]])
    say(g, 'yes', 790, 178, 30, RED, 700, 'center'); say(g, 'no', 632, 340, 30, RED, 700); say(g, 'yes', 1016, 594, 30, RED, 700)
    return
  }
  if (n === 1) {
    g.fillStyle = '#fbfbf9'; g.fillRect(0, 0, w, h); const L = '#4d504e', F = '#c9cbc7'
    box(g, 48, 48, 300, 44, 8, F); box(g, 1010, 48, 142, 44, 8, F)
    box(g, 48, 132, 660, 660, 20, null, L, 4); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(48 + i * 165, 172); g.lineTo(48 + i * 165, 752); g.stroke() }
    ;[130, 296, 460, 625].forEach((x, i) => { box(g, x - 58, 250, 116, 230, 30, i === 2 ? F : null, L, 4); if (i !== 1) box(g, x - 58, 530, 116, 200, 30, null, L, 4) })
    box(g, 750, 132, 402, 210, 20, null, L, 4); g.beginPath(); g.moveTo(750, 132); g.lineTo(1152, 342); g.moveTo(1152, 132); g.lineTo(750, 342); g.stroke()
    ;[390, 450, 510].forEach((y, i) => box(g, 750, y, 402 - i * 80, 30, 6, F)); box(g, 750, 672, 402, 120, 20, GREY)
    return
  }
  if (n === 2) {
    g.fillStyle = '#23211c'; g.fillRect(0, 0, w, h)
    ;[RED, '#ff7500', YEL, GREY, '#ffffff', '#141519'].forEach((c, i) => box(g, 48 + i * 104, 48, 88, 88, 20, c, i === 5 ? '#5c594f' : null))
    say(g, 'Aa', 730, 134, 118, '#fff', 800, 'left', 'Anybody'); say(g, 'Aa', 960, 134, 118, '#fff', 500)
    box(g, 48, 196, 402, 120, 34, RED); say(g, 'Pay and leave', 249, 270, 44, '#fff', 700, 'center')
    box(g, 48, 344, 402, 120, 34, null, '#fff', 5); say(g, 'Get help', 249, 418, 44, '#fff', 700, 'center')
    box(g, 48, 492, 402, 120, 34, '#46433a'); say(g, 'Not yet', 249, 566, 44, '#928e80', 700, 'center')
    ;[[RED, 590], ['#ff7500', 760], ['#fff', 930], [GREY, 1100]].forEach(([c, x]) => { box(g, x - 72, 196, 144, 268, 24, '#3a372f'); car(g, x, 330, 1.05, c) })
    box(g, 518, 500, 300, 112, 28, YEL); say(g, 'Over by 1 h', 668, 570, 40, INK, 700, 'center'); box(g, 846, 500, 306, 112, 28, '#fff'); say(g, 'Paid', 999, 570, 40, INK, 700, 'center')
    g.strokeStyle = '#ff7500'; g.lineWidth = 4; ;[[48, 1152], [48, 450], [518, 818]].forEach(([a, b], i) => { const y = 668 + i * 50; g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.moveTo(a, y - 12); g.lineTo(a, y + 12); g.moveTo(b, y - 12); g.lineTo(b, y + 12); g.stroke(); say(g, String((b - a) / 2), b + (i ? 14 : -60), y - (i ? -10 : 14), 28, '#ff9a4a', 600) })
    return
  }
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h)
  say(g, 'Level 2', 48, 96, 54, INK, 700); say(g, '14:40', 1152, 96, 44, '#6b675c', 600, 'right')
  box(g, 48, 132, 660, 660, 28, '#23211c'); g.strokeStyle = '#f4f2ec'; g.lineWidth = 6
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(48 + i * 165, 172); g.lineTo(48 + i * 165, 752); g.stroke() }
  box(g, 386, 212, 150, 290, 18, YEL)
  car(g, 130, 360, 1.12, '#ffffff'); car(g, 296, 360, 1.12, GREY); car(g, 461, 360, 1.12, RED); car(g, 625, 360, 1.12, '#ff7500'); car(g, 130, 630, 1.12, GREY); car(g, 461, 630, 1.12, '#fff'); car(g, 625, 630, 1.12, RED)
  box(g, 750, 132, 402, 330, 28, YEL); say(g, 'B12', 790, 236, 92, INK, 800, 'left', 'Anybody'); say(g, 'Stayed 2 h 10 min', 790, 318, 38); say(g, '$18.00', 790, 412, 72, INK, 700)
  box(g, 750, 490, 402, 100, 28, '#fff'); say(g, 'Plate matched', 790, 554, 38); box(g, 1086, 522, 36, 36, 18, '#1f8a4c')
  box(g, 750, 652, 402, 140, 36, RED); say(g, 'Open the gate', 951, 738, 48, '#fff', 700, 'center')
})
