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
  const IC = {
    plane: '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>',
    ship: '<path d="M3 17l2 3h14l2-3M5 17l-1-6 8-3 8 3-1 6M12 8V3M8 12h8"/>',
    truck: ICON[0], box: ICON[3], mail: ICON[4], route: ICON[2], star: ICON[5],
    doc: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.1"/>',
  };
  const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  const R = (i = 0) => `data-r style="--d:${i * 80}ms"`;
  const icons = { company: ["flag", "eye", "globe"], shipping: ["plane", "ship", "truck", "box"], documents: ["doc", "box"], support: ["route", "box"], operations: ["globe", "clock"], services: ["ship", "globe", "box"], regions: ["globe", "route"], quote: ["pin", "box"], "ecommerce-requirements": ["box", "clock"] };
  const bullets = (c) => c.bullets ? `<ul>${c.bullets.map((b) => { const m = b.match(/^([^:]{2,40}):\s(.+)$/); return `<li>${m ? `<b>${m[1]}</b>${m[2]}` : b}</li>`; }).join("")}</ul>` : "";
  const head = (sec, extra = "") => `<div class="profile-heading" ${R()}><p class="profile-eyebrow">${sec.eyebrow}</p><h2>${sec.title}</h2>${sec.lead ? `<p class="profile-lead">${sec.lead}</p>` : ""}${extra}</div>`;
  const photo = (src, cap) => `<figure class="profile-photo ${/\.(jpg|webp)$|dock/.test(src) ? "" : "cut"}" data-r><img src="${src}" alt="${cap}" loading="lazy"/><figcaption>${cap}</figcaption></figure>`;
  const renderSection = (sec, si) => {
    const alt = si % 2 ? " alt" : "";
    if (sec.id === "workflow") return `<section class="profile-section${alt}" id="workflow">${head(sec)}<ol class="timeline">${sec.cards.map((c, i) => { const [t1, t2] = c.title.split(/:\s(.+)/); return `<li ${R(i)}><span class="tl-n">${String(i + 1).padStart(2, "0")}</span><h3>${t2 || c.title}</h3><p>${c.body}</p></li>`; }).join("")}</ol></section>`;
    if (sec.id === "faq") return `<section class="profile-section${alt}" id="faq">${head(sec)}<div class="faq">${sec.cards.map((c, i) => `<details ${R(i)}${i === 0 ? " open" : ""}><summary><span>${c.title}</span><i aria-hidden="true"></i></summary><p>${c.body}</p></details>`).join("")}</div></section>`;
    if (sec.id === "strengths") return `<section class="profile-section${alt}" id="strengths">${head(sec)}<div class="profile-grid g3">${sec.cards.map((c, i) => c.bullets && c.bullets.every((b) => !b.includes(":")) ? `<article class="profile-card" ${R(i)}><span class="profile-index">${String(i + 1).padStart(2, "0")}</span><h3>${c.title}</h3><div class="chips">${c.bullets.map((b) => `<span>${b}</span>`).join("")}</div></article>` : `<article class="profile-card" ${R(i)}><span class="profile-index">${String(i + 1).padStart(2, "0")}</span><h3>${c.title}</h3>${bullets(c)}</article>`).join("")}</div></section>`;
    const ik = icons[sec.id] || [];
    const cols = sec.id === "shipping" ? " g4" : sec.id === "services" || sec.id === "company" ? " g3" : "";
    return `<section class="profile-section${alt}" id="${sec.id}">${head(sec)}<div class="profile-grid${cols}">${sec.cards.map((c, ci) => `<article class="profile-card" ${R(ci)}>${ik[ci] ? `<span class="pc-ic">${ic(ik[ci])}</span>` : ""}<span class="profile-index">${String(ci + 1).padStart(2, "0")}</span><h3>${c.title}</h3>${c.body ? `<p>${c.body}</p>` : ""}${bullets(c)}</article>`).join("")}</div></section>`;
  };
  const byId = Object.fromEntries(profile.sections.map((x, i) => [x.id, [x, i]]));
  const order = ["company", "operations", "support", "services", "shipping", "documents", "@freight", "workflow", "regions", "strengths", "quote", "ecommerce-requirements", "faq", "@rail"];
  const gallery = (eyebrow, title, files, off) => `<section class="profile-section alt"><div class="profile-heading" ${R()}><p class="profile-eyebrow">${eyebrow}</p><h2>${title}</h2></div><div class="profile-gallery">${files.map((f, i) => photo(f, profile.gallery[off + i])).join("")}</div></section>`;
  const galleryFiles = ["./a/ship.jpg", "./a/aircraft.png", "./a/truck.png", "./a/stacker.png", "./a/warehouse-dock.png"];
  const body = order.map((id) => id === "@freight" ? gallery("FREIGHT FORWARDING IN ACTION", "Across every mode.", galleryFiles.slice(0, 3), 0) : id === "@rail" ? gallery("RAIL FREIGHT & WAREHOUSE OPERATIONS", "Moving cargo inland.", galleryFiles.slice(3), 3) : byId[id] ? renderSection(byId[id][0], byId[id][1]) : "").join("");
  const stats = [[4, "", "Freight modes", "Air, ocean, rail and road"], [2, "", "Divisions", "Freight forwarding + e-commerce"], [4, "", "Workflow steps", "From enquiry to delivery"], [7, "", "Trade corridors", "Regions we serve"]];
  const ticker = ["Air freight", "Ocean FCL / LCL", "Rail & road", "Customs support", "Door-to-door", "E-commerce fulfillment", "Last-mile delivery"];
  $("#pnav").innerHTML = D.nav.items.map((i) => `<a href="${i.href}">${i.label}</a>`).join("");
  $("#after").innerHTML = `
    <section class="profile-intro" id="company-top">
      <div class="pi-copy">
        <img class="pi-logo" src="./a/avs-logo.png" alt="AVS Global Ventures" data-r/>
        <p class="profile-eyebrow" data-r style="--d:80ms">AVS GLOBAL VENTURES · COMPANY PROFILE</p>
        <h2 data-r style="--d:140ms">${profile.intro}</h2>
        <p class="pi-sub" data-r style="--d:200ms">From origin pickup to final delivery — freight forwarding and e-commerce operations, connected.</p>
        <div class="cta" data-r style="--d:260ms"><a class="btn" href="#company">Explore the company ↓</a><a class="btn o" href="#contact">Request a quote</a></div>
      </div>
      <div class="pi-stats">${stats.map(([n, sf, k, v], i) => `<div class="stat" ${R(i + 2)}><b data-n="${n}" data-s="${sf}">0</b><strong>${k}</strong><span>${v}</span></div>`).join("")}</div>
    </section>
    <div class="ticker" aria-hidden="true"><div>${[...ticker, ...ticker, ...ticker, ...ticker].map((t) => `<span>${t}</span>`).join("")}</div></div>
    ${body}
    <section class="profile-section" id="contact"><div class="profile-heading" ${R()}><p class="profile-eyebrow">${lang === "de" ? "KONTAKT · AVS GLOBAL VENTURES" : "CONTACT · AVS GLOBAL VENTURES"}</p><h2>${D.contact.headline}</h2><p class="profile-lead">${D.contact.description}</p></div>
      <div class="contact-grid"><a class="profile-card cc" ${R(0)} href="mailto:${profile.contact.email}"><span class="pc-ic">${ic("mail")}</span><span class="profile-index">EMAIL</span><h3>Business email</h3><span class="cc-v">${profile.contact.email}</span></a><a class="profile-card cc" ${R(1)} href="tel:+919266687770"><span class="pc-ic">${ic("clock")}</span><span class="profile-index">PHONE</span><h3>Business phone</h3><span class="cc-v">${profile.contact.phone}</span></a><div class="profile-card address-card" ${R(2)}><span class="pc-ic">${ic("pin")}</span><span class="profile-index">OFFICE</span><h3>Office address</h3><p>${profile.contact.address}</p></div></div>
      <div class="cta" data-r><a class="btn" href="tel:+919266687770">${D.contact.phoneLabel} ${D.contact.phone}</a><a class="btn o" href="${D.contact.mailto}">${D.contact.emailCta}</a></div></section>
    <footer><div class="footer-brand"><img class="footer-avs-logo" src="./a/avs-logo.png" alt="AVS Global Ventures"/><b>${D.footer.brand}</b><span>${D.footer.tagline}</span><span>${D.footer.serviceLine}</span></div>
      <div><span>${D.footer.niederlassungenLabel}</span><span>${D.footer.cities}</span><a href="mailto:admin@avsglobalventures.com">${D.footer.website}</a></div>
      <div>${D.footer.legal.map((l) => `<span>${l}</span>`).join("")}<span>${D.footer.rights}</span></div>
      <a class="craft" href="https://www.instagram.com/buildwithakashhans/" target="_blank" rel="noopener noreferrer" aria-label="Vainqueur Agency, Instagram"><img src="./a/seal.png" width="56" height="56" alt="Vainqueur Agency logo"/><span>${lang === "de" ? "Gestaltet von" : "Crafted by"}<b>Vainqueur Agency</b></span></a></footer>`;
  observeReveals();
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
// Extra freight containers: colour-tinted stacks (near row) + a lighter, smaller far row for depth.
const rnd = (() => { let a = 7; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
const CC = [[1.55,1.55,1.55],[0.55,1.55,1.05],[0.7,1.0,1.75],[1.85,0.75,0.6],[1.9,1.25,0.55],[0.6,1.2,1.7],[1.9,1.7,0.7],[1.0,1.0,1.0]];
const tinted = (c, x, y, z, order, sc = 1) => { const m = spr(T["grey.png"], (K.grey.w / PXT) * sc, (K.grey.h / PXT) * sc, order); m.material.color.setRGB(c[0], c[1], c[2]); m.position.set(x, y, z); return m; };
const yardContainers = [];
// near stacks to the left of the stacker (and one right of the lift zone, behind the truck line)
[[-23.5, 2, 0], [-37.0, 3, 1], [-50.5, 2, 2], [-64, 3, 3], [-77.5, 2, 4]].forEach(([x, hgt, ci]) => {
  for (let k = 0; k < hgt; k++) {
    yardContainers.push(tinted(CC[(ci + k * 3) % CC.length], x, GREY_H / 2 + k * (GREY_H + 0.04), -0.1 - k * 0.001, 2.5 + k * 0.01));
  }
});
// far row, smaller and paler, runs the whole length of the side-view world
const farRow = [];
for (let x = -90; x <= 170; x += 9.7) {
  const hgt = 1 + Math.floor(rnd() * 3), sc = 0.72;
  for (let k = 0; k < hgt; k++) {
    const c = CC[Math.floor(rnd() * CC.length)].map((v) => 0.55 + v * 0.55);
    farRow.push(tinted(c, x + (rnd() - 0.5) * 0.5, 1.0 + (K.grey.h / PXT) * sc * (k + 0.5) + k * 0.03, -0.3, 1.4 + k * 0.01, sc));
  }
}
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

// side-view atmosphere: pale port skyline (parallax), asphalt strip with lane ticks, motion streaks
const SKY_TILE = 90;
function skylineTex() {
  const c = document.createElement("canvas"); c.width = 1800; c.height = 360; const g = c.getContext("2d");
  const u = 20; // px per world unit
  g.fillStyle = "#d9d4cc";
  const crane = (x, h, w) => { g.fillRect(x, 360 - h * u, 0.6 * u, h * u); g.fillRect(x + w * u, 360 - h * u, 0.6 * u, h * u); g.fillRect(x - 4 * u, 360 - h * u, (w + 12) * u, 0.7 * u); g.fillRect(x, 360 - (h * 0.55) * u, w * u, 0.45 * u);
    g.beginPath(); g.moveTo(x - 4 * u, 360 - h * u); g.lineTo(x + w * 0.5 * u, 360 - (h + 3) * u); g.lineTo(x + (w + 8) * u, 360 - h * u); g.closePath(); g.fill(); };
  crane(60, 15, 7); crane(760, 13, 6); crane(1330, 16, 8);
  [[260, 6, 10], [420, 4, 8], [980, 7, 12], [1180, 4, 6], [1560, 5, 10]].forEach(([x, h, w]) => { g.fillRect(x, 360 - h * u, w * u, h * u); g.fillRect(x + w * 0.2 * u, 360 - (h + 0.7) * u, 1.2 * u, 0.7 * u); });
  for (let i = 0; i < 9; i++) { const x = 40 + i * 205, h = 2 + (i * 37 % 3); for (let k = 0; k < h; k++) g.fillRect(x, 360 - (k + 1) * 2.4 * u, 7 * u, 2.2 * u); }
  [150, 640, 1090, 1470].forEach((x) => { g.fillRect(x, 360 - 10 * u, 0.35 * u, 10 * u); g.fillRect(x - 0.6 * u, 360 - 10.4 * u, 1.6 * u, 0.5 * u); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
const skyTex = skylineTex();
const skyline = spr(skyTex, 130, 18, 0.5); skyline.position.set(0, 9.3, -0.6); skyline.material.opacity = 1; skyTex.repeat.set(130 / SKY_TILE, 1);
const roadTex = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "#1a1a1f"); gr.addColorStop(1, "#2c2c33"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const road = spr(roadTex, 140, 2.6, 0.7); road.position.set(0, -1.3, 0);
const DASH_N = 24, dashGeo = new THREE.PlaneGeometry(3.2, 0.16);
const dashMat = new THREE.MeshBasicMaterial({ color: 0xd8d8de, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
const dashes = new THREE.InstancedMesh(dashGeo, dashMat, DASH_N); dashes.renderOrder = 0.8; dashes.frustumCulled = false; scene.add(dashes); sideMats.push(dashMat);
const _dm = new THREE.Matrix4();
const streakTex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 8; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "rgba(20,20,26,0)"); gr.addColorStop(1, "rgba(20,20,26,.55)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 8); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const streaks = [0.9, 1.7, 2.6, 3.5, 4.3].map((y, i) => { const m = spr(streakTex, 14, 0.07 + (i % 2) * 0.03, 5.2); m.userData = { y, i }; return m; });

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
// ── living city: buildings, trees, traffic, waypoint pins and headlights (all procedural) ──
const cityMats = [];
const flatGeo = (w, d) => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
const cityMesh = (geo, count, color, order, opacity = 1) => {
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, toneMapped: false, depthTest: false, depthWrite: false });
  const im = new THREE.InstancedMesh(geo, mat, count); im.frustumCulled = false; im.renderOrder = order; city.add(im); mat.userData.base = opacity; cityMats.push(mat); return im;
};
{
  const R = (a, b) => a + rnd() * (b - a);
  const bl = [], tr = [];
  for (let i = -5; i < 7; i++) for (let j = -5; j < 7; j++) {
    const cx = 38 + 76 * i, cz = 38 + 76 * j, nb = 6 + Math.floor(rnd() * 4);
    for (let k = 0; k < nb; k++) { const w = R(7, 16), d = R(7, 15), x = cx + R(-26 + w / 2, 26 - w / 2), z = cz + R(-26 + d / 2, 26 - d / 2); bl.push([x, z, w, d, Math.floor(rnd() * 6)]); }
    for (let k = 0; k < 9; k++) tr.push([cx + R(-28, 28), cz + (rnd() < 0.5 ? -1 : 1) * R(25, 29), R(0.5, 1.0)]);
  }
  const roofs = [0xcfc8bc, 0xbfb8aa, 0xb3ab9d, 0xd9d3c8, 0x8fbfa6, 0x9db6cf];
  const bsh = cityMesh(flatGeo(1, 1), bl.length, 0x1a1a22, 1.1, 0.22);
  const bld = cityMesh(flatGeo(1, 1), bl.length, 0xffffff, 1.2);
  const trees = cityMesh(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), tr.length, 0xffffff, 1.3);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  bl.forEach(([x, z, w, d, c], i) => {
    m4.compose(new THREE.Vector3(x + 1.4, -0.15, z + 1.4), new THREE.Quaternion(), new THREE.Vector3(w, 1, d)); bsh.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(x, -0.1, z), new THREE.Quaternion(), new THREE.Vector3(w, 1, d)); bld.setMatrixAt(i, m4); bld.setColorAt(i, col.set(roofs[c]));
  });
  tr.forEach(([x, z, r], i) => { m4.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(r, 1, r)); trees.setMatrixAt(i, m4); trees.setColorAt(i, col.set(rnd() < 0.5 ? 0x86b894 : 0x6aa07c)); });
}
// moving traffic on the side lanes of the grid roads
const CARS = [];
{
  const cols = [0xc2453a, 0x2b4f7e, 0xe4b93a, 0xf3f1ec, 0x2f9e6e, 0x3a3a44];
  for (let n = 0; n < 34; n++) {
    const axisX = n % 2 === 0, road = 76 * (-2 + Math.floor(rnd() * 7)), dirn = rnd() < 0.5 ? 1 : -1;
    CARS.push({ axisX, lane: road + dirn * (4.4 + rnd() * 1.2), off: rnd() * 800, v: (5 + rnd() * 6) * dirn, c: cols[n % cols.length] });
  }
}
const carIM = cityMesh(flatGeo(4.4, 2.1), CARS.length, 0xffffff, 3);
CARS.forEach((c, i) => carIM.setColorAt(i, new THREE.Color(c.c)));
const _cm = new THREE.Matrix4(), _cq = new THREE.Quaternion(), _cs = new THREE.Vector3(1, 1, 1), _cp = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
function updateCars(t) {
  CARS.forEach((c, i) => {
    const pos = ((c.off + t * c.v) % 800 + 800) % 800 - 400;
    if (c.axisX) { _cp.set(pos, 0.1, c.lane); _cq.setFromAxisAngle(_up, c.v > 0 ? 0 : Math.PI); } else { _cp.set(c.lane, 0.1, pos); _cq.setFromAxisAngle(_up, c.v > 0 ? -Math.PI / 2 : Math.PI / 2); }
    _cm.compose(_cp, _cq, _cs); carIM.setMatrixAt(i, _cm);
  });
  carIM.instanceMatrix.needsUpdate = true;
}
// waypoint pins on the route
function labelTex(txt, sub) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 160; const g = c.getContext("2d");
  g.fillStyle = "#07243a"; g.beginPath(); g.roundRect(8, 8, 496, 144, 28); g.fill();
  g.fillStyle = "#3fd08e"; g.font = "700 26px Chakra Petch, sans-serif"; g.textBaseline = "middle"; g.fillText(sub, 36, 48);
  g.fillStyle = "#fff"; g.font = "700 44px Chakra Petch, sans-serif"; g.fillText(txt, 36, 102);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const PINS = [[0, 76, "CONSOLIDATION", "STOP 01"], [76, 152, "CUSTOMS CLEARANCE", "STOP 02"], [152, 270, "PORT GATEWAY", "STOP 03"]].map(([x, z, txt, sub], i) => {
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 4.5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3fd08e, transparent: true, opacity: 0.7, depthTest: false, depthWrite: false, toneMapped: false }));
  const dot = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3fd08e, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(26, 8.1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: labelTex(txt, sub), transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  ring.position.set(x, 0.2, z); dot.position.set(x, 0.25, z); lab.position.set(x + (i === 1 ? -22 : 22), 0.4, z - 13);
  ring.renderOrder = 3.1; dot.renderOrder = 3.2; lab.renderOrder = 8.5;
  city.add(ring, dot, lab); cityMats.push(ring.material, dot.material, lab.material); ring.material.userData.base = 0.7; dot.material.userData.base = 1; lab.material.userData.base = 1;
  return { x, z, ring, dot };
});
// headlight cone
const coneTex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"); g.save(); g.beginPath(); g.moveTo(0, 54); g.lineTo(256, 0); g.lineTo(256, 128); g.lineTo(0, 74); g.closePath(); g.clip(); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "rgba(255,244,200,.85)"); gr.addColorStop(1, "rgba(255,244,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); g.restore(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const cone = new THREE.Mesh(new THREE.PlaneGeometry(26, 13).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: coneTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
cone.renderOrder = 4; scene.add(cone);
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
// Supplied top-down aircraft: flies high above the vessel with a ground shadow and contrail.
const PLANE_W = 46, PLANE_H = PLANE_W * 1219 / 1290, PLANE_Y = 55;
const aircraft = mk(T["aircraft.png"], PLANE_W, PLANE_H, 8); aircraft.position.set(SHIP.x + 70, PLANE_Y, 42);
const planeShadow = mk(T["aircraft.png"], PLANE_W * 0.92, PLANE_H * 0.92, 7.5); planeShadow.material.color.set(0x001420); planeShadow.material.blending = THREE.NormalBlending;
const contrailTex = (() => { const c = document.createElement("canvas"); c.width = 16; c.height = 256; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 16, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const contrail = [-5.2, 5.2].map((dx) => { const m = mk(contrailTex, 1.1, 110, 7.8); m.userData = { dx }; return m; });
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
const el = { split: $("#split"), hero: $("#hero"), ghost: $("#ghost"), ghostT: $("#ghost-t"), svc: $("#svc"), sea: $("#sea"), speed: $("#spd"), speedBox: $("#speed"), ring: $("#ring"), ringP: $("#ring-p"), ringT: $("#ring-t"), rel: $("#rel"), after: $("#after") };
const cache = new Map();
const setStyle = (node, prop, v) => { const k = node.id + prop; if (cache.get(k) !== v) { cache.set(k, v); node.style[prop] = v; } };
const tmpV = new THREE.Vector3();
const started = performance.now();
const setOp = (mats, o) => { for (const m of mats) m.opacity = o; };
const TRUCK_PARK = 22;
const SIDE_TRUCK_END = TX_END; // must equal the top-down start so the hand-off from side to top view is seamless
const WHEEL_R = K.wheels.r / PXT, SWHEEL_R = K.wheels.rsr / PXS;
let headingSm = 0;

function update(p, t) {
  const asp = cam.aspect, wide = asp > 1.05;
  /* — side-view choreography — */
  const ease = (a, b) => e(seg(p, a, b));
  const dr = ease(0.14, 0.3);
  const truckX = lerp(lerp(70, TRUCK_PARK, ease(0.06, 0.24)), SIDE_TRUCK_END, ease(0.4, 0.56));
  const mv = Math.max(Math.sin(Math.PI * seg(p, 0.06, 0.24)), Math.sin(Math.PI * seg(p, 0.4, 0.56))); // 0..1 while the truck is rolling
  const bob = reduce ? 0 : Math.sin(t * 17 + truckX * 1.3) * 0.035 * mv;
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
  sw.forEach((w) => { w.position.set(sx + w.userData.x, w.userData.y, 0); w.rotation.z = -sx / SWHEEL_R; });
  // rig
  const hookBottom = ys + sprH - 0.28, hookTop = hookBottom + K.hook.h / PXS;
  spreader.position.set(tipX + (sprW / 2 - K.spreader.cx / PXP), ys + sprH / 2, 0);
  hook.position.set(tipX + (K.hook.w / 2 - K.hook.cx) / PXS, hookBottom + K.hook.h / PXS / 2, 0);
  const ropeTop = tipY + 0.15, ropeLen = Math.max(0.2, ropeTop - hookTop + 0.1);
  rope.scale.y = ropeLen; rope.position.set(tipX, ropeTop - ropeLen / 2, 0);
  // grey container
  if (p < 0.125) grey.position.set(0, GREY_H / 2, 0);
  else if (attached) grey.position.set(tipX, ys + 0.15 - GREY_H / 2, 0);
  else grey.position.set(truckX + greyLocal.x, greyLocal.y + bob, 0);
  // truck (side)
  truckSide.position.set(truckX, trH / 2 + bob, 0);
  tw.forEach((w) => { w.position.set(truckX + w.userData.x, w.userData.y, 0); w.rotation.z = -(truckX - 70) / WHEEL_R; });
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
  const uu = lerp(drive, e(drive), 0.68), sK = uu * pathLen * 0.62;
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
  // side-view atmosphere follows the camera (parallax skyline, ground strip, lane ticks, motion streaks)
  skyline.position.x = cam.position.x; skyTex.offset.x = (cam.position.x * 0.35) / SKY_TILE;
  road.position.x = cam.position.x;
  for (let i = 0; i < DASH_N; i++) { _dm.makeTranslation(Math.floor((cam.position.x - 80) / 7) * 7 + i * 7, -1.3, 0); dashes.setMatrixAt(i, _dm); }
  dashes.instanceMatrix.needsUpdate = true;
  streaks.forEach((m) => { m.position.set(truckX - 9.4 - 6 - m.userData.i * 1.1, m.userData.y + bob, 0); m.scale.x = 0.5 + mv; });

  /* — fades between the three worlds — */
  const sideOp = 1 - e(seg(pitch, 0.05, 0.55));
  setOp(sideMats, sideOp);
  const roadOp = sideOp * (1 - e(seg(p, 0.36, 0.42)));
  road.material.opacity = roadOp; dashMat.opacity = roadOp * 0.7;
  streaks.forEach((m, i) => { m.material.opacity = sideOp * mv * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.7)); });
  [stacker, ...sw, rope, hook, spreader, flag, grey, truckSide, ...tw, ...yardContainers, shS, shF, shT, shG].forEach((m) => { m.visible = sideOp > 0.003 && p < 0.7; });
  yardContainers.forEach((m) => { m.visible = sideOp > 0.003 && p < 0.5; });
  farRow.forEach((m) => { m.visible = sideOp > 0.003 && p < 0.66; });
  [skyline, road].forEach((m) => { m.visible = sideOp > 0.003 && p < 0.66; }); dashes.visible = road.visible; streaks.forEach((m) => { m.visible = sideOp > 0.003 && mv > 0.02; });
  shG.visible = shG.visible && p < 0.125; 
  const topOp = e(seg(pitch, 0.45, 0.95)) * (1 - oceanOp);
  setOp(topMats, topOp); [trailerTop, cabTop, shTrailerTop, shCabTop].forEach((x) => (x.visible = topOp > 0.003)); shTrailerTop.material.opacity = shCabTop.material.opacity = 0.75 * topOp;
  city.visible = oceanOp < 0.999 && pitch > 0.35;
  cityMat.opacity = Math.min(e(seg(pitch, 0.5, 0.95)), 1 - oceanOp);
  city.children[1].material.opacity = 0.55 * cityMat.opacity;
  cityMats.forEach((m) => (m.opacity = m.userData.base * cityMat.opacity));
  if (city.visible) {
    updateCars(t);
    PINS.forEach((pn, i) => { const k = (t * 0.9 + i * 0.33) % 1; pn.ring.scale.setScalar(1 + k * 0.9); pn.ring.material.opacity = 0.7 * (1 - k) * cityMat.opacity; });
    const fx = Math.cos(thC), fz = -Math.sin(thC);
    cone.position.set(cabTop.position.x + fx * (CW / 2 + 11), 0.5, cabTop.position.z + fz * (CW / 2 + 11)); cone.rotation.y = thC;
  }
  cone.visible = city.visible; cone.material.opacity = 0.75 * topOp * (drive > 0 ? 1 : 0);
  water.visible = oceanOp > 0.001; water.material.uniforms.uOpacity.value = oceanOp;
  water.material.uniforms.uTime.value = t; water.material.uniforms.uOff.value = p * 260 + t * 4;
  water.position.set(cam.position.x, -6, cam.position.z);
  ship.visible = p >= 0.82; ship.material.uniforms.uTime.value = t; ship.material.uniforms.uOff.value = p * 60;
  ship.material.uniforms.uOpacity.value = oceanOp;
  const fl = e(seg(p, 0.83, 0.97)), sway = reduce ? 0 : Math.sin(t * 0.7) * 0.025;
  const ax = clamp(asp / 1.5, 0.35, 1), px = SHIP.x + (lerp(78, 64, fl) + Math.sin(fl * 3.2) * 6) * ax, pz = lerp(78, -96, fl);
  const bank = Math.cos(fl * 3.2) * -0.05 + sway;
  const planeA = oceanOp * e(seg(p, 0.83, 0.86)) * (1 - ie(seg(p, 0.93, 0.975)));
  aircraft.position.set(px, PLANE_Y, pz); aircraft.rotation.y = bank; aircraft.material.opacity = planeA; aircraft.visible = planeA > 0.001;
  planeShadow.position.set(px + 9, 0.6, pz + 7); planeShadow.rotation.y = bank; planeShadow.material.opacity = 0.2 * planeA; planeShadow.visible = aircraft.visible;
  contrail.forEach((c) => { c.position.set(px + c.userData.dx * Math.cos(bank), PLANE_Y - 0.2, pz + 50); c.material.opacity = 0.5 * planeA; c.visible = aircraft.visible; });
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
  setStyle(el.ring, "opacity", p > 0.985 ? "0" : "1");
  el.ringP.style.strokeDashoffset = (119.4 * (1 - p)).toFixed(2);
  el.ringT.textContent = String(Math.round(p * 100)).padStart(2, "0");
}

const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); setTimeout(() => en.target.classList.add("done"), 1500); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
function observeReveals() { document.querySelectorAll("[data-r]").forEach((n) => (reduce ? n.classList.add("in") : io.observe(n))); }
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
  document.body.classList.toggle("past", lenis.animatedScroll > J() - 40);
  counters();
}
gsap.ticker.add(frame);
document.addEventListener("click", (ev) => {
  const a = ev.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute("href"); if (id === "#top") { ev.preventDefault(); lenis.scrollTo(0); return; }
  const tgt = document.querySelector(id); if (tgt) { ev.preventDefault(); lenis.scrollTo(tgt, { offset: -110 }); }
});
