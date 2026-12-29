// Rishi's mark: 24 triangles in a hexagon. Each entry is [three points], colour, [centre], direction.
const H = Math.sqrt(3) / 2, X = [-2 * H, -H, 0, H, 2 * H]
const R = '#e31e26', G = '#c6c8c8', O = '#ef801f', A = '#ff7500'
const colors = [
  [R, R, O, '#f4a911', O],
  [R, R, G, A, A, G, G],
  [R, R, G, A, '#fcc30b', '#ffd000', G],
  [R, R, '#ff5500', G, '#fff000'],
]
export const mark = []
for (let c = 0; c < 4; c++) {
  // walk down the column; triangles alternate between a base on the outer edge and on the inner edge
  const outer = c < 2 ? c : c + 1, inner = c < 2 ? c + 1 : c, top = c === 0 || c === 3 ? 1 : 1.5
  colors[c].forEach((color, i) => {
    const y = top - (i - 1) * .5, baseInner = i % 2 === 0
    const b = baseInner ? X[inner] : X[outer], t = baseInner ? X[outer] : X[inner]
    const cy = y - .5
    const pts = [[b, cy + .5], [b, cy - .5], [t, cy]]
    mark.push({ pts, color, x: (2 * b + t) / 3, y: cy, dir: t > b ? 1 : -1 })
  })
}
