// The film stage: everything that happens to the picture after the 3D scene is drawn.
// Order: mirror pass, sky, scene in HDR, light shafts, depth of field, particles, bloom, motion blur and grading,
// then edge smoothing, and last the app screens and song covers, drawn once more at the display's own resolution.
// Nothing here uses random noise: every blur has a fixed pattern followed by a smoothing pass, so the picture stays clean.
import * as T from '../vendor/three.min.js'
import { film } from './kit.js'

const VERT = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }'
const COMMON = `
precision highp float; varying vec2 v;
bool bad(vec3 c){ float s = c.r + c.g + c.b; return isnan(s) || isinf(s); } // a pixel the graphics card could not work out
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float viewZ(float d, vec2 nf){ return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }`

export const TIERS = [
  { dpr: 1, msaa: 2, mirror: .5, steps: 12, vol: .3, taps: 26, sky: .3, soft: 260 },
  { dpr: 1.25, msaa: 4, mirror: .5, steps: 16, vol: .3, taps: 32, sky: .3, soft: 300 },
  { dpr: 1.6, msaa: 4, mirror: .5, steps: 20, vol: .28, taps: 40, sky: .3, soft: 340 },
  { dpr: 2, msaa: 4, mirror: .5, steps: 26, vol: .25, taps: 48, sky: .3, soft: 380 },
]

export function createPost(r, noise) {
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), flat = new T.Scene(), ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); flat.add(quad); quad.frustumCulled = false
  const mat = (fragmentShader, uniforms, defines = {}) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: COMMON + fragmentShader, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), defines, depthTest: false, depthWrite: false, blending: T.NoBlending, toneMapped: false })
  const rt = (depth) => { const t = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: !!depth }); if (depth === 2) t.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); return t }
  const byte = () => new T.WebGLRenderTarget(4, 4, { depthBuffer: false })
  const main = rt(2), mirror = rt(1), sky = rt(), sky0 = rt(), vol = rt(), vol0 = rt(), half = rt(), dof0 = rt(), dof = rt(), comp = rt(), pre = rt(), ldr = byte(), ldr2 = byte(), chain = [0, 1, 2, 3, 4].map(() => rt()), up = [0, 1, 2, 3].map(() => rt())
  mirror.texture.generateMipmaps = true; mirror.texture.minFilter = T.LinearMipmapLinearFilter
  const pass = (m, target) => { quad.material = m; r.setRenderTarget(target); r.render(flat, ortho) }
  const V2 = (x = 0, y = 0) => new T.Vector2(x, y), M4 = () => new T.Matrix4(), V3 = (x = 0, y = x, z = x) => new T.Vector3(x, y, z)

  // Light shafts: march each ray through the lamp's own shadow map, so whatever blocks the lamp cuts the beam.
  const volume = mat(`
    uniform sampler2D depth, shade, noise; uniform mat4 world, shadow; uniform vec2 nf, fov; uniform vec3 eye, lamp, aim, tint; uniform vec2 cone; uniform float reach, power, time, fogginess, far;
    float fogAt(vec3 p){ float a = texture2D(noise, p.xz * .045 + vec2(time * .012, p.y * .06)).r, b = texture2D(noise, p.xy * .11 - vec2(time * .02, p.z * .05)).g; return mix(1., smoothstep(.22, .8, a * .62 + b * .38) * 2.1, fogginess); }
    void main(){
      float z = viewZ(texture2D(depth, v).r, nf); vec3 ray = mat3(world) * vec3((v * 2. - 1.) * fov * z, -z); float L = min(length(ray), far); ray = normalize(ray); float s = L / float(STEPS), t = s * ign(gl_FragCoord.xy), sum = 0.;
      float g = .55, mu; 
      for (int i = 0; i < STEPS; i++) {
        vec3 p = eye + ray * t, l = p - lamp; float q = length(l); l /= q; float c = dot(l, aim), spot = smoothstep(cone.x, cone.y, c);
        if (spot > 0. && q < reach) {
          vec4 k = shadow * vec4(p, 1.); k.xyz /= k.w; vec2 m = texture2D(shade, k.xy).rg; float vis = 1.;
          if (k.x > 0. && k.x < 1. && k.y > 0. && k.y < 1. && k.z < 1.) vis = 1. - smoothstep(0., .0025, k.z - m.x - .0006);
          mu = dot(ray, -l); float ph = (1. - g * g) / pow(1. + g * g - 2. * g * mu, 1.5);
          sum += spot * vis * ph * fogAt(p) * (1. - q / reach) * s / (1. + q * q * .012);
        }
        t += s;
      }
      gl_FragColor = vec4(tint * sum * power * .021, 1.);
    }`, { depth: main.depthTexture, shade: null, noise, world: M4(), nf: V2(), fov: V2(), shadow: M4(), eye: V3(), lamp: V3(), aim: V3(), tint: V3(1), cone: V2(), reach: 20, power: 1, time: 0, fogginess: .7, far: 40 }, { STEPS: 16 })

  // A plain two-way blur, used to smooth the light shafts and the clouds
  const smooth = mat(`uniform sampler2D map; uniform vec2 dir; void main(){ vec3 c = texture2D(map, v).rgb * .204; c += (texture2D(map, v + dir * 1.41).rgb + texture2D(map, v - dir * 1.41).rgb) * .304; c += (texture2D(map, v + dir * 3.29).rgb + texture2D(map, v - dir * 3.29).rgb) * .094; gl_FragColor = vec4(c, 1.); }`, { map: null, dir: V2() })
  const wash = (a, b, times = 1) => { for (let i = 0; i < times; i++) { smooth.uniforms.map.value = a.texture; smooth.uniforms.dir.value.set((1 + i) / a.width, 0); pass(smooth, b); smooth.uniforms.map.value = b.texture; smooth.uniforms.dir.value.set(0, (1 + i) / a.height); pass(smooth, a) } }

  // Depth of field. Everything inside the scene's focus range stays untouched; blur starts only outside it.
  const COC = `uniform vec2 nf; uniform vec4 lens; float coc(float d){ float z = viewZ(d, nf), k = z > lens.x + lens.w ? (z - lens.x - lens.w) / z : z < lens.x - lens.z ? (z - lens.x + lens.z) / z : 0.; return clamp(k * lens.y, -1., 1.); }`
  const small = mat(`uniform sampler2D map, depth; uniform vec2 px; ${COC}
    void main(){ vec3 c = vec3(0.); float n = 0., a = 0.; for (int i = 0; i < 4; i++) { vec2 u = v + (vec2(float(i & 1), float(i >> 1)) - .5) * .5 * px; float k = coc(texture2D(depth, u).r); vec3 s = texture2D(map, u).rgb; if (bad(s)) continue; s = clamp(s, 0., 12.); float w = (abs(k) + .02) / (1. + max(s.r, max(s.g, s.b)) * .25); c += s * w; n += w; if (abs(k) > abs(a)) a = k; } gl_FragColor = vec4(c / max(n, .0001), a); }`, { map: main.texture, depth: main.depthTexture, nf: V2(), px: V2(), lens: new T.Vector4() })
  const bokeh = mat(`uniform sampler2D map; uniform vec2 px; uniform float size;
    void main(){ vec4 c = texture2D(map, v); float own = abs(c.a), n = .6, near = 0., a = 0.; vec3 sum = c.rgb * n;
      for (int i = 1; i < TAPS; i++) { float q = sqrt(float(i) / float(TAPS)); a += 2.39996; vec4 s = texture2D(map, v + vec2(cos(a), sin(a)) * q * size * px); float b = s.a < 0. ? -s.a : min(s.a, own * 1.5), w = smoothstep(q - .16, q + .08, b); sum += s.rgb * w; n += w; if (s.a < 0.) near += w; }
      gl_FragColor = vec4(sum / n, clamp(near / float(TAPS) * 2.2, 0., 1.)); }`, { map: half.texture, px: V2(), size: 12 }, { TAPS: 32 })
  const fill = mat(`uniform sampler2D map, guide; uniform vec2 px; void main(){ vec4 sum = vec4(0.); float n = 0., near = 0.; for (int x = -2; x < 3; x++) for (int y = -2; y < 3; y++) { vec2 o = vec2(float(x), float(y)), u = v + o * px; vec4 s = texture2D(map, u); float g = exp(-dot(o, o) * .28), w = g * (abs(texture2D(guide, u).a) + s.a + .01); sum.rgb += s.rgb * w; n += w; near += s.a * g; sum.a += g; } gl_FragColor = vec4(sum.rgb / n, near / sum.a); }`, { map: dof0.texture, guide: half.texture, px: V2() })
  const join = mat(`uniform sampler2D map, soft, beams, depth; ${COC}
    void main(){ vec4 c = texture2D(map, v), s = texture2D(soft, v); float k = abs(coc(texture2D(depth, v).r)); if (bad(c.rgb)) c = vec4(s.rgb, 1.); c.rgb = mix(c.rgb, s.rgb, max(smoothstep(.04, .22, k), s.a)); gl_FragColor = vec4(c.rgb + texture2D(beams, v).rgb * clamp(c.a, 0., 1.), clamp(c.a, 0., 1.)); }`, { map: main.texture, soft: dof.texture, beams: vol.texture, depth: main.depthTexture, nf: V2(), lens: new T.Vector4() })

  const down = mat(`uniform sampler2D map; uniform vec2 px; uniform float cut;
    vec3 g(vec2 o){ return texture2D(map, v + o * px).rgb; }
    void main(){ vec3 c = g(vec2(0.)) * .25 + (g(vec2(1.,1.)) + g(vec2(-1.,1.)) + g(vec2(1.,-1.)) + g(vec2(-1.,-1.))) * .125 + (g(vec2(2.,0.)) + g(vec2(-2.,0.)) + g(vec2(0.,2.)) + g(vec2(0.,-2.))) * .0625;
      if (cut > 0.) { float m = max(c.r, max(c.g, c.b)); c *= clamp((m - cut) / max(m, .001), 0., 1.); c = min(c, vec3(10.)); } gl_FragColor = vec4(c, 1.); }`, { map: null, px: V2(), cut: 0 })
  const lift = mat(`uniform sampler2D map, add; uniform vec2 px; uniform float k;
    vec3 g(float x, float y){ return texture2D(map, v + vec2(x, y) * px).rgb; }
    void main(){ vec3 c = g(0.,0.) * 4. + (g(1.,0.) + g(-1.,0.) + g(0.,1.) + g(0.,-1.)) * 2. + g(1.,1.) + g(-1.,1.) + g(1.,-1.) + g(-1.,-1.); gl_FragColor = vec4(c / 16. * k + texture2D(add, v).rgb, 1.); }`, { map: null, add: null, px: V2(), k: 1 })

  const last = mat(`
    uniform sampler2D map, glow, depth; uniform mat4 back; uniform vec2 nf, fov; uniform vec3 low, mid, high; uniform vec4 look, veil; uniform float rush, streak;
    vec3 film(vec3 x){ x *= look.x; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, .0031), vec3(.41667)) - .055, step(.0031308, c)); }
    void main(){
      float z = viewZ(texture2D(depth, v).r, nf); vec4 w = back * vec4((v * 2. - 1.) * fov * z, -z, 1.); vec2 vel = (v - (w.xy / w.w * .5 + .5)) * streak; vel += (v - .5) * rush; float m = length(vel); vel *= min(1., .014 / max(m, 1e-4)); vel *= smoothstep(.0012, .004, m);
      vec4 c = texture2D(map, v); if (vel.x != 0. || vel.y != 0.) { for (int i = 1; i < 6; i++) { float k = float(i) / 10.; c += texture2D(map, v + vel * k) + texture2D(map, v - vel * k); } c /= 11.; }
      vec3 raw = srgb(clamp(c.rgb, 0., 1.)), g = texture2D(glow, v).rgb; c.rgb += g * look.y;
      c.rgb *= 1. - veil.z * smoothstep(veil.x, veil.y, veil.w > .5 ? v.y : v.x);
      vec3 p = film(c.rgb); float y = dot(p, vec3(.2126, .7152, .0722));
      p += low * (1. - smoothstep(0., .5, y)) * .4; p *= mix(vec3(1.), mid, smoothstep(0., .4, y) * (1. - smoothstep(.5, 1., y))); p *= mix(vec3(1.), high, smoothstep(.45, 1., y));
      p = mix(vec3(dot(p, vec3(.2126, .7152, .0722))), p, look.z); p *= 1. - look.w * smoothstep(.25, .85, length((v - .5) * vec2(1., .85)));
      gl_FragColor = vec4(mix(raw, srgb(clamp(p, 0., 1.)), clamp(c.a, 0., 1.)), 1.); }`,
    { map: comp.texture, glow: up[0].texture, depth: main.depthTexture, back: M4(), nf: V2(), fov: V2(), low: V3(0), mid: V3(1), high: V3(1), look: new T.Vector4(1, .3, 1, .3), veil: new T.Vector4(0, 1, 0, 0), rush: 0, streak: 1 })

  // Edge smoothing, done on the finished picture so bright edges are smoothed as well
  const edge = mat(`uniform sampler2D map; uniform vec2 px; float L(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
    void main(){ vec3 m = texture2D(map, v).rgb; float M = L(m), n = L(texture2D(map, v + vec2(0., px.y)).rgb), s = L(texture2D(map, v - vec2(0., px.y)).rgb), e = L(texture2D(map, v + vec2(px.x, 0.)).rgb), w = L(texture2D(map, v - vec2(px.x, 0.)).rgb), hi = max(M, max(max(n, s), max(e, w))), lo = min(M, min(min(n, s), min(e, w))), range = hi - lo;
      if (range < max(.03, hi * .10)) { gl_FragColor = vec4(m, 1.); return; }
      float ne = L(texture2D(map, v + px).rgb), sw = L(texture2D(map, v - px).rgb), nw = L(texture2D(map, v + vec2(-px.x, px.y)).rgb), se = L(texture2D(map, v + vec2(px.x, -px.y)).rgb);
      float eh = abs(nw + sw - 2. * w) + 2. * abs(n + s - 2. * M) + abs(ne + se - 2. * e), ev = abs(nw + ne - 2. * n) + 2. * abs(w + e - 2. * M) + abs(sw + se - 2. * s); bool hz = eh >= ev;
      float a = hz ? s : w, b = hz ? n : e, ga = abs(a - M), gb = abs(b - M), st = hz ? px.y : px.x, avg, gr = .25 * max(ga, gb); if (ga >= gb) { st = -st; avg = .5 * (a + M); } else avg = .5 * (b + M);
      vec2 u = v + (hz ? vec2(0., st * .5) : vec2(st * .5, 0.)), o = hz ? vec2(px.x, 0.) : vec2(0., px.y), p = u - o, q = u + o; float dp = L(texture2D(map, p).rgb) - avg, dq = L(texture2D(map, q).rgb) - avg; bool fp = abs(dp) >= gr, fq = abs(dq) >= gr;
      for (int i = 0; i < 10; i++) { float k = i < 3 ? 1. : i < 7 ? 2. : 4.; if (!fp) { p -= o * k; dp = L(texture2D(map, p).rgb) - avg; fp = abs(dp) >= gr; } if (!fq) { q += o * k; dq = L(texture2D(map, q).rgb) - avg; fq = abs(dq) >= gr; } if (fp && fq) break; }
      float A = hz ? v.x - p.x : v.y - p.y, B = hz ? q.x - v.x : q.y - v.y; bool near = A < B; float off = -min(A, B) / (A + B) + .5; off = ((near ? dp : dq) < 0.) != (M - avg < 0.) ? off : 0.;
      float sub = clamp(abs((2. * (n + s + e + w) + ne + nw + se + sw) / 12. - M) / range, 0., 1.); sub = sub * sub * (3. - 2. * sub); off = max(off, sub * sub * .6); vec2 f = v; if (hz) f.y += off * st; else f.x += off * st; gl_FragColor = vec4(texture2D(map, f).rgb, 1.); }`, { map: ldr.texture, px: V2() })

  // To the display: enlarge with a curve that keeps edges crisp, sharpen a little, then the triangle wipe between scenes
  const show = mat(`uniform sampler2D map; uniform vec2 res, out0; uniform vec3 ink; uniform float wipe, crisp;
    float cells(vec2 p, float t){ // a field of triangles that grows until it covers the picture
      const float H = .8660254; p *= 7.; vec2 q = vec2(p.x, p.y / H); float row = floor(q.y); float fx = q.x + mod(row, 2.) * .5, col = floor(fx); vec2 f = vec2(fract(fx), fract(q.y)); bool flip = f.y > 1. - abs(f.x * 2. - 1.);
      vec2 c; float e; if (!flip) { e = min(f.y, min(f.x * 2. - f.y, 2. - f.x * 2. - f.y) * .5) * 3.; c = vec2(col, row); } else { vec2 h = vec2(f.x < .5 ? f.x + .5 : f.x - .5, 1. - f.y); e = min(h.y, min(h.x * 2. - h.y, 2. - h.x * 2. - h.y) * .5) * 3.; c = vec2(col + (f.x < .5 ? 0. : 1.), row + .5); }
      float n = fract(sin(dot(c, vec2(12.98, 78.2))) * 43758.5), k = clamp(t * 1.9 - n * .45 - .45 * clamp(length((v - .5) * vec2(res.x / res.y, 1.)), 0., 1.), 0., 1.), aa = 21. / out0.y; return smoothstep(1. - k - aa, 1. - k + aa, clamp(e, 0., 1.) + aa) * step(.001, k); }
    vec3 curve(vec2 u){ vec2 p = u * res, t1 = floor(p - .5) + .5, f = p - t1, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2, a = (t1 - 1.) / res, b = (t1 + w2 / w12) / res, c = (t1 + 2.) / res;
      vec4 s = vec4(texture2D(map, vec2(b.x, a.y)).rgb, 1.) * w12.x * w0.y + vec4(texture2D(map, vec2(a.x, b.y)).rgb, 1.) * w0.x * w12.y + vec4(texture2D(map, b).rgb, 1.) * w12.x * w12.y + vec4(texture2D(map, vec2(c.x, b.y)).rgb, 1.) * w3.x * w12.y + vec4(texture2D(map, vec2(b.x, c.y)).rgb, 1.) * w12.x * w3.y; return s.rgb / s.a; }
    void main(){ vec3 c = curve(v), n = texture2D(map, v + vec2(0., 1.) / res).rgb, s = texture2D(map, v - vec2(0., 1.) / res).rgb, e = texture2D(map, v + vec2(1., 0.) / res).rgb, w = texture2D(map, v - vec2(1., 0.) / res).rgb, lo = min(c, min(min(n, s), min(e, w))), hi = max(c, max(max(n, s), max(e, w)));
      c = clamp(c + (c - (n + s + e + w) * .25) * crisp, lo, hi); c += (ign(gl_FragCoord.xy) - .5) / 255.; gl_FragColor = vec4(mix(c, ink, cells((v - .5) * vec2(res.x / res.y, 1.), wipe)), 1.); }`, { map: ldr2.texture, res: V2(1, 1), out0: V2(1, 1), ink: V3(0), wipe: 0, crisp: .35 })

  film.depth.value = main.depthTexture
  const api = { main, mirror, sky, sky0, last, show, volume, wash, tier: TIERS[2], pass, mat }
  api.setSize = (w, h, tier) => {
    api.tier = tier; const own = Math.min(2, devicePixelRatio || 1), q = Math.min(tier.dpr, Math.max(1, own)); r.setPixelRatio(own); r.setSize(w, h, false); const W = Math.round(w * q), H = Math.round(h * q), S = (t, k) => t.setSize(Math.max(2, Math.round(W * k)), Math.max(2, Math.round(H * k))), d = Math.min(.5, tier.soft / H)
    if (main.samples !== tier.msaa) { main.samples = tier.msaa; main.dispose() } for (const t of [main, comp, ldr, ldr2]) S(t, 1); S(mirror, tier.mirror); S(sky, tier.sky); S(sky0, tier.sky); S(vol, tier.vol); S(vol0, tier.vol); for (const t of [half, dof0, dof]) S(t, d); S(pre, .5); chain.forEach((t, i) => S(t, .25 / 2 ** i)); up.forEach((t, i) => S(t, .25 / 2 ** i))
    volume.defines.STEPS = tier.steps; volume.needsUpdate = true; bokeh.defines.TAPS = tier.taps; bokeh.needsUpdate = true
    const P = (m, t) => m.uniforms.px.value.set(1 / t.width, 1 / t.height); P(small, half); P(bokeh, half); P(fill, half); P(edge, main); show.uniforms.res.value.set(W, H); show.uniforms.out0.value.set(r.domElement.width, r.domElement.height); film.res.value.set(W, H); film.out.value.copy(show.uniforms.out0.value)
  }

  // Planar reflection: the scene drawn again from under the floor
  const vcam = new T.PerspectiveCamera(), plane = new T.Plane(), cp = new T.Vector4(), qv = new T.Vector4(), n = new T.Vector3(), eye = new T.Vector3(), tgt = new T.Vector3(), rot = new T.Matrix4()
  api.reflect = (scene, cam, floor, y, matrix) => {
    cam.updateMatrixWorld(); eye.setFromMatrixPosition(cam.matrixWorld); if (eye.y < y + .05) return
    rot.extractRotation(cam.matrixWorld); tgt.set(0, 0, -1).applyMatrix4(rot).add(eye); vcam.position.set(eye.x, 2 * y - eye.y, eye.z); vcam.up.set(0, 1, 0).applyMatrix4(rot); vcam.up.y *= -1; vcam.up.multiplyScalar(-1); tgt.y = 2 * y - tgt.y
    vcam.up.set(0, 1, 0).applyMatrix4(rot).reflect(n.set(0, 1, 0)); vcam.lookAt(tgt); vcam.far = cam.far; vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(cam.projectionMatrix)
    matrix.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse)
    plane.setFromNormalAndCoplanarPoint(n.set(0, 1, 0), tgt.set(0, y, 0)).applyMatrix4(vcam.matrixWorldInverse); cp.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const P = vcam.projectionMatrix, e = P.elements
    qv.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(qv)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w
    floor.visible = false; const auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(mirror); r.clear(); r.render(scene, vcam); r.shadowMap.autoUpdate = auto; floor.visible = true
  }

  // Draws only one layer of the scene over a finished picture: 1 is particles, 2 is screens at full resolution
  const layer = (scene, cam, n, target) => { const bg = scene.background, clear = r.autoClear, auto = r.shadowMap.autoUpdate; scene.background = null; r.autoClear = false; r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false; cam.layers.set(n); r.setRenderTarget(target); r.render(scene, cam); cam.layers.set(0); scene.background = bg; r.autoClear = clear; r.shadowMap.autoUpdate = auto }
  const fov = V2(), vp = M4(), prev = M4(), ld = V3(), lp = V3(); let known = null
  api.render = (set, cam, time) => {
    const S = set.style, L = set.key, t = api.tier; cam.updateMatrixWorld(); r.shadowMap.needsUpdate = true
    r.setRenderTarget(main); r.clear(); r.render(set.scene, cam)
    vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fov.set(cam.aspect * Math.tan(cam.fov * Math.PI / 360), Math.tan(cam.fov * Math.PI / 360)); if (known !== set) prev.copy(vp)
    if (L && L.shadow.map && S.beam > 0) {
      const u = volume.uniforms; u.shade.value = L.shadow.map.texture; u.world.value.copy(cam.matrixWorld); u.nf.value.set(cam.near, cam.far); u.fov.value.copy(fov); u.shadow.value.copy(L.shadow.matrix); cam.getWorldPosition(u.eye.value); L.getWorldPosition(lp); L.target.getWorldPosition(ld).sub(lp).normalize(); u.lamp.value.copy(lp); u.aim.value.copy(ld); u.cone.value.set(Math.cos(L.angle), Math.cos(L.angle * (1 - L.penumbra))); u.tint.value.set(L.color.r, L.color.g, L.color.b); u.reach.value = S.reach || 24; u.power.value = S.beam; u.time.value = time; u.fogginess.value = S.smoke ?? .7; u.far.value = S.volFar || 26; pass(volume, vol)
    } else { r.setRenderTarget(vol); r.clear() }
    wash(vol, vol0, 2)
    film.nf.value.set(cam.near, cam.far); film.lens.value.set(set.focus || 11, S.blur ?? 2, S.near ?? 1.5, S.far ?? 1.5); for (const m of [small, join]) { m.uniforms.nf.value.copy(film.nf.value); m.uniforms.lens.value.copy(film.lens.value) }
    pass(small, half); bokeh.uniforms.size.value = half.height * .021; pass(bokeh, dof0); pass(fill, dof); pass(join, comp)
    layer(set.scene, cam, 1, comp)
    const D = (m, a, b, cut) => { down.uniforms.map.value = a.texture; down.uniforms.px.value.set(1 / a.width, 1 / a.height); down.uniforms.cut.value = cut; pass(m, b) }
    D(down, comp, pre, S.cut ?? .9); let src = pre; for (const c of chain) { D(down, src, c, 0); src = c }
    for (let i = 3; i >= 0; i--) { lift.uniforms.map.value = src.texture; lift.uniforms.add.value = chain[i].texture; lift.uniforms.px.value.set(1 / src.width, 1 / src.height); lift.uniforms.k.value = .85; pass(lift, up[i]); src = up[i] }
    const u = last.uniforms; u.back.value.multiplyMatrices(prev, cam.matrixWorld); u.nf.value.set(cam.near, cam.far); u.fov.value.copy(fov); u.low.value.setFromColor(S.low); u.mid.value.setFromColor(S.mid); u.high.value.setFromColor(S.high); u.look.value.set(S.expose ?? 1, S.glow ?? .5, S.sat ?? 1.05, S.edge ?? .35); pass(last, ldr); pass(edge, ldr2); pass(show, null); prev.copy(vp); known = set
    if (show.uniforms.wipe.value < .001) layer(set.scene, cam, 2, null)
  }
  return api
}
