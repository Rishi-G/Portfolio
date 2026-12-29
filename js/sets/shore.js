// Opening and closing scene: the name standing in water at sunset, under real clouds, with the mark breaking apart.
import * as T from '../../vendor/three.min.js'
import { mark } from '../mark.js'
import { C, PI, at, clamp, ease, foliage, mirrorFloor, mix, particles, pbr, plain, seeded, shadow, sin, cos, min, span, spot, wedges, word } from '../kit.js'

export function shore({ base, post, noise, letters, tier }) {
  const S = base({ fog: ['#c96f3c', .011], env: .5 }), { scene, cam } = S, sun = new T.Vector3(-.30, .085, -1).normalize(), dusk = { value: 0 }
  const style = S.style = { low: C('#0a1c30'), mid: C('#ffe9d2'), high: C('#fff0d6'), glow: .3, cut: 1.5, expose: .54, sat: 1.12, edge: .42, blur: 1.5, near: 3.2, far: 3.4, beam: .7, smoke: .8, reach: 40, volFar: 34 }

  // Sky: light scattered by the air, then clouds marched as a volume and shaded towards the sun
  const skyMat = post.mat(`uniform mat4 inv; uniform vec3 eye, sun; uniform sampler2D noise; uniform float time, dusk;
    float dens(vec3 p){ vec2 w = p.xz * .020 + vec2(time * .0022, 0.); float a = texture2D(noise, w).r, b = texture2D(noise, w * 3.1 + p.y * .03).g, c = texture2D(noise, w * 8.3 - time * .002 + p.y * .07).b; float h = (p.y - 6.) / 5., shape = smoothstep(0., .22, h) * smoothstep(1., .35, h); return clamp((a * .62 + b * .27 + c * .16 - .53 - (1. - shape) * .3) * 5.2, 0., 1.); }
    void main(){ vec4 q = inv * vec4(v * 2. - 1., 1., 1.); vec3 d = normalize(q.xyz / q.w - eye); float y = max(d.y, 0.), mu = max(dot(d, sun), 0.);
      vec3 zen = mix(vec3(.10, .23, .42), vec3(.035, .05, .13), dusk), hor = mix(vec3(1.05, .50, .20), vec3(.62, .17, .13), dusk), warm = mix(vec3(1., .72, .36), vec3(1., .38, .16), dusk);
      vec3 c = mix(hor, zen, pow(smoothstep(0., .62, y), .55)); c += warm * (pow(mu, 6.) * .42 + pow(mu, 48.) * .9) * exp(-y * 2.2); c += warm * smoothstep(.99935, .99975, dot(d, sun)) * 22.;
      if (d.y > .015) { float t0 = 6. / d.y, t1 = 11. / d.y; if (t0 < 260.) { t1 = min(t1, t0 + 90.); float s = (t1 - t0) / float(STEPS), t = t0 + s * ign(gl_FragCoord.xy), tr = 1.; vec3 sum = vec3(0.);
        for (int i = 0; i < STEPS; i++) { vec3 p = d * t; float k = dens(p); if (k > .01) { float l = exp(-(dens(p + sun * 1.6 + vec3(0., .5, 0.)) + dens(p + sun * 4. + vec3(0., .9, 0.))) * 1.5); vec3 lit = warm * (l * 1.25 + pow(mu, 9.) * l * 3.4) + mix(vec3(.17, .16, .23), vec3(.09, .06, .13), dusk) + hor * .16 * (1. - clamp((p.y - 6.) / 5., 0., 1.)); float a = 1. - exp(-k * s * .55); sum += lit * a * tr; tr *= 1. - a; if (tr < .03) break; } t += s; }
        float far = smoothstep(250., 70., t0); c = mix(c, c * tr + sum, far); } }
      gl_FragColor = vec4(c * mix(.58, .85, dusk), 1.); }`, { inv: new T.Matrix4(), eye: new T.Vector3(), sun, noise, time: 0, dusk: 0 }, { STEPS: [14, 18, 24, 32][tier] })
  const vp = new T.Matrix4(), dome = new T.Mesh(new T.SphereGeometry(48, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, toneMapped: false, uniforms: { sky: { value: post.sky.texture }, vp: { value: vp } }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D sky; uniform mat4 vp; varying vec3 d; void main(){ vec4 q = vp * vec4(normalize(vec3(d.x, max(d.y, .3), d.z)), 0.); vec2 u = q.xy / q.w * .5 + .5; gl_FragColor = vec4(min(texture2D(sky, clamp(u, .004, .996)).rgb, vec3(14.)), 1.); }' }))
  dome.renderOrder = -5; dome.frustumCulled = false; scene.add(dome)

  const key = S.key = spot('#ffb067', 900, [-11, 6.2, -21], [1, .2, 0], .46, .8); scene.add(key, key.target)
  const fill = new T.DirectionalLight('#fff0dc', 3.6); fill.position.set(2, 3.5, 9); scene.add(fill)
  const floor = S.floor = mirrorFloor(post, 'asphalt', { size: 120, tile: 30, color: '#123244', wet: 1, water: true, y: -1.5 }); scene.add(floor)

  // Far ridges, each paler than the one before, with leaf-cut undergrowth on the near banks
  const r = seeded(77); [[-22, 3.2, '#2a1413'], [-31, 5.0, '#5e2b1f'], [-40, 6.6, '#95482a']].forEach(([z, h, c], j) => { const s = new T.Shape(); s.moveTo(-46, -3); for (let i = 0; i <= 120; i++) { const x = -46 + i * .77, gap = 1 - .82 * Math.exp(-(((x + 9 - j * 1.2) / (6 + j * 2)) ** 2)); s.lineTo(x, -1.8 + gap * h * (.35 + .4 * Math.abs(sin(x * .21 + j * 2.1)) + .22 * Math.abs(sin(x * .73 + j)) + r() * .1)) } s.lineTo(46, -3); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: c, fog: false })); m.position.z = z; scene.add(m) })
  const rock = pbr('concrete', { color: '#5a4a44', tile: 1.4, bump: 2 }), banks = new T.Group(); [[-7.6, -3.5, 1.7], [-9.2, -1, 1.3], [8.4, -4.6, 2], [10, -1.8, 1.5], [6.6, -8.5, 1.4], [-6, -9, 1.2]].forEach(([x, z, k], i) => { const g = new T.SphereGeometry(1, 14, 10), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const a = p.getX(j), b = p.getY(j), c = p.getZ(j), f = 1 + .22 * sin(a * 5 + i) * cos(b * 4 + c * 3) + .12 * sin(c * 11 + b * 7); p.setXYZ(j, a * f, b * f * .62, c * f) } g.computeVertexNormals(); const m = at(new T.Mesh(g, rock), x, -1.55, z); m.scale.setScalar(k); m.rotation.y = i; banks.add(m) }); scene.add(shadow(banks))
  const leaves = foliage(54, (d, i, q) => { const b = banks.children[i % 6]; const a = q() * 6.28, l = Math.sqrt(q()) * .8; d.position.set(b.position.x + cos(a) * l * b.scale.x, -1.5 + .5 * b.scale.y * (1 - l * .7), b.position.z + sin(a) * l * b.scale.z); d.cell = i % 3 ? 2 + (i % 2) : i % 2 }, { size: 1.5, tint: '#8d7a4a' }); scene.add(leaves)

  // The name
  const ink = new T.MeshPhysicalMaterial({ color: '#fff6e8', roughness: .38, clearcoat: 1, clearcoatRoughness: .1 }), one = word('RISHI', letters, ink, .24), two = word('GAUTAM', letters, ink, .24); scene.add(one, two)
  const pieces = wedges(.62, new T.MeshPhysicalMaterial({ roughness: .26, clearcoat: 1, clearcoatRoughness: .12, bumpMap: null })), mg = new T.Group(); mg.add(pieces); scene.add(mg)
  const bits = mark.map((m, i) => { const a = Math.atan2(m.y, m.x) + (r() - .5) * .7, d = 3.2 + r() * 3.6; return { m, z: (r() - .5) * .34, far: new T.Vector3(cos(a) * d * 1.3, sin(a) * d, -3 + r() * 12), side: new T.Vector3(.6 + r() * 4.4, sin(a) * d * .8, -4 + r() * 7), spin: new T.Vector3(r() - .5, r() - .5, r() - .5).multiplyScalar(10), wait: r() * .3, ph: r() * 6 } })
  const o = new T.Object3D(), motes = particles('ember', tier > 1 ? 260 : 130, { box: [22, 9, 14], color: '#ffb14a', color2: '#ff5a2a', size: .1, bright: 2.2 }); at(motes, 0, 1.6, 0); scene.add(motes)

  S.update = (a, t, dt, f) => {
    const { W, V, tall, look } = f, closing = a.closing, p = closing ? 1 : a.p, out = closing ? 1 - ease(span(a.enter * .3 + a.p * .7, .1, .92)) : span(a.p + a.leave * .3, .1, 1.15), born = closing ? 1 : f.intro
    dusk.value = closing ? 1 : ease(a.p) * .35; skyMat.uniforms.dusk.value = dusk.value; scene.fog.color.set(closing ? '#6e2f2c' : '#c96f3c'); key.color.set(closing ? '#ff7a45' : '#ffb067'); style.expose = closing ? .86 : .54
    const push = closing ? 0 : ease(a.p) * 4.6; cam.position.set(look.x * .5 + sin(t * .2) * .12, .25 + look.y * -.25 + (closing ? 0 : ease(a.p) * .5), 11 - push); cam.lookAt(look.x * .2, .35, 0)
    bits.forEach((b, i) => { const k = ease(span(out, b.wait * .5, .7 + b.wait)), come = ease(clamp(born * 1.6 - b.wait * 2)); o.position.set(b.m.x, b.m.y, b.z + sin(t * .9 + b.ph) * .05 * (1 - k)).lerp(closing ? b.side : b.far, k); o.position.z += (1 - come) * 9; o.position.multiplyScalar(1 + (1 - come) * .6); o.rotation.set(b.spin.x * k + (1 - come) * 3, b.spin.y * k, (b.m.dir > 0 ? 0 : PI) + b.spin.z * k + (1 - come) * 2); o.scale.setScalar(Math.max(.001, come)); o.updateMatrix(); pieces.setMatrixAt(i, o.matrix) }); pieces.instanceMatrix.needsUpdate = true
    const big = tall ? min(W / 5, V / 8.8) : min(V / 7.6, W / 9), g = 1 - ease(span(out, 0, .5)); mg.scale.setScalar(closing ? big * (tall ? 1 : 1.12) : mix(big * 1.45, big * .93, g))
    mg.position.set(closing ? (tall ? 0 : W * .22) : tall ? W * .03 * g : W * .285 * g, closing ? (tall ? V * .21 : .5) : tall ? V * .25 : .28 + V * .145 * g, closing ? 0 : -.4); mg.rotation.set(-.12 - look.y * .2 + out * .5, (closing ? -.38 : .42) + look.x * .4 + sin(t * .35) * .14 + out * 1.1, 0)
    one.visible = two.visible = !closing
    if (!closing) {
      const s = tall ? W * .9 / two.userData.width : min(W * .9 / two.userData.width, V * .42), gap = s * .70; two.scale.setScalar(s); one.scale.setScalar(s); two.position.set(0, -1.42, .3); one.position.set(-(two.userData.width - one.userData.width) / 2 * s, -1.42 + gap, 0)
      ;[one, two].forEach((g, j) => g.children.forEach((m, i) => { const e = ease(clamp(born * 2.2 - .5 - i * .09 - j * .15)), q = ease(span(a.p, .12 + i * .03, .9)); m.position.set(m.userData.x + (m.userData.x) * q * .55, -(1 - e) * 1.1 + sin(t * .7 + i + j) * .006, q * (i % 2 ? 1.6 : -1.2)); m.rotation.set(-q * .35 * (i % 2 ? 1 : -.6), q * (i - 2) * .22, 0) }))
    }
    S.focus = 11 - push + (closing ? 0 : -.2); vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
  }
  S.before = (t) => { cam.updateMatrixWorld(); vp.copy(cam.matrixWorldInverse).setPosition(0, 0, 0).premultiply(cam.projectionMatrix); const u = skyMat.uniforms; u.inv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); u.eye.value.copy(cam.position); u.time.value = t; post.pass(skyMat, post.sky); post.wash(post.sky, post.sky0, 2) }
  return S
}
