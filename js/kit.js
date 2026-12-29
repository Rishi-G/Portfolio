// Shared parts: textured materials, wet floors, particles, light cones, letters and small helpers.
import * as T from '../vendor/three.min.js'
import { mark } from './mark.js'

export const { PI, sin, cos, min, max, floor, abs } = Math
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), span = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t
export const back = t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2 } // overshoots, then settles
export const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647
export const time = { value: 0 }
export const at = (m, x, y, z = 0) => (m.position.set(x, y, z), m)
export const shadow = (o, cast = true, get = true) => { o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = get } }); return o }

const loader = new T.TextureLoader(), cache = {}
export const hooks = { aniso: 4, dirty: () => {} }
export const tex = (path, { srgb = true, wrap = false } = {}) => cache[path] ??= (() => { const t = loader.load(path, hooks.dirty); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = hooks.aniso; return t })()
export const drawn = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = hooks.aniso; return t }

// A surface from two pictures: its colour, and a packed map holding the relief (red, green) and the roughness (blue)
const NORMAL = T.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0', 'pbrNormal( texture2D( normalMap, vNormalMapUv ).xyz )')
export function pbr(name, { color = '#fff', tile = 1, rough = 1, metal = 0, bump = 1, albedo = true, patch, ...more } = {}) {
  const map = tex(`assets/tex/${name}.webp`, { wrap: true }), n = tex(`assets/tex/${name}-n.webp`, { srgb: false, wrap: true }), Kind = more.clearcoat ? T.MeshPhysicalMaterial : T.MeshStandardMaterial
  const m = new Kind({ color, map: albedo ? map : null, normalMap: n, roughness: rough, metalness: metal, ...more }); m.normalScale.setScalar(bump)
  m.onBeforeCompile = (s, r) => {
    s.uniforms.tile = { value: tile }; s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv *= tile;\n#endif\nvNormalMapUv *= tile;').replace('#include <common>', '#include <common>\nuniform float tile;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvec3 pbrNormal(vec3 t){ vec2 n = t.xy * 2. - 1.; return vec3(n, sqrt(max(.02, 1. - dot(n, n)))); }').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness * texture2D(normalMap, vNormalMapUv).b, .03, 1.);').replace('#include <normal_fragment_maps>', NORMAL)
    patch?.(s, r)
  }
  m.customProgramCacheKey = () => name + (patch ? patch.toString().length + patch.name : '') + (albedo ? 1 : 0); return m
}
export const plain = (color, roughness = .5, metalness = 0, more) => new T.MeshStandardMaterial({ color, roughness, metalness, ...more })
export const glow = (color, k = 3) => { const c = new T.Color(color).multiplyScalar(k); return new T.MeshBasicMaterial({ color: c, toneMapped: false }) }

// Shapes
export const rrect = (w, h, q, Kind = T.Shape, x = 0, y = 0) => { const s = new Kind(), a = x - w / 2, b = y - h / 2; s.moveTo(a + q, b); s.lineTo(a + w - q, b); s.absarc(a + w - q, b + q, q, -PI / 2, 0); s.lineTo(a + w, b + h - q); s.absarc(a + w - q, b + h - q, q, 0, PI / 2); s.lineTo(a + q, b + h); s.absarc(a + q, b + h - q, q, PI / 2, PI); s.lineTo(a, b + q); s.absarc(a + q, b + q, q, PI, 1.5 * PI); return s }
export const plate = (shape, depth, mat, bevel = .02, seg = 3) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: 14 }); g.translate(0, 0, -depth / 2); return new T.Mesh(g, mat) }
export const rbox = (w, h, d, rad, mat) => new T.Mesh(new T.RoundedBoxGeometry(w, h, d, 3, rad), mat)
export const tube = (a, b, r, mat, seg = 14) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, seg), mat), A = new T.Vector3(...a), B = new T.Vector3(...b); m.position.copy(A).lerp(B, .5); m.scale.y = A.distanceTo(B); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return m }
export const screenGeo = (w, h, q) => { const g = new T.ShapeGeometry(rrect(w, h, q), 12), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g }

// The mark's wedge, used for the 24 pieces wherever they appear
const tri = new T.Shape(), k = .93 / Math.sqrt(3); [0, 1, 2].forEach(i => tri[i ? 'lineTo' : 'moveTo'](cos(i * 2 * PI / 3) * k, sin(i * 2 * PI / 3) * k)); tri.closePath()
export const wedge = (depth = .62) => { const g = new T.ExtrudeGeometry(tri, { depth, bevelEnabled: true, bevelSize: .035, bevelThickness: .045, bevelSegments: 3 }); g.translate(0, 0, -depth / 2); return g }
export function wedges(depth, mat) { const m = new T.InstancedMesh(wedge(depth), mat, 24); m.frustumCulled = false; mark.forEach((b, i) => m.setColorAt(i, new T.Color(b.color))); return shadow(m) }

// Letters as real solids. The outlines come from the site's own typeface.
export function word(text, letters, mat, depth = .22) {
  const g = new T.Group(); let x = 0
  for (const ch of text) {
    const L = letters[ch], paths = []; let s
    for (const [c, ...a] of L.d) { if (c === 'M') { s = new T.Path(); paths.push(s); s.moveTo(...a) } else if (c === 'L') s.lineTo(...a); else if (c === 'Q') { for (let i = 0; i < a.length - 2; i += 2) { const end = i + 4 >= a.length; const px = end ? a[i + 2] : (a[i] + a[i + 2]) / 2, py = end ? a[i + 3] : (a[i + 1] + a[i + 3]) / 2; s.quadraticCurveTo(a[i], a[i + 1], px, py) } } }
    const area = p => { const q = p.getPoints(6); return q.reduce((n, a, i) => { const b = q[(i + 1) % q.length]; return n + a.x * b.y - b.x * a.y }, 0) }
    const sorted = paths.map(p => [p, area(p)]).sort((a, b) => abs(b[1]) - abs(a[1])), sgn = Math.sign(sorted[0][1]), solid = [], holes = []; sorted.forEach(([p, a]) => (Math.sign(a) === sgn ? solid : holes).push(p))
    const shapes = solid.map(p => { const q = new T.Shape(); q.curves = p.curves; return q }); holes.forEach(h => shapes[0].holes.push(h))
    const geo = new T.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelSize: .008, bevelThickness: .016, bevelSegments: 3, curveSegments: 10 }), m = new T.Mesh(geo, mat); geo.translate(-L.w / 2, 0, -depth / 2); m.position.x = x + L.w / 2; m.userData.x = m.position.x; g.add(m); x += L.w - .012
  }
  g.children.forEach(m => { m.position.x -= x / 2; m.userData.x -= x / 2 }); g.userData.width = x; return shadow(g)
}

// Floors that mirror the scene. `wet` decides where: puddles follow the packed roughness, water moves.
export function mirrorFloor(post, name, { size = 60, tile = 14, color = '#fff', wet = 1, water = false, rough = 1, ripple = 0, y = 0 } = {}) {
  const u = { reflTex: { value: post.mirror.texture }, reflMat: { value: new T.Matrix4() }, time, wetness: { value: wet }, ripple: { value: ripple }, deep: { value: new T.Color(color) } }
  const patch = Object.defineProperty(s => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 reflMat; varying vec4 vR; varying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wp = modelMatrix * vec4(transformed, 1.); vR = reflMat * wp; vW = wp.xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D reflTex; uniform float time, wetness, ripple; varying vec4 vR; varying vec3 vW;
      vec2 ring(vec2 p, float t){ vec2 c = floor(p), f = fract(p) - .5, h = fract(sin(vec2(dot(c, vec2(12.9, 78.2)), dot(c, vec2(39.3, 11.1)))) * 43758.5); f -= (h - .5) * .5; float a = fract(t + h.x * 7.), d = length(f); return normalize(f + 1e-4) * sin((d - a * .5) * 42.) * smoothstep(.09, 0., abs(d - a * .5)) * (1. - a); }`)
      .replace('#include <opaque_fragment>', water ? `
        vec3 nw = normalize(vec3(texture2D(normalMap, vW.xz * .055 + time * vec2(.011, .007)).xy + texture2D(normalMap, vW.zx * .13 - time * vec2(.013, .017)).yx - 1., 1.4)); vec2 off = nw.xy * .09; vec2 q = vR.xy / vR.w; vec3 V = normalize(cameraPosition - vW); float f = .06 + .94 * pow(1. - max(V.y, 0.), 4.);
        vec3 rc = texture2D(reflTex, q + off).rgb; outgoingLight = mix(diffuse * .35, rc, f) ; outgoingLight += rc * smoothstep(.10, .22, nw.y) * .22;
        #include <opaque_fragment>` : `
        float rg = roughnessFactor; vec2 rp = ripple > 0. ? (ring(vW.xz * 1.3, time * .9) + ring(vW.xz * 2.1 + 5., time * 1.2)) * ripple : vec2(0.); vec2 off = normal.xy * .0 + (texture2D(normalMap, vNormalMapUv).xy - .5) * .16 + rp * .035; vec2 q = vR.xy / vR.w; float sp = rg * .02; vec3 rc = vec3(0.); for (int i = 0; i < 5; i++) { float a = float(i) * 1.2566 + 6.28 * fract(sin(dot(vW.xz, vec2(12.9, 78.2))) * 437.); rc += min(texture2D(reflTex, q + off + vec2(cos(a), sin(a) * 2.2) * sp).rgb, vec3(8.)); } rc *= .2;
        vec3 V = normalize(cameraPosition - vW); float f = .04 + .96 * pow(1. - max(V.y, 0.), 3.5), g = wetness * (1. - smoothstep(.12, .98, rg)); outgoingLight = outgoingLight * (1. - g * .5) + rc * mix(.12, 1., g) * mix(f, 1., .30 * g) * wetness;
        #include <opaque_fragment>`) }, 'name', { value: water ? 'water' : 'wet' })
  const m = pbr(name, { color, tile, rough, patch, ...(water ? { albedo: false } : {}) }), f = new T.Mesh(new T.PlaneGeometry(size, size), m); f.rotation.x = -PI / 2; f.position.y = y; f.receiveShadow = true; f.userData = { u, y }; return f
}

// GPU particles: every position is worked out in the vertex shader from a seed and the clock
const KIND = { dust: 0, rain: 1, snow: 2, ember: 3, chip: 4, spark: 5, smoke: 6 }
export function particles(kind, n, { box = [16, 8, 12], color = '#fff', color2, size = 1, speed = 1, bright = 1 } = {}) {
  const g = new T.BufferGeometry(), a = new Float32Array(n * 3), b = new Float32Array(n * 3), r = seeded(n + 17); for (let i = 0; i < n * 3; i++) { a[i] = r(); b[i] = r() } g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('seed', new T.BufferAttribute(b, 3))
  const u = { time, box: { value: new T.Vector3(...box) }, c1: { value: new T.Color(color).multiplyScalar(bright) }, c2: { value: new T.Color(color2 || color).multiplyScalar(bright) }, size: { value: size }, speed: { value: speed }, px: { value: 600 }, burst: { value: 0 }, alpha: { value: 1 } }
  const m = new T.ShaderMaterial({ uniforms: u, defines: { KIND: KIND[kind] }, transparent: true, depthWrite: false, blending: kind === 'chip' || kind === 'snow' || kind === 'smoke' ? 1 : T.AdditiveBlending, toneMapped: false,
    vertexShader: `uniform float time, size, speed, px, burst; uniform vec3 box; attribute vec3 seed; varying vec3 s; varying float fade; varying float life;
      void main(){ s = seed; vec3 p = position; float t = time * speed; fade = 1.; life = 1.;
      #if KIND == 1
        p.y = fract(p.y - t * (1.6 + seed.x * .5)); p.x = fract(p.x + p.y * .05);
      #elif KIND == 2
        p.y = fract(p.y - t * (.04 + seed.x * .04)); p.x = fract(p.x + sin(t * .4 + seed.y * 30.) * .03 + t * .02); p.z = fract(p.z + t * .012);
      #elif KIND == 3
        p.y = fract(p.y + t * (.05 + seed.x * .07)); p.x = fract(p.x + sin(t * .9 + seed.y * 40. + p.y * 6.) * .04); fade = smoothstep(1., .5, p.y);
      #elif KIND == 6
        life = fract(p.y + t * (.05 + seed.x * .05)); p.y = life; fade = smoothstep(0., .2, life) * smoothstep(1., .4, life); p.x += (seed.z - .5) * life * .4;
      #else
        p = fract(p + vec3(sin(t * .13 + seed.x * 20.), t * .012 + cos(t * .1 + seed.y * 20.) * .4, cos(t * .11 + seed.z * 20.)) * .05);
      #endif
        p = (p - .5) * box;
      #if KIND == 5
        life = clamp(burst * (.8 + seed.x * .5), 0., 1.); vec3 d = normalize(seed - .5) * (1. + position.x * 2.2); p = d * (1. - pow(1. - life, 3.)) * box.x * .28; p.y -= life * life * box.y * .3; fade = (1. - life) * step(.001, life);
      #endif
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float q = size * (.35 + seed.y * seed.y) * px / max(.4, -mv.z);
      #if KIND == 1
        q *= 9.;
      #elif KIND == 6
        q *= 1. + life * 2.;
      #endif
        gl_PointSize = min(q, 420.); fade *= smoothstep(.3, 1.6, -mv.z); }`,
    fragmentShader: `uniform vec3 c1, c2; uniform float time, alpha; varying vec3 s; varying float fade, life; void main(){ vec2 p = gl_PointCoord - .5; float a;
      #if KIND == 1
        a = smoothstep(.022, 0., abs(p.x - p.y * .06)) * smoothstep(.5, .1, abs(p.y)) * .5;
      #elif KIND == 4
        float r = time * (s.x - .5) * 3. + s.y * 6.28; vec2 q = mat2(cos(r), -sin(r), sin(r), cos(r)) * p; q.x /= max(.15, abs(cos(time * (.6 + s.z) + s.x * 9.))); a = step(max(abs(q.x) * .866 + q.y * .5, -q.y), .2); if (a < .5) discard;
      #elif KIND == 6
        a = smoothstep(.5, 0., length(p)) * .13;
      #else
        a = smoothstep(.5, .05, length(p)); a *= a;
      #endif
      #if KIND == 0 || KIND == 3
        a *= .55 + .45 * sin(time * (1. + s.x * 3.) + s.y * 40.);
      #endif
        gl_FragColor = vec4(mix(c1, c2, step(.5, s.z)), a * fade * alpha); }` })
  const p = new T.Points(g, m); p.frustumCulled = false; p.userData.u = u; return p
}

// Soft visible cone under a lamp, for the many small lights that have no shadow map
export function cone(color, r = 2, h = 4, k = .5) {
  const g = new T.CylinderGeometry(.06, r, h, 40, 1, true); g.translate(0, -h / 2, 0)
  return new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false, uniforms: { c: { value: new T.Color(color) }, k: { value: k }, h: { value: h }, time }, vertexShader: 'varying vec3 n, e; varying float y; uniform float h; void main(){ y = -position.y / h; vec4 m = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = normalize(-m.xyz); gl_Position = projectionMatrix * m; }', fragmentShader: 'varying vec3 n, e; varying float y; uniform vec3 c; uniform float k; void main(){ float f = pow(abs(dot(normalize(n), normalize(e))), 2.4); gl_FragColor = vec4(c, f * k * pow(1. - y, 1.6)); }' }))
}

// Neon lettering drawn once and lit past white, so it blooms
export function sign(text, color, { w = 512, h = 160, font = '800 118px Anybody', power = 3.2, box = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.font = font + ', sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'
  if (box) { g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.roundRect(12, 12, w - 24, h - 24, 26); g.stroke() } g.fillStyle = '#fff'; g.fillText(text, w / 2, h / 2 + 6, w - 60)
  const m = new T.MeshBasicMaterial({ map: drawn(c), color: new T.Color(color).multiplyScalar(power), transparent: true, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), o = new T.Mesh(new T.PlaneGeometry(w / 256, h / 256), m); o.userData.base = m.color.clone(); return o
}

// Leaves: flat cards with everything outside the leaf cut away, swaying in the vertex shader
export function foliage(n, place, { size = 1, tint = '#fff', wind = 1 } = {}) {
  const g = new T.PlaneGeometry(1, 1, 1, 4); g.translate(0, .5, 0); const m = new T.MeshStandardMaterial({ map: tex('assets/tex/leaves.webp'), color: tint, alphaTest: .45, side: T.DoubleSide, roughness: .5 })
  m.onBeforeCompile = s => { s.uniforms.time = time; s.uniforms.wind = { value: wind }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time, wind; attribute vec2 cell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = uv * vec2(.48, .5) + cell * .5 + vec2(.01, 0.);').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat w0 = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z; transformed.x += sin(time * 1.3 * wind + w0) * .07 * position.y * position.y; transformed.z += (cos(time * .9 * wind + w0 * 1.3) * .08 + .22) * position.y * position.y;') }
  const o = new T.InstancedMesh(g, m, n), cell = new Float32Array(n * 2), d = new T.Object3D(), r = seeded(n * 7 + 3)
  for (let i = 0; i < n; i++) { d.scale.setScalar(size * (.7 + r() * .7)); d.rotation.set(0, r() * 6.28, 0); place(d, i, r); d.updateMatrix(); o.setMatrixAt(i, d.matrix); const c = d.cell ?? (r() * 4 | 0); cell[i * 2] = c % 2; cell[i * 2 + 1] = c > 1 ? 0 : 1 }
  g.setAttribute('cell', new T.InstancedBufferAttribute(cell, 2)); o.frustumCulled = false; o.receiveShadow = true; return o
}

export const spot = (color, power, from, to, angle = .5, pen = .5, shadowSize = 1024) => { const l = new T.SpotLight(color, power, 0, angle, pen, 1.2); l.position.set(...from); l.target.position.set(...to); if (shadowSize) { l.castShadow = true; l.shadow.mapSize.setScalar(shadowSize); l.shadow.radius = 3; l.shadow.blurSamples = 8; l.shadow.bias = -.0004; l.shadow.normalBias = .02; l.shadow.camera.near = 2; l.shadow.camera.far = 34 } return l }
export const C = c => new T.Color(c)
