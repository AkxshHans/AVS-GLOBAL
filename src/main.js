import "./style.css";
import * as THREE from "three";
import { gsap } from "gsap";
import Lenis from "lenis";
import { dictionary } from "./content.ts";
import { scenes } from "./scenes.js";
import meta from "./meta.json";
import { makeWater, makeShipPlane } from "./shaders.js";

const $ = (s) => document.querySelector(s);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const e = (t) => t * t * (3 - 2 * t);
const ie = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ───────── language / DOM ───────── */
let lang = "en";
try { lang = localStorage.getItem("fx-lang") || "en"; } catch { lang = "en"; }
const ICON = [
  '<path d="M3 17V7h11v10M14 10h4l3 3v4h-2M3 17h2M9 17h6"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  '<circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 6h6a4 4 0 0 1 0 8H10a4 4 0 0 0 0 8"/>',
  '<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>',
  '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  '<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.7 6.7 19.6l1.1-6L3.4 9.4l6-.8z"/>',
];
const svg = (i) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[i]}</svg>`;

let D = dictionary[lang], S = scenes[lang];
const scr = []; // scramble targets
function build() {
  D = dictionary[lang]; S = scenes[lang];
  document.documentElement.lang = lang;
  $("#h-eyebrow").textContent = S.hero.eyebrow;
  $("#h-title").innerHTML = `<span>${S.hero.a}</span><span>${S.hero.b}</span>`;
  $("#tel").textContent = D.nav.phone;
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.l === lang)));
  $("#ghost-t").dataset.txt = S.svc.ghost;
  $("#svc").innerHTML = `
    <div class="top"><h2>${S.svc.a}<i>${S.svc.b}</i></h2><div class="intro"><p>${S.svc.p1}</p><p>${S.svc.p2}</p></div></div>
    <div id="track">${D.selector.options.map((o, i) => `<article class="col">${svg(i)}<small>0${i + 1}</small><h3 data-txt="${o.title}">${o.title}</h3><p>${o.desc}</p></article>`).join("")}</div>
    <a class="pill" href="#contact">${S.svc.pill}</a>`;
  const t = D.hero.trust;
  $("#rel").innerHTML = `
    <div class="pnl" id="pl"><h2><i>${S.rel.a}</i><i>${S.rel.b}</i></h2><p>${S.rel.p}</p></div>
    <div class="pnl" id="pr">
      <div class="item">${svg(2)}<h3>${t[0].k}</h3><p>${t[0].v}</p></div>
      <div class="item">${svg(3)}<h3>${t[1].k}</h3><p>${t[1].v}</p></div>
    </div>`;
  $("#sea").innerHTML = `<h2><i>${S.sea.a}</i><i>${S.sea.b}</i></h2><span class="cap cl">${D.footer.tagline.toUpperCase()}</span><span class="cap cr">${D.nav.phone}</span>`;
  $("#journey").innerHTML = "";
  const profile = D.profile;
  const galleryFiles = ["./a/ship.jpg", "./a/aircraft.png", "./a/truck.png", "./a/stacker.png", "./a/warehouse-dock.png"];
  const profileSections = profile.sections.map((section, si) => `<section class="profile-section ${si % 2 ? "alt" : ""}" id="${section.id}">
      <div class="profile-heading"><p class="profile-eyebrow">${section.eyebrow}</p><h2>${section.title}</h2>${section.lead ? `<p class="profile-lead">${section.lead}</p>` : ""}</div>
      <div class="profile-grid">${section.cards.map((card, ci) => `<article class="profile-card"><span class="profile-index">${String(ci + 1).padStart(2, "0")}</span><h3>${card.title}</h3>${card.body ? `<p>${card.body}</p>` : ""}${card.bullets ? `<ul>${card.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>` : ""}</article>`).join("")}</div>
    </section>`).join("");
  $("#after").innerHTML = `
    <section class="profile-intro"><img src="./a/avs-logo.png" alt="AVS Global Ventures"/><p class="profile-eyebrow">AVS GLOBAL VENTURES · COMPANY PROFILE</p><h2>${profile.intro}</h2><p>From origin pickup to final delivery — freight forwarding and e-commerce operations, connected.</p><a class="btn" href="#company">Explore the company profile ↓</a></section>
    ${profileSections}
    <section class="profile-section alt" id="freight-gallery"><div class="profile-heading"><p class="profile-eyebrow">FREIGHT FORWARDING IN ACTION</p><h2>Across every mode.</h2></div><div class="profile-gallery">${galleryFiles.slice(0, 3).map((src, i) => `<figure class="profile-photo"><img src="${src}" alt="${profile.gallery[i]}" loading="lazy"/><figcaption>${profile.gallery[i]}</figcaption></figure>`).join("")}</div></section>
    <section class="profile-section" id="rail-warehouse"><div class="profile-heading"><p class="profile-eyebrow">RAIL FREIGHT & WAREHOUSE OPERATIONS</p><h2>Moving cargo inland.</h2></div><div class="profile-gallery">${galleryFiles.slice(3).map((src, i) => `<figure class="profile-photo"><img src="${src}" alt="${profile.gallery[i + 3]}" loading="lazy"/><figcaption>${profile.gallery[i + 3]}</figcaption></figure>`).join("")}</div></section>
    <section class="profile-section" id="contact"><div class="profile-heading"><p class="profile-eyebrow">${lang === "de" ? "KONTAKT · AVS GLOBAL VENTURES" : "CONTACT · AVS GLOBAL VENTURES"}</p><h2>${D.contact.headline}</h2><p class="profile-lead">${D.contact.description}</p></div>
      <div class="contact-grid"><div class="profile-card"><span class="profile-index">EMAIL</span><h3>Business email</h3><a href="mailto:${profile.contact.email}">${profile.contact.email}</a></div><div class="profile-card"><span class="profile-index">PHONE</span><h3>Business phone</h3><a href="tel:+919266687770">${profile.contact.phone}</a></div><div class="profile-card address-card"><span class="profile-index">OFFICE</span><h3>Office address</h3><p>${profile.contact.address}</p></div></div>
      <div class="cta"><a class="btn" href="tel:+919266687770">${D.contact.phoneLabel} ${D.contact.phone}</a><a class="btn o" href="${D.contact.mailto}">${D.contact.emailCta}</a></div></section>
    <footer><div class="footer-brand"><img class="footer-avs-logo" src="./a/avs-logo.png" alt="AVS Global Ventures"/><b>${D.footer.brand}</b><span>${D.footer.tagline}</span><span>${D.footer.serviceLine}</span></div>
      <div><span>${D.footer.niederlassungenLabel}</span><span>${D.footer.cities}</span><a href="mailto:admin@avsglobalventures.com">${D.footer.website}</a></div>
      <div>${D.footer.legal.map((l) => `<span>${l}</span>`).join("")}<span>${D.footer.rights}</span></div>
      <a class="craft" href="https://www.instagram.com/buildwithakashhans/" target="_blank" rel="noopener noreferrer" aria-label="Vainqueur Agency, Instagram"><img src="./a/seal.png" width="56" height="56" alt="Vainqueur Agency logo"/><span>${lang === "de" ? "Gestaltet von" : "Crafted by"}<b>Vainqueur Agency</b></span></a></footer>`;
  measure();
}
const tracks = {};
function measure() {
  tracks.el = $("#track"); tracks.w = tracks.el ? tracks.el.scrollWidth : 0;
  tracks.cols = [...document.querySelectorAll(".col h3")];
  tracks.colW = tracks.cols.length ? tracks.cols[0].parentElement.getBoundingClientRect().width : 300;
}
document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.l; try { localStorage.setItem("fx-lang", lang); } catch {} build(); }));

const GL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/+";
function scramble(el, text, pr) {
  if (pr >= 0.999 || reduce) { if (el.textContent !== text) el.textContent = text; el.classList.remove("scr"); return; }
  const n = Math.floor(text.length * pr);
  let s = text.slice(0, n);
  for (let i = n; i < text.length; i++) s += text[i] === " " ? " " : GL[(Math.random() * GL.length) | 0];
  el.textContent = s; el.classList.add("scr");
}

/* ───────── renderer / scene (photo sprites in 3D space) ───────── */
const canvas = $("#gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(22, 1, 1, 8000);
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const loader = new THREE.TextureLoader();
const load = (f, srgb = true) => new Promise((res, rej) => loader.load(`./a/${f}`, (t) => {
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = Math.min(8, maxAniso); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; res(t);
}, undefined, rej));
const T = {};
await Promise.all(["stacker.png", "rope.png", "hook.png", "spreader.png", "flag.png", "grey.png", "truck.png", "w_t.png", "w_tf.png", "w_sr.png", "w_sf.png", "top_trailer.png", "top_cab.png", "clouds.jpg", "aircraft.png"].map(async (f) => (T[f] = await load(f))));
T["ship.jpg"] = await load("ship.jpg", false);
T["ocean.jpg"] = await load("ocean.jpg", false); T["ocean.jpg"].wrapS = T["ocean.jpg"].wrapT = THREE.MirroredRepeatWrapping;
T["clouds.jpg"].wrapS = T["clouds.jpg"].wrapT = THREE.MirroredRepeatWrapping;

const sideMats = []; // everything that belongs to the side-view studio
function spr(tex, w, h, order, list = sideMats) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  m.renderOrder = order; m.frustumCulled = false; scene.add(m); list.push(m.material); return m;
}
function shadowTex() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d");
  const gr = g.createRadialGradient(128, 32, 4, 128, 32, 128); gr.addColorStop(0, "rgba(10,10,15,.55)"); gr.addColorStop(0.55, "rgba(10,10,15,.22)"); gr.addColorStop(1, "rgba(10,10,15,0)");
  g.save(); g.scale(1, 0.25); g.translate(0, 96); g.fillStyle = gr; g.fillRect(0, -96, 256, 256); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const shTex = shadowTex();
const shadow = (w) => { const m = spr(shTex, w, w * 0.16, 0); m.position.z = 0; return m; };

const K = meta, PXS = 52, PXF = K.flag.w / 8.2, PXP = 76, PXT = 120;
// stacker
const stkW = K.stacker.w / PXS, stkH = K.stacker.h / PXS;
const stacker = spr(T["stacker.png"], stkW, stkH, 4);
const tipL = { x: K.stacker.ropeX / PXS, y: (K.stacker.h - K.stacker.ropeY) / PXS };
const wheelDefs = (cx, cy, r) => ({ x: (cx - K.stacker.ox) / PXS, y: (K.stacker.h - (cy - K.stacker.oy)) / PXS, d: (2 * r) / PXS });
const sw = [wheelDefs(800, 647, K.wheels.rsr), wheelDefs(1147, 647, K.wheels.rsf)].map((d, i) => { const m = spr(T[i ? "w_sf.png" : "w_sr.png"], d.d, d.d, 5); m.userData = d; return m; });
// rig
const rope = spr(T["rope.png"], 20 / PXS, 1, 6);
const hook = spr(T["hook.png"], K.hook.w / PXS, K.hook.h / PXS, 7);
const sprW = K.spreader.w / PXP, sprH = K.spreader.h / PXP;
const spreader = spr(T["spreader.png"], sprW, sprH, 8);
// containers
const flag = spr(T["flag.png"], K.flag.w / PXF, K.flag.h / PXF, 1);
const grey = spr(T["grey.png"], K.grey.w / PXT, K.grey.h / PXT, 9);
const GREY_H = K.grey.h / PXT;
// Extra static freight containers make the opening yard feel active and dimensional.
const yardContainers = [
  { x: 12.5, y: GREY_H / 2, z: -0.08 },
  { x: 12.5, y: GREY_H * 1.5 + 0.12, z: -0.1 },
  { x: -23.5, y: GREY_H / 2, z: -0.12 },
  { x: -23.5, y: GREY_H * 1.5 + 0.12, z: -0.14 },
].map((pos, i) => { const m = spr(T["grey.png"], K.grey.w / PXT, K.grey.h / PXT, 2.5 + i * 0.01); m.position.set(pos.x, pos.y, pos.z); return m; });
// truck (side)
const trW = K.truck.w / PXT, trH = K.truck.h / PXT;
const truckSide = spr(T["truck.png"], trW, trH, 5.5);
const greyLocal = { x: (K.grey.x + K.grey.w / 2 - K.truck.ox) / PXT - trW / 2, y: (K.truck.oy + K.truck.h - (K.grey.y + K.grey.h / 2)) / PXT };
const tw = [...K.wheels.t.map((c) => [c, "w_t.png"]), ...K.wheels.tf.map((c) => [c, "w_tf.png"])].map(([c, f]) => {
  const d = (2 * K.wheels.r) / PXT; const m = spr(T[f], d, d, 5.8);
  m.userData = { x: (c[0] - K.truck.ox) / PXT - trW / 2, y: (K.truck.oy + K.truck.h - c[1]) / PXT }; return m;
});
const shS = shadow(11), shF = shadow(9), shT = shadow(19), shG = shadow(13.5);
flag.position.set(-23.4, (K.flag.h / PXF) / 2, 0);
shF.position.set(-23.4, 0.12, 0);

// top-down world: city + truck from above
const TX_END = 81;
const KING = (1690 - K.truck.ox) / PXT - trW / 2, PATH0 = -60;
const city = new THREE.Group(); city.position.set(TX_END + KING - PATH0, 0, 0); scene.add(city);
const cityMat = new THREE.MeshBasicMaterial({ color: 0xfbfaf7, transparent: true, toneMapped: false, depthTest: false, depthWrite: false });
(() => {
  const cell = 76, size = 60, r = 9;
  const sh = new THREE.Shape();
  sh.moveTo(-size / 2 + r, -size / 2); sh.lineTo(size / 2 - r, -size / 2); sh.quadraticCurveTo(size / 2, -size / 2, size / 2, -size / 2 + r);
  sh.lineTo(size / 2, size / 2 - r); sh.quadraticCurveTo(size / 2, size / 2, size / 2 - r, size / 2);
  sh.lineTo(-size / 2 + r, size / 2); sh.quadraticCurveTo(-size / 2, size / 2, -size / 2, size / 2 - r);
  sh.lineTo(-size / 2, -size / 2 + r); sh.quadraticCurveTo(-size / 2, -size / 2, -size / 2 + r, -size / 2);
  const geo = new THREE.ShapeGeometry(sh, 8); geo.rotateX(-Math.PI / 2);
  const im = new THREE.InstancedMesh(geo, cityMat, 12 * 12);
  const m = new THREE.Matrix4(); let k = 0;
  for (let i = -5; i < 7; i++) for (let j = -5; j < 7; j++) { m.makeTranslation(38 + cell * i, -0.2, 38 + cell * j); im.setMatrixAt(k++, m); }
  im.frustumCulled = false; im.renderOrder = 1; city.add(im);
})();
const pathPts = [[PATH0, 0], [0, 0], [0, 76], [76, 76], [76, 152], [152, 152], [152, 330]].map(([x, z]) => new THREE.Vector3(x, 0, z));
const path = new THREE.CurvePath();
{
  const R = 30; let cur = pathPts[0].clone();
  for (let i = 1; i < pathPts.length - 1; i++) {
    const A = pathPts[i - 1], C = pathPts[i], B = pathPts[i + 1];
    const p1 = C.clone().add(A.clone().sub(C).normalize().multiplyScalar(R));
    const p2 = C.clone().add(B.clone().sub(C).normalize().multiplyScalar(R));
    path.add(new THREE.LineCurve3(cur.clone(), p1));
    path.add(new THREE.QuadraticBezierCurve3(p1, C.clone(), p2));
    cur = p2;
  }
  path.add(new THREE.LineCurve3(cur, pathPts[pathPts.length - 1].clone()));
}
const pathLen = path.getLength();
// dashed lane marking along the route
(() => {
  const n = Math.floor(pathLen / 9), g = new THREE.PlaneGeometry(4, 0.38); g.rotateX(-Math.PI / 2);
  const im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xcfcfd4, transparent: true, opacity: 0.55, toneMapped: false, depthTest: false, depthWrite: false }), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) { const u = (i * 9 + 4) / pathLen, pt = path.getPointAt(u), tg = path.getTangentAt(u); q.setFromAxisAngle(up, Math.atan2(-tg.z, tg.x)); m.compose(pt.clone().setY(-0.1), q, s); im.setMatrixAt(i, m); }
  im.frustumCulled = false; im.renderOrder = 2; city.add(im);
})();
const topMats = [];
const mk = (tex, w, h, order) => { const mm = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); mm.renderOrder = order; mm.frustumCulled = false; scene.add(mm); topMats.push(mm.material); return mm; };
const TOPH = K.top2.h / PXT, TW = K.top2.tw / PXT, CW = K.top2.cw / PXT;
const trailerTop = mk(T["top_trailer.png"], TW, TOPH, 6), cabTop = mk(T["top_cab.png"], CW, TOPH, 7);
const mkSh = (w) => { const mm = new THREE.Mesh(new THREE.PlaneGeometry(w, TOPH * 1.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.8, depthTest: false, depthWrite: false })); mm.renderOrder = 5; scene.add(mm); return mm; };
const shTrailerTop = mkSh(TW * 1.1), shCabTop = mkSh(CW * 1.4);
const TR_OFF = (K.top2.k - K.top2.tw / 2) / PXT, CAB_OFF = (CW / 2), REAR = 10.6;
const dir0 = new THREE.Vector3(1, 0, 0);
function pathAt(s) { // metres along the route, straight extension before the start
  if (s <= 0) return new THREE.Vector3(PATH0 + s, 0, 0);
  return path.getPointAt(Math.min(1, s / pathLen));
}

// sea / ship / sky
const SHIP = new THREE.Vector3(4000, 0, 0);
const shipImg = T["ship.jpg"].image;
const edge = new THREE.Vector3(0.044, 0.196, 0.276);
const water = makeWater(T["ocean.jpg"]); scene.add(water);
const SHIP_W = 1076 / 170 * 28, SHIP_H = SHIP_W * 1462 / 1076;
const ship = makeShipPlane(T["ship.jpg"], SHIP_W, SHIP_H); ship.position.set(SHIP.x, -5.9, 0); scene.add(ship);
// Supplied top-down aircraft image: it crosses the ocean scene beside the vessel.
const aircraft = mk(T["aircraft.png"], 35, 33, 8);
aircraft.position.set(SHIP.x + 70, 0.55, 42);
const cloudA = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500 * 1363 / 1154).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: T["clouds.jpg"], transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }));
const cloudB = cloudA.clone(); cloudB.material = cloudA.material.clone(); cloudB.geometry = new THREE.PlaneGeometry(2600, 2600 * 1363 / 1154).rotateX(-Math.PI / 2); cloudB.rotation.y = Math.PI / 2;
const cloudC = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshBasicMaterial({ color: 0x5f84c4, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }));
cloudC.rotation.x = -Math.PI / 2;
cloudC.renderOrder = 3; cloudB.renderOrder = 4; cloudA.renderOrder = 5;
scene.add(cloudC, cloudB, cloudA);

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.setSize(w, h, false);
  cam.aspect = w / h; cam.updateProjectionMatrix();
  measure();
}
addEventListener("resize", resize);

/* ───────── scroll ───────── */
const lenis = new Lenis({ lerp: reduce ? 1 : 0.075, wheelMultiplier: 0.85, smoothWheel: !reduce, touchMultiplier: 1.3 });
gsap.ticker.lagSmoothing(0);
gsap.ticker.add((t) => lenis.raf(t * 1000));
const J = () => $("#journey").offsetHeight - innerHeight;

/* ───────── per-frame state ───────── */
const el = { split: $("#split"), hero: $("#hero"), ghost: $("#ghost"), ghostT: $("#ghost-t"), svc: $("#svc"), sea: $("#sea"), speed: $("#spd"), speedBox: $("#speed"), ringP: $("#ring-p"), ringT: $("#ring-t"), rel: $("#rel"), after: $("#after") };
const cache = new Map();
const setStyle = (node, prop, v) => { const k = node.id + prop; if (cache.get(k) !== v) { cache.set(k, v); node.style[prop] = v; } };
const tmpV = new THREE.Vector3();
const started = performance.now();
const setOp = (mats, o) => { for (const m of mats) m.opacity = o; };
const TRUCK_PARK = 22;
const SIDE_TRUCK_END = 62; // keep the side-view truck in frame as it pulls away
let headingSm = 0;

function update(p, t) {
  const asp = cam.aspect, wide = asp > 1.05;
  /* — side-view choreography — */
  const ease = (a, b) => e(seg(p, a, b));
  const dr = ease(0.14, 0.3);
  const truckX = lerp(lerp(70, TRUCK_PARK, ease(0.06, 0.24)), SIDE_TRUCK_END, ease(0.4, 0.52));
  const tipOff = tipL.x;
  const contX = TRUCK_PARK + greyLocal.x;           // container centre when on the trailer
  const sx0 = -tipOff, sx1 = contX - tipOff;
  const sx = lerp(sx0, sx1, dr);
  const tipX = sx + tipOff, tipY = tipL.y;
  let ys = 8.0;
  ys = lerp(ys, 2.98, ease(0.05, 0.12));
  ys = lerp(ys, 8.0, ease(0.13, 0.19));
  ys = lerp(ys, 4.61, ease(0.29, 0.34));
  ys = lerp(ys, 8.0, ease(0.35, 0.38));
  ys += reduce ? 0 : Math.sin(t * 1.4) * 0.025 * (1 - ease(0.05, 0.12));
  const attached = p >= 0.125 && p < 0.35;
  stacker.position.set(sx + stkW / 2, stkH / 2, 0);
  const driving = Math.abs(seg(p, 0.14, 0.3) * (1 - seg(p, 0.3, 0.3001))) > 0;
  sw.forEach((w) => { w.position.set(sx + w.userData.x, w.userData.y, 0); w.rotation.z = -sx / 1.12; });
  // rig
  const hookBottom = ys + sprH - 0.28, hookTop = hookBottom + K.hook.h / PXS;
  spreader.position.set(tipX + (sprW / 2 - K.spreader.cx / PXP), ys + sprH / 2, 0);
  hook.position.set(tipX + (K.hook.w / 2 - K.hook.cx) / PXS, hookBottom + K.hook.h / PXS / 2, 0);
  const ropeTop = tipY + 0.15, ropeLen = Math.max(0.2, ropeTop - hookTop + 0.1);
  rope.scale.y = ropeLen; rope.position.set(tipX, ropeTop - ropeLen / 2, 0);
  // grey container
  if (p < 0.125) grey.position.set(0, GREY_H / 2, 0);
  else if (attached) grey.position.set(tipX, ys + 0.15 - GREY_H / 2, 0);
  else grey.position.set(truckX + greyLocal.x, greyLocal.y, 0);
  // truck (side)
  truckSide.position.set(truckX, trH / 2, 0);
  tw.forEach((w) => { w.position.set(truckX + w.userData.x, w.userData.y, 0); w.rotation.z = -(truckX - 70) / 1.8; });
  shS.position.set(sx + 5.0, 0.1, 0); shT.position.set(truckX, 0.1, 0);
  shG.position.set(0, 0.1, 0); shG.visible = p < 0.125;
  shS.visible = true;

  /* — camera — */
  const pitch = ie(seg(p, 0.58, 0.66));
  const drive = seg(p, 0.64, 0.8);
  const u = clamp(drive);
  const Wt = wide ? 44 : 27, Dst = Math.max(70, Wt / (0.389 * asp));
  const visH = 0.389 * Dst;
  const gf0 = wide ? 0.15 : 0.40, gfS = wide ? 0.7 : 0.62;
  const tYst = lerp((0.5 - gf0) * visH, (0.5 - gfS) * visH, ease(0.34, 0.44));
  const camX0 = lerp(lerp(wide ? -7 : -5.5, wide ? 9 : TRUCK_PARK - 6, ease(0.1, 0.3)), truckX - (wide ? 1 : 3), ease(0.34, 0.44));
  const aspF = clamp(1.15 / asp, 1, 1.9);
  const Dcity = 115 * aspF;
  const oceanOp = ie(seg(p, 0.78, 0.84));
  // articulated top-down truck: cab follows the route, trailer follows its own axle line
  const uu = lerp(drive, e(drive), 0.68), sK = uu * pathLen * 0.78;
  const Kp = pathAt(sK), Rp = pathAt(sK - REAR), Ca = pathAt(sK - 3), Cb = pathAt(sK + 3);
  const cOff = city.position;
  const thC = Math.atan2(-(Cb.z - Ca.z), Cb.x - Ca.x), thT = Math.atan2(-(Kp.z - Rp.z), Kp.x - Rp.x);
  const Kw = Kp.clone().add(cOff);
  trailerTop.rotation.y = thT; cabTop.rotation.y = thC;
  trailerTop.position.set(Kw.x - Math.cos(thT) * TR_OFF, 0.5, Kw.z + Math.sin(thT) * TR_OFF);
  cabTop.position.set(Kw.x + Math.cos(thC) * CAB_OFF, 0.55, Kw.z - Math.sin(thC) * CAB_OFF);
  shTrailerTop.position.copy(trailerTop.position).setY(0.3); shTrailerTop.rotation.y = thT;
  shCabTop.position.copy(cabTop.position).setY(0.3); shCabTop.rotation.y = thC;
  const mid = Kp.clone().add(Rp).multiplyScalar(0.5).add(cOff);
  const trkPos = drive > 0 ? mid : new THREE.Vector3(truckX, 0, 0);
  const Tt = new THREE.Vector3(lerp(camX0, trkPos.x, pitch), lerp(tYst, 0, pitch), lerp(0, trkPos.z, pitch));
  let dist3 = lerp(Dst, Dcity, pitch);
  let elev = lerp(0, 89.6, pitch);
  if (p >= 0.84) {
    const z = e(seg(p, 0.84, 0.94));
    Tt.set(SHIP.x, 0, lerp(30, -20, z));
    dist3 = lerp(190 * aspF, 560 * aspF, z) + lerp(0, 300, seg(p, 0.94, 1));
    elev = 89.6;
  }
  const er = (elev * Math.PI) / 180;
  cam.position.set(Tt.x, Tt.y + Math.sin(er) * dist3, Tt.z + Math.cos(er) * dist3);
  cam.lookAt(Tt);

  /* — fades between the three worlds — */
  const sideOp = 1 - e(seg(pitch, 0.05, 0.55));
  setOp(sideMats, sideOp);
  [stacker, ...sw, rope, hook, spreader, flag, grey, truckSide, ...tw, ...yardContainers, shS, shF, shT, shG].forEach((m) => { m.visible = sideOp > 0.003 && p < 0.7; });
  yardContainers.forEach((m) => { m.visible = sideOp > 0.003 && p < 0.39; });
  shG.visible = shG.visible && p < 0.125; 
  const topOp = e(seg(pitch, 0.45, 0.95)) * (1 - oceanOp);
  setOp(topMats, topOp); [trailerTop, cabTop, shTrailerTop, shCabTop].forEach((x) => (x.visible = topOp > 0.003)); shTrailerTop.material.opacity = shCabTop.material.opacity = 0.75 * topOp;
  city.visible = oceanOp < 0.999 && pitch > 0.35;
  cityMat.opacity = Math.min(e(seg(pitch, 0.5, 0.95)), 1 - oceanOp);
  city.children[1].material.opacity = 0.55 * cityMat.opacity;
  water.visible = oceanOp > 0.001; water.material.uniforms.uOpacity.value = oceanOp;
  water.material.uniforms.uTime.value = t; water.material.uniforms.uOff.value = p * 260 + t * 4;
  water.position.set(cam.position.x, -6, cam.position.z);
  ship.visible = p >= 0.82; ship.material.uniforms.uTime.value = t; ship.material.uniforms.uOff.value = p * 60;
  ship.material.uniforms.uOpacity.value = oceanOp;
  aircraft.position.set(SHIP.x + 70, 0.55, lerp(48, -52, e(seg(p, 0.83, 0.96))));
  aircraft.rotation.y = 0;
  aircraft.material.opacity = oceanOp * e(seg(p, 0.83, 0.86));
  aircraft.visible = oceanOp > 0.001;
  const cover = ie(seg(p, 0.93, 1));
  cloudA.visible = cloudB.visible = cloudC.visible = cover > 0.001;
  cloudC.material.opacity = Math.min(1, cover * 1.6); cloudB.material.opacity = cover * 0.9; cloudA.material.opacity = ie(seg(p, 0.945, 1));
  cloudA.position.set(cam.position.x + Math.sin(t * 0.02) * 20, 140, cam.position.z + t * 1.2);
  cloudB.position.set(cam.position.x - t * 0.8, 200, cam.position.z);
  cloudC.position.set(cam.position.x, 100, cam.position.z);
  [cloudA, cloudB, cloudC].forEach((c) => (c.material.needsUpdate = false));

  /* — DOM (transform/opacity only) — */
  const splitTop = lerp(100, wide ? 33 : 36, e(seg(p, 0.36, 0.42))) * (1 - seg(p, 0.58, 0.64));
  setStyle(el.split, "transform", `translate3d(0,${(splitTop - 0).toFixed(2)}vh,0)`);
  const heroO = 1 - e(seg(p, 0.04, 0.1));
  setStyle(el.hero, "opacity", heroO.toFixed(3)); setStyle(el.hero, "transform", `translate3d(0,${(seg(p, 0.02, 0.1) * -40).toFixed(1)}px,0)`);
  const gO = e(seg(p, 0.37, 0.42)) * (1 - e(seg(p, 0.57, 0.61)));
  setStyle(el.ghost, "opacity", gO.toFixed(3));
  if (gO > 0) scramble(el.ghostT, el.ghostT.dataset.txt || "", seg(p, 0.375, 0.44));
  const sO = e(seg(p, 0.4, 0.44)) * (1 - e(seg(p, 0.57, 0.6)));
  setStyle(el.svc, "opacity", sO.toFixed(3)); setStyle(el.svc, "visibility", sO > 0.001 ? "visible" : "hidden");
  if (sO > 0 && tracks.el) {
    const vw = innerWidth, max = Math.max(0, tracks.w - vw * 0.9);
    const shift = e(seg(p, 0.45, 0.57)) * max;
    tracks.el.style.transform = `translate3d(${-shift.toFixed(1)}px,0,0)`;
    tracks.cols.forEach((h, i) => scramble(h, h.dataset.txt, clamp((vw * 0.98 - (vw * 0.04 + i * (tracks.colW + vw * 0.03) - shift)) / (vw * 0.3))));
  }
  el.rel.style.setProperty("--l", (e(seg(p, 0.66, 0.7)) * (1 - e(seg(p, 0.78, 0.82)))).toFixed(4));
  el.rel.style.setProperty("--r", (e(seg(p, 0.68, 0.72)) * (1 - e(seg(p, 0.78, 0.82)))).toFixed(4));
  const seaO = e(seg(p, 0.87, 0.9)) * (1 - e(seg(p, 0.93, 0.95)));
  setStyle(el.sea, "opacity", seaO.toFixed(3)); setStyle(el.sea, "transform", `scale(${lerp(0.96, 1.02, seg(p, 0.86, 0.95)).toFixed(4)})`);
  document.body.classList.toggle("sky", p > 0.93);
  const moving = drive > 0 && drive < 1;
  setStyle(el.speedBox, "opacity", moving ? "1" : "0");
  if (moving) el.speed.textContent = Math.round(24 + Math.sin(t * 2.1) * 2.6 + Math.min(Math.abs(lenis.velocity) * 0.2, 9));
  el.ringP.style.strokeDashoffset = (119.4 * (1 - p)).toFixed(2);
  el.ringT.textContent = String(Math.round(p * 100)).padStart(2, "0");
}

/* counters */
const seen = new WeakSet();
function counters() {
  document.querySelectorAll("[data-n]").forEach((n) => {
    if (seen.has(n)) return;
    const r = n.getBoundingClientRect();
    if (r.top < innerHeight * 0.9) {
      seen.add(n);
      const end = +n.dataset.n, o = { v: 0 };
      gsap.to(o, { v: end, duration: reduce ? 0 : 1.6, ease: "power3.out", onUpdate: () => (n.textContent = Math.round(o.v).toLocaleString(lang === "de" ? "de-DE" : "en-US") + n.dataset.s) });
    }
  });
}


build(); resize();
let pOverride = null;
window.__fx = { set: (p) => (pOverride = p), clear: () => (pOverride = null) };
function frame() {
  const t = (performance.now() - started) / 1000;
  const p = pOverride ?? clamp(lenis.animatedScroll / Math.max(1, J()));
  update(p, t);
  renderer.render(scene, cam);
  counters();
}
gsap.ticker.add(frame);
document.addEventListener("click", (ev) => {
  const a = ev.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute("href"); if (id === "#top") { ev.preventDefault(); lenis.scrollTo(0); return; }
  const tgt = document.querySelector(id); if (tgt) { ev.preventDefault(); lenis.scrollTo(tgt, { offset: -40 }); }
});
