// @ts-nocheck
/**
 * The helper, drawn in code (25 Dec 2026): our own character, nobody else's. White body, navy joints, an orange tie because he
 * is an assistant, a magnifying glass because Francis catches what quietly breaks. No headset: it says call centre (EA chat).
 * OUTFITS: 'base' everywhere; 'ea' (blazer and planner) in the Executive support lane;
 * 'auto' (a turning gear, a wrench and a story light, red for the break and green for the fix) in AI automation;
 * 'notion' (our own robot in the site's colours, never Notion's character: he looks through the magnifying glass) in Notion systems.
 * Loaded only after the page has settled, or when a visitor asks for help. The still picture is public/helper.webp.
 */
import * as T from 'three'
import { RoundedBoxGeometry as RB } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
export function makeHelper(canvas: HTMLCanvasElement) {
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  r.setPixelRatio(Math.min(2, devicePixelRatio)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.95
  const s = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 50); cam.position.set(0.06, 0.3, 9.9); cam.lookAt(0.06, 0.16, 0)
  s.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.55
  const key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 5, 6); s.add(key)
  const rim = new T.DirectionalLight(0xffa766, 1.6); rim.position.set(5, 2, -3); s.add(rim)
  const M = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25, ...o })
  const white = M(0xeef2fa), navy = M(0x12305f), dark = M(0x040a18, { roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.5, envMapIntensity: 0.25 }), org = M(0xff6a0a), glow = new T.MeshBasicMaterial({ color: 0xffc48f, toneMapped: false })
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o }
  const bot = new T.Group(); s.add(bot)
  // body: an egg, a collar and a tie. He is an assistant, after all.
  const body = new T.Group(); bot.add(body)
  const prof = [[0, -1.42], [0.2, -1.38], [0.42, -1.2], [0.62, -0.86], [0.72, -0.45], [0.68, -0.08], [0.5, 0.2], [0.27, 0.32], [0, 0.34]].map(([x, y]) => new T.Vector2(x, y))
  add(body, new T.LatheGeometry(new T.SplineCurve(prof).getPoints(60).map((p) => new T.Vector2(Math.max(0, p.x), p.y)), 64), white)
  const ring = add(body, new T.TorusGeometry(0.5, 0.055, 20, 64), org, 0, -1.08); ring.rotation.x = Math.PI / 2
  const neck = add(body, new T.TorusGeometry(0.29, 0.085, 20, 48), navy, 0, 0.29); neck.rotation.x = Math.PI / 2
  const tie = new T.Group(); tie.position.set(0, 0.1, 0.66); tie.rotation.x = -0.2; body.add(tie)
  add(tie, new RB(0.17, 0.14, 0.09, 4, 0.04), org)
  const sh = new T.Shape(); sh.moveTo(-0.06, 0); sh.lineTo(0.06, 0); sh.lineTo(0.13, -0.42); sh.lineTo(0, -0.56); sh.lineTo(-0.13, -0.42)
  const tb = add(tie, new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4 }), org, 0, -0.06, 0.0); tb.rotation.x = 0.1
  // head
  const head = new T.Group(); head.position.y = 0.98; bot.add(head)
  add(head, new RB(1.62, 1.2, 1.2, 10, 0.5), white)
  add(head, new RB(1.3, 0.84, 0.3, 10, 0.15), dark, 0, 0, 0.5)
  const face = new T.Group(); face.position.z = 0.665; head.add(face)
  const eye = new T.CapsuleGeometry(0.085, 0.09, 8, 20), eyes = [-0.29, 0.29].map((x) => { const e = add(face, eye, glow, x, 0.08); e.scale.z = 0.25; return e })
  const smile = add(face, new T.TorusGeometry(0.17, 0.026, 12, 32, Math.PI * 0.8), glow, 0, -0.08); smile.rotation.z = Math.PI * 1.1
  const talk = add(face, new T.SphereGeometry(0.1, 24, 16), glow, 0, -0.2); talk.scale.set(1.1, 0.5, 0.2); talk.visible = false
  for (const d of [-1, 1]) { const e = add(head, new T.CylinderGeometry(0.25, 0.25, 0.17, 40), org, d * 0.85); e.rotation.z = Math.PI / 2; const i = add(head, new T.CylinderGeometry(0.16, 0.16, 0.2, 40), navy, d * 0.87); i.rotation.z = Math.PI / 2 }
  // arms: `a` is on the left of the screen (waves and points), `b` holds the magnifier
  const arm = (d) => {
    const g = new T.Group(); g.position.set(d * 0.68, 0.02, 0.05); bot.add(g); add(g, new T.SphereGeometry(0.17, 24, 20), navy)
    const up = add(g, new T.CapsuleGeometry(0.125, 0.26, 10, 24), white, 0, -0.27)
    const e = new T.Group(); e.position.y = -0.52; g.add(e); add(e, new T.SphereGeometry(0.115, 24, 20), navy); const low = add(e, new T.CapsuleGeometry(0.135, 0.2, 10, 24), white, 0, -0.24); const cuff = add(e, new T.CylinderGeometry(0.128, 0.128, 0.07, 32), white, 0, -0.41); cuff.visible = false
    const h = new T.Group(); h.position.y = -0.52; e.add(h); add(h, new T.SphereGeometry(0.17, 28, 20), navy, 0, -0.02).scale.set(1, 1.1, 0.72)
    for (let i = -1; i < 2; i++) { const f = add(h, new T.CapsuleGeometry(0.05, 0.13, 8, 14), navy, i * 0.098, -0.21 + Math.abs(i) * 0.03); f.rotation.z = i * 0.2 }
    const th = add(h, new T.CapsuleGeometry(0.05, 0.1, 8, 14), navy, -d * 0.18, -0.05); th.rotation.z = -d * 0.9
    return { g, e, h, up, low, cuff }
  }
  const a = arm(-1), b = arm(1)
  const mag = new T.Group(); mag.position.set(0.02, -0.2, 0.16); b.h.add(mag); add(mag, new T.CapsuleGeometry(0.045, 0.3, 8, 16), org, 0, -0.04)
  add(mag, new T.TorusGeometry(0.25, 0.042, 16, 48), org, 0, -0.5); const gl = add(mag, new T.CircleGeometry(0.24, 40), new T.MeshPhysicalMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.4, roughness: 0.05 }), 0, -0.5)
  b.g.rotation.z = 0.42; b.e.rotation.set(-0.35, 0, 2.25)
  // Executive support: a blazer worn open over the shirt and tie, and a planner with one item ticked
  const cloth = M(0x1c2a48, { roughness: 0.78, clearcoat: 0, sheen: 0.5, sheenColor: new T.Color(0x5b74a8), side: T.DoubleSide }), edge = M(0x2a3c63, { roughness: 0.7, clearcoat: 0, side: T.DoubleSide })
  const suit = new T.Group(); body.add(suit)
  const coat = prof.filter((p) => p.y > -1.25 && p.y < 0.3).map((p) => new T.Vector2(p.x + 0.035, p.y)); const cp = new T.SplineCurve(coat).getPoints(50)
  // the opening: wide at the collar, closed at the button, parting a little below it. Each row starts and ends exactly on that edge.
  const openAt = (y) => (y > -0.52 ? (y + 0.52) * 0.5 : Math.min(0.13, (-0.52 - y) * 0.26))
  const cv = [], ci = [], S2 = 72
  cp.forEach((p, i) => { const g0 = Math.asin(Math.min(0.95, openAt(p.y) / Math.max(0.05, p.x))); for (let j = 0; j <= S2; j++) { const an = g0 + ((Math.PI * 2 - g0 * 2) * j) / S2; cv.push(Math.sin(an) * p.x, p.y, Math.cos(an) * p.x); if (i && j) { const q = i * (S2 + 1) + j; ci.push(q - S2 - 2, q - S2 - 1, q - 1, q - S2 - 1, q, q - 1) } } })
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(cv, 3)); cg.setIndex(ci); cg.computeVertexNormals(); add(suit, cg, cloth)
  const front = (x, y, o = 0.05) => { let R = 0; for (let i = 1; i < cp.length; i++) if ((cp[i].y - y) * (cp[i - 1].y - y) <= 0) { const f = (y - cp[i - 1].y) / ((cp[i].y - cp[i - 1].y) || 1); R = cp[i - 1].x + (cp[i].x - cp[i - 1].x) * f; break } return new T.Vector3(x, y, Math.sqrt(Math.max(0, R * R - x * x)) + o) }
  for (const d of [-1, 1]) {
    // lapel: a strip that follows the opening and the curve of the chest
    const v = [], ix = [], N = 18
    for (let i = 0; i <= N; i++) { const y = 0.2 - (i / N) * 0.72, w = openAt(y), k = i / N, wide = k < 0.35 ? 0.1 + k * 0.42 : k < 0.45 ? 0.17 : 0.17 * (1 - (k - 0.45) / 0.55) + 0.02; const a1 = front(d * Math.max(0.004, w - 0.008), y, 0.022), a2 = front(d * (w + wide), y, 0.035); v.push(a1.x, a1.y, a1.z, a2.x, a2.y, a2.z); if (i) { const b0 = i * 2; ix.push(b0 - 2, b0 - 1, b0, b0 - 1, b0 + 1, b0) } }
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(v, 3)); lg.setIndex(ix); lg.computeVertexNormals(); add(suit, lg, edge)
  }
  const bt = front(0.03, -0.6, 0.02); const but = add(suit, new T.CylinderGeometry(0.035, 0.035, 0.025, 24), org, bt.x, bt.y, bt.z); but.rotation.x = Math.PI / 2
  const hk = front(0.44, -0.2, 0.012); const hank = add(suit, new RB(0.15, 0.06, 0.03, 3, 0.012), white, hk.x, hk.y, hk.z); hank.rotation.set(0.05, 0.72, 0.06)
  const plan = new T.Group(); plan.position.set(-0.02, -0.42, 0.14); plan.rotation.set(0.35, 0, -2.72); b.h.add(plan)
  add(plan, new RB(0.62, 0.78, 0.07, 4, 0.03), org); add(plan, new RB(0.54, 0.7, 0.05, 3, 0.015), white, 0.01, 0, 0.026)
  const ink = new T.MeshBasicMaterial({ color: 0x12305f }), ln = new T.MeshBasicMaterial({ color: 0xa9b6cf }), tick = new T.MeshBasicMaterial({ color: 0x1f8a55 })
  add(plan, new T.PlaneGeometry(0.4, 0.055), ink, 0.01, 0.25, 0.054)
  for (let i = 0; i < 3; i++) { const y = 0.1 - i * 0.16; add(plan, new T.PlaneGeometry(0.085, 0.085), i ? ln : tick, -0.17, y, 0.054); add(plan, new T.PlaneGeometry(0.26, 0.032), ln, 0.05, y, 0.054) }
  for (let i = 1; i < 3; i++) add(plan, new T.PlaneGeometry(0.06, 0.06), new T.MeshBasicMaterial({ color: 0xffffff }), -0.17, 0.1 - i * 0.16, 0.056)
  const wm = new T.MeshBasicMaterial({ color: 0xffffff }); const t1 = add(plan, new T.PlaneGeometry(0.03, 0.013), wm, -0.187, 0.093, 0.057); t1.rotation.z = -0.8; const t2 = add(plan, new T.PlaneGeometry(0.056, 0.013), wm, -0.16, 0.102, 0.057); t2.rotation.z = 0.85
  // AI automation: a gear turning behind a chest window, metal arms, a wrench, and the story light
  const metal = M(0x8b97ad, { roughness: 0.34, metalness: 0.75 }), steel = M(0xc3ccdb, { roughness: 0.28, metalness: 0.8 })
  const shop = new T.Group(); body.add(shop); const win = new T.Group(); win.position.set(0, -0.2, 0.755); win.rotation.x = -0.1; shop.add(win)
  add(win, new T.CylinderGeometry(0.3, 0.3, 0.14, 56), dark, 0, 0, -0.07).rotation.x = Math.PI / 2; add(win, new T.TorusGeometry(0.3, 0.045, 18, 60), org)
  const gs = new T.Shape(), TE = 9; for (let i = 0; i < TE * 4; i++) { const an = (i / (TE * 4)) * Math.PI * 2, R = i % 4 < 2 ? 0.225 : 0.165; gs[i ? 'lineTo' : 'moveTo'](Math.cos(an) * R, Math.sin(an) * R) } const hole = new T.Path(); hole.absarc(0, 0, 0.075, 0, Math.PI * 2); gs.holes.push(hole)
  const gear = add(win, new T.ExtrudeGeometry(gs, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), new T.MeshBasicMaterial({ color: 0xffc48f, toneMapped: false }), 0, 0, 0.005)
  const wr = new T.Group(); wr.position.set(0.02, -0.2, 0.16); b.h.add(wr); add(wr, new RB(0.12, 0.5, 0.075, 4, 0.03), steel, 0, -0.16); const jaw = add(wr, new T.TorusGeometry(0.135, 0.062, 14, 40, Math.PI * 1.45), steel, 0, -0.52); jaw.rotation.z = -Math.PI * 0.225; jaw.scale.z = 0.62
  const lamp = new T.Group(); lamp.position.y = 0.6; head.add(lamp); add(lamp, new T.CylinderGeometry(0.2, 0.23, 0.08, 40), navy)
  const bulbM = new T.MeshPhysicalMaterial({ color: 0x9aa4b5, roughness: 0.2, clearcoat: 1, envMapIntensity: 0.35, emissive: 0x000000 }); add(lamp, new T.SphereGeometry(0.16, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2), bulbM, 0, 0.04).scale.y = 1.15
  const HUE = [[0x9aa4b5, 0x000000], [0xc40d05, 0xb30a02], [0x0a8a3e, 0x067a32]]
  // Notion systems: the magnifying glass goes up to his eye, and the eye behind it grows
  const lens = new T.Group(); lens.position.set(0.31, 0.07, 0.93); head.add(lens)
  add(lens, new T.TorusGeometry(0.29, 0.05, 18, 60), org); add(lens, new T.CircleGeometry(0.28, 48), new T.MeshPhysicalMaterial({ color: 0x24406f, transparent: true, opacity: 0.82, roughness: 0.08, clearcoat: 1, envMapIntensity: 0.5 }), 0, 0, -0.01)
  const big = add(lens, new T.CapsuleGeometry(0.1, 0.1, 8, 24), glow, 0, 0, 0.0); big.scale.set(1.15, 1.15, 0.2)
  const HD = new T.Vector3(0.5, -0.86, 0).normalize(); const grip = add(lens, new T.CapsuleGeometry(0.048, 0.3, 8, 18), org, HD.x * 0.5, HD.y * 0.5); grip.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), HD)
  const down = new T.Vector3(0, -1, 0), V = () => new T.Vector3(), hand = V(), n = V(), pole = V(), U = V(), W = V(), Q = new T.Quaternion()
  /** Two-bone reach: his arm follows the glass wherever the head turns. */
  const reach = () => {
    hand.copy(HD).multiplyScalar(0.6).add(lens.position).applyEuler(head.rotation).add(head.position); const S = b.g.position; n.subVectors(hand, S); const d = Math.min(1.02, n.length()); n.normalize()
    const c = Math.acos(Math.max(-1, Math.min(1, (0.52 * 0.52 + d * d - 0.54 * 0.54) / (2 * 0.52 * d)))); pole.set(1, -0.75, -0.1); pole.addScaledVector(n, -pole.dot(n)).normalize()
    U.copy(n).multiplyScalar(Math.cos(c)).addScaledVector(pole, Math.sin(c)); W.copy(n).multiplyScalar(d).addScaledVector(U, -0.52).normalize()
    b.g.quaternion.setFromUnitVectors(down, U); b.e.quaternion.setFromUnitVectors(down, W); b.e.quaternion.premultiply(Q.copy(b.g.quaternion).invert())
  }
  let worn = ''
  const wear = (o) => { worn = o; const ea = o === 'ea', au = o === 'auto'; suit.visible = plan.visible = ea; shop.visible = wr.visible = lamp.visible = au; tie.visible = !au; lens.visible = o === 'notion'; mag.visible = o === 'base'; b.g.rotation.set(0, 0, 0.42); b.e.rotation.set(-0.35, 0, 2.25); for (const m of [a, b]) { m.up.material = m.low.material = ea ? cloth : au ? metal : white; m.cuff.visible = ea } }
  wear('base')
  let next = '', spin = 0
  /** Change clothes: at once when nothing is moving yet, otherwise during one quick turn. */
  const outfit = (o, now = false) => { if (o === (next || worn)) return; if (now) { wear(o); next = '' } else { next = o; spin = Math.PI * 2 } }
  const st = { look: [0, 0], aim: null as number[] | null, mode: 'rest', talking: false, light: 0 }
  const cur = { hx: 0, hy: 0, s: -0.2, e: -0.15 }; let last = 0
  const pose = (t, k) => {
    const L = (v, w) => v + (w - v) * k; let S = -0.22, E = -0.18
    if (st.mode === 'wave') { S = -1.75; E = -1.05 + Math.sin(t * 9) * 0.32 }
    if (st.mode === 'point' && st.aim) { S = Math.atan2(Math.min(-0.25, st.aim[0]), Math.max(-0.4, st.aim[1]) * -1); if (S > 0) S -= Math.PI * 2; S = Math.max(-2.7, Math.min(-1, S)); E = -0.04 }
    cur.s = L(cur.s, S); cur.e = L(cur.e, E); cur.hx = L(cur.hx, st.look[0]); cur.hy = L(cur.hy, st.look[1])
    a.g.rotation.z = cur.s; a.e.rotation.z = cur.e; const turn = lens.visible ? 0.42 : 0.72; head.rotation.set(-cur.hy * (lens.visible ? 0.25 : 0.42), cur.hx * turn, -cur.hx * 0.05); body.rotation.y = cur.hx * 0.22
    if (spin > 0) { spin = Math.max(0, spin - 0.21); if (next && spin < Math.PI) { wear(next); next = '' } } bot.rotation.y = spin
    face.position.x = cur.hx * 0.09; face.position.y = cur.hy * 0.05; bot.position.y = Math.sin(t * 1.9) * 0.05; bot.rotation.z = Math.sin(t * 1.1) * 0.012
    const bl = t % 3.7 > 3.58 ? 0.12 : 1; eyes.forEach((e) => (e.scale.y = bl)); talk.visible = st.talking; smile.visible = !st.talking; talk.scale.y = 0.35 + Math.abs(Math.sin(t * 13)) * 0.65
    if (lens.visible) { reach(); big.scale.y = 1.15 * bl }
    if (lamp.visible) { gear.rotation.z = -t * 0.9; const [c, e] = HUE[st.light]; bulbM.color.setHex(c); bulbM.emissive.setHex(e); bulbM.emissiveIntensity = st.light === 1 ? 0.75 + Math.sin(t * 6) * 0.45 : 0.8 }
    r.render(s, cam)
  }
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (w) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); r.render(s, cam) } } // a new size wipes the picture: draw it again at once, or he blinks out while he grows
  const dispose = () => { s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.() }); s.environment?.dispose(); r.dispose(); r.forceContextLoss() }
  return { st, size, dispose, outfit, still: () => pose(1, 1), frame: (ms) => { const t = ms / 1000, d = Math.max(0, Math.min(0.1, t - last)); last = t; pose(t, 1 - Math.exp(-d * 7)) } }
}
