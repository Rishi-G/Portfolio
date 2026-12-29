// The film stage: everything that happens to the picture after the 3D scene is drawn.
// Order: mirror pass, sky, scene in HDR, light shafts, depth of field, bloom, then motion blur, grading and grain.
import * as T from '../vendor/three.min.js'

const VERT = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }'
const COMMON = `
precision highp float; varying vec2 v;
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float viewZ(float d, vec2 nf){ return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }`

export const TIERS = [
  { dpr: .8, msaa: 0, mirror: .3, steps: 9, vol: .3, taps: 12, sky: .2, shadow: 512 },
  { dpr: 1.1, msaa: 2, mirror: .4, steps: 12, vol: .36, taps: 16, sky: .26, shadow: 512 },
  { dpr: 1.35, msaa: 2, mirror: .5, steps: 16, vol: .42, taps: 22, sky: .32, shadow: 1024 },
  { dpr: 1.75, msaa: 4, mirror: .6, steps: 24, vol: .5, taps: 32, sky: .4, shadow: 1024 },
]

export function createPost(r, noise) {
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), flat = new T.Scene(), ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); flat.add(quad); quad.frustumCulled = false
  const mat = (fragmentShader, uniforms, defines = {}) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: COMMON + fragmentShader, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), defines, depthTest: false, depthWrite: false, blending: T.NoBlending, toneMapped: false })
  const rt = (depth) => { const t = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: !!depth }); if (depth === 2) t.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); return t }
  const main = rt(2), mirror = rt(1), sky = rt(), vol = rt(), half = rt(), dof = rt(), chain = [0, 1, 2, 3, 4].map(() => rt()), up = [0, 1, 2, 3].map(() => rt())
  const pass = (m, target) => { quad.material = m; r.setRenderTarget(target); r.render(flat, ortho) }
  const V2 = (x = 0, y = 0) => new T.Vector2(x, y), M4 = () => new T.Matrix4(), V3 = (x = 0, y = x, z = x) => new T.Vector3(x, y, z)

  // Light shafts: march each ray through the lamp's own shadow map, so whatever blocks the lamp cuts the beam.
  const volume = mat(`
    uniform sampler2D depth, shade, noise; uniform mat4 world, shadow; uniform vec2 nf, fov; uniform vec3 eye, lamp, aim, tint; uniform vec2 cone; uniform float reach, power, time, fogginess, far;
    float fogAt(vec3 p){ float a = texture2D(noise, p.xz * .045 + vec2(time * .012, p.y * .06)).r, b = texture2D(noise, p.xy * .11 - vec2(time * .02, p.z * .05)).g; return mix(1., smoothstep(.22, .8, a * .62 + b * .38) * 2.1, fogginess); }
    void main(){
      float z = viewZ(texture2D(depth, v).r, nf); vec3 ray = mat3(world) * vec3((v * 2. - 1.) * fov * z, -z); float L = min(length(ray), far); ray = normalize(ray); float s = L / float(STEPS), t = s * ign(gl_FragCoord.xy + fract(time) * 61.), sum = 0.;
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

  const small = mat(`uniform sampler2D map, depth; uniform vec2 nf, px; uniform vec3 lens;
    void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i & 1), float(i >> 1)) - .5; vec3 s = texture2D(map, v + o * px).rgb; c += min(s, vec3(24.)); }
      float z = viewZ(texture2D(depth, v).r, nf), k = clamp((z - lens.x) / z * lens.y, -1., 1.); k = sign(k) * max(0., abs(k) - lens.z); gl_FragColor = vec4(c * .25, k); }`, { map: main.texture, depth: main.depthTexture, nf: V2(), px: V2(), lens: V3() })
  // Depth of field: a spiral of samples, each counted only if its own blur is wide enough to reach this pixel
  const bokeh = mat(`uniform sampler2D map; uniform vec2 px; uniform float size;
    void main(){ vec4 c = texture2D(map, v); vec3 sum = c.rgb; float n = 1., own = abs(c.a), a = ign(gl_FragCoord.xy) * 6.283, wide = own;
      for (int i = 1; i < TAPS; i++) { float q = sqrt(float(i) / float(TAPS)); a += 2.39996; vec4 s = texture2D(map, v + vec2(cos(a), sin(a)) * q * size * px); float b = abs(s.a); if (s.a > c.a) b = min(b, own * 1.6); float w = smoothstep(q - .14, q + .06, b); sum += s.rgb * w; n += w; wide = max(wide, w * b); }
      gl_FragColor = vec4(sum / n, max(own, wide * .85)); }`, { map: half.texture, px: V2(), size: 12 }, { TAPS: 22 })

  const down = mat(`uniform sampler2D map; uniform vec2 px; uniform float cut;
    vec3 g(vec2 o){ return texture2D(map, v + o * px).rgb; }
    void main(){ vec3 c = g(vec2(0.)) * .25 + (g(vec2(1.,1.)) + g(vec2(-1.,1.)) + g(vec2(1.,-1.)) + g(vec2(-1.,-1.))) * .125 + (g(vec2(2.,0.)) + g(vec2(-2.,0.)) + g(vec2(0.,2.)) + g(vec2(0.,-2.))) * .0625;
      if (cut > 0.) { float m = max(c.r, max(c.g, c.b)); c *= clamp((m - cut) / max(m, .001), 0., 1.); c = min(c, vec3(10.)); } gl_FragColor = vec4(c, 1.); }`, { map: null, px: V2(), cut: 0 })
  const lift = mat(`uniform sampler2D map, add; uniform vec2 px; uniform float k;
    vec3 g(float x, float y){ return texture2D(map, v + vec2(x, y) * px).rgb; }
    void main(){ vec3 c = g(0.,0.) * 4. + (g(1.,0.) + g(-1.,0.) + g(0.,1.) + g(0.,-1.)) * 2. + g(1.,1.) + g(-1.,1.) + g(1.,-1.) + g(-1.,-1.); gl_FragColor = vec4(c / 16. * k + texture2D(add, v).rgb, 1.); }`, { map: null, add: null, px: V2(), k: 1 })

  const last = mat(`
    uniform sampler2D map, soft, glow, beams, depth; uniform mat4 back; uniform vec2 px, vpx, res, nf, fov; uniform vec3 low, mid, high, ink; uniform vec4 look, veil; uniform float time, rush, wipe, streak, grain;
    vec3 film(vec3 x){ x *= look.x; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    float cells(vec2 p, float t){ // a field of triangles that grows until it covers the picture
      const float H = .8660254; p *= 7.; vec2 q = vec2(p.x, p.y / H); float row = floor(q.y); float fx = q.x + mod(row, 2.) * .5, col = floor(fx); vec2 f = vec2(fract(fx), fract(q.y)); bool flip = f.y > 1. - abs(f.x * 2. - 1.); 
      vec2 c; float e; if (!flip) { e = min(f.y, min(f.x * 2. - f.y, 2. - f.x * 2. - f.y) * .5) * 3.; c = vec2(col, row); } else { vec2 h = vec2(f.x < .5 ? f.x + .5 : f.x - .5, 1. - f.y); e = min(h.y, min(h.x * 2. - h.y, 2. - h.x * 2. - h.y) * .5) * 3.; c = vec2(col + (f.x < .5 ? 0. : 1.), row + .5); }
      float n = fract(sin(dot(c, vec2(12.98, 78.2))) * 43758.5), k = clamp(t * 1.9 - n * .45 - .45 * clamp(length((v - .5) * vec2(res.x / res.y, 1.)), 0., 1.), 0., 1.); return step(1. - k, clamp(e, 0., 1.) + .001) * step(.001, k); }
    void main(){
      float z = viewZ(texture2D(depth, v).r, nf); vec4 w = back * vec4((v * 2. - 1.) * fov * z, -z, 1.); vec2 vel = (v - (w.xy / w.w * .5 + .5)) * streak; vel += (v - .5) * rush; float m = length(vel); vel *= min(1., .06 / max(m, 1e-4)); if (m < .0006) vel = vec2(0.);
      vec3 c = vec3(0.); float j = ign(gl_FragCoord.xy + fract(time) * 47.) - .5; vec2 ab = (v - .5) * (.0012 + abs(rush) * .03) * dot(v - .5, v - .5) * 4.;
      for (int i = 0; i < 7; i++) { vec2 u = v + vel * ((float(i) + j) / 6. - .5); c.r += texture2D(map, u + ab).r; c.g += texture2D(map, u).g; c.b += texture2D(map, u - ab).b; if (vel.x == 0. && vel.y == 0. && i == 0) { c *= 7.; break; } } c /= 7.;
      vec4 s = texture2D(soft, v); c = mix(c, s.rgb, smoothstep(.05, .22, s.a));
      vec3 b = vec3(0.); for (int i = 0; i < 4; i++) { float a = float(i) * 1.5708 + j * 3.; b += texture2D(beams, v + vec2(cos(a), sin(a)) * vpx * 1.3).rgb; } c += b * .25;
      c = mix(c, texture2D(glow, v).rgb, .04) + texture2D(glow, v).rgb * look.y;
      c *= 1. - veil.z * smoothstep(veil.x, veil.y, veil.w > .5 ? v.y : v.x);
      c = film(c); float y = dot(c, vec3(.2126, .7152, .0722));
      c += low * (1. - smoothstep(0., .5, y)) * .5; c *= mix(vec3(1.), mid, smoothstep(0., .4, y) * (1. - smoothstep(.5, 1., y))); c *= mix(vec3(1.), high, smoothstep(.45, 1., y));
      c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, look.z); c *= 1. - look.w * smoothstep(.25, .85, length((v - .5) * vec2(1., .85)));
      c = pow(max(c, 0.), vec3(1. / 2.2)); c += (ign(gl_FragCoord.xy + fract(time * 7.) * 100.) - .5) * grain;
      c = mix(c, ink, cells((v - .5) * vec2(res.x / res.y, 1.), wipe)); gl_FragColor = vec4(c, 1.); }`,
    { map: main.texture, soft: dof.texture, glow: up[0].texture, beams: vol.texture, depth: main.depthTexture, back: M4(), px: V2(), vpx: V2(), res: V2(1, 1), nf: V2(), fov: V2(), low: V3(0), mid: V3(1), high: V3(1), ink: V3(0), look: new T.Vector4(1, .3, 1, .3), veil: new T.Vector4(0, 1, 0, 0), time: 0, rush: 0, wipe: 0, streak: 1, grain: .035 })

  const api = { main, mirror, sky, last, volume, tier: TIERS[2], pass, mat }
  api.setSize = (w, h, tier) => {
    api.tier = tier; r.setPixelRatio(tier.dpr); r.setSize(w, h, false); const W = Math.round(w * tier.dpr), H = Math.round(h * tier.dpr), S = (t, k) => t.setSize(Math.max(2, Math.round(W * k)), Math.max(2, Math.round(H * k)))
    if (main.samples !== tier.msaa) { main.samples = tier.msaa; main.dispose() } S(main, 1); S(mirror, tier.mirror); S(sky, tier.sky); S(vol, tier.vol); S(half, .5); S(dof, .5); chain.forEach((t, i) => S(t, .5 / 2 ** (i + (tier.dpr > 1.2 ? 1 : 0)))); up.forEach((t, i) => S(t, .5 / 2 ** (i + (tier.dpr > 1.2 ? 1 : 0))))
    volume.defines.STEPS = tier.steps; volume.needsUpdate = true; bokeh.defines.TAPS = tier.taps; bokeh.needsUpdate = true
    last.uniforms.res.value.set(W, H); last.uniforms.px.value.set(1 / W, 1 / H); last.uniforms.vpx.value.set(1 / vol.width, 1 / vol.height); small.uniforms.px.value.set(1 / W, 1 / H); bokeh.uniforms.px.value.set(1 / half.width, 1 / half.height)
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

  const fov = V2(), vp = M4(), prev = M4(), ld = V3(), lp = V3(); let known = null
  api.render = (set, cam, time) => {
    const S = set.style, L = set.key, t = api.tier; cam.updateMatrixWorld(); r.shadowMap.needsUpdate = true
    r.setRenderTarget(main); r.clear(); r.render(set.scene, cam)
    vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fov.set(cam.aspect * Math.tan(cam.fov * Math.PI / 360), Math.tan(cam.fov * Math.PI / 360)); if (known !== set) prev.copy(vp)
    if (L && L.shadow.map && S.beam > 0) {
      const u = volume.uniforms; u.shade.value = L.shadow.map.texture; u.world.value.copy(cam.matrixWorld); u.nf.value.set(cam.near, cam.far); u.fov.value.copy(fov); u.shadow.value.copy(L.shadow.matrix); cam.getWorldPosition(u.eye.value); L.getWorldPosition(lp); L.target.getWorldPosition(ld).sub(lp).normalize(); u.lamp.value.copy(lp); u.aim.value.copy(ld); u.cone.value.set(Math.cos(L.angle), Math.cos(L.angle * (1 - L.penumbra))); u.tint.value.set(L.color.r, L.color.g, L.color.b); u.reach.value = S.reach || 24; u.power.value = S.beam; u.time.value = time; u.fogginess.value = S.smoke ?? .7; u.far.value = S.volFar || 26; pass(volume, vol)
    } else { r.setRenderTarget(vol); r.clear() }
    small.uniforms.nf.value.set(cam.near, cam.far); small.uniforms.lens.value.set(set.focus || 11, S.blur ?? 2, .02); pass(small, half); bokeh.uniforms.size.value = half.height * .022; pass(bokeh, dof)
    let src = half; chain.forEach((c, i) => { down.uniforms.map.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.cut.value = i ? 0 : S.cut ?? .9; pass(down, c); src = c })
    for (let i = 3; i >= 0; i--) { lift.uniforms.map.value = src.texture; lift.uniforms.add.value = chain[i].texture; lift.uniforms.px.value.set(1 / src.width, 1 / src.height); lift.uniforms.k.value = .85; pass(lift, up[i]); src = up[i] }
    const u = last.uniforms; u.back.value.multiplyMatrices(prev, cam.matrixWorld); u.nf.value.set(cam.near, cam.far); u.fov.value.copy(fov); u.low.value.setFromColor(S.low); u.mid.value.setFromColor(S.mid); u.high.value.setFromColor(S.high); u.look.value.set(S.expose ?? 1, S.glow ?? .5, S.sat ?? 1.05, S.edge ?? .35); u.time.value = time; pass(last, null); prev.copy(vp); known = set
  }
  return api
}
