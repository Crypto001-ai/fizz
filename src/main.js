import "@fontsource-variable/bricolage-grotesque/standard.css";
import "@fontsource-variable/space-grotesk/wght.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "lenis/dist/lenis.css";
import "./styles.css";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { canSVG, sliceSVG, wedgeSVG } from "./art.js";

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeIn = (t) => t * t;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Cans and slices                                                     */
/* ------------------------------------------------------------------ */

// The hero, burst and flavour cans, the hero slices and the quote slices are
// already inlined in index.html so they are visible even without JavaScript.

/* ------------------------------------------------------------------ */
/* Smooth scrolling                                                    */
/* ------------------------------------------------------------------ */

let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function scrollToTarget(target) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
  else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
}

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (!id || id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    scrollToTarget(el);
    if (id === "#main") el.setAttribute("tabindex", "-1"), el.focus({ preventScroll: true });
  });
});

/* ------------------------------------------------------------------ */
/* Navigation + progress                                               */
/* ------------------------------------------------------------------ */

const nav = document.querySelector(".nav");
const progressBar = document.querySelector(".scroll-progress");
let lastY = 0;

function onScroll(y) {
  const max = root.scrollHeight - window.innerHeight;
  if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;
  if (nav) {
    nav.classList.toggle("is-scrolled", y > 40);
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (goingDown && y > 300) nav.classList.add("is-hidden");
    else if (goingUp || y <= 300) nav.classList.remove("is-hidden");
  }
  lastY = y;
}

if (lenis) lenis.on("scroll", ({ scroll }) => onScroll(scroll));
window.addEventListener("scroll", () => onScroll(window.scrollY), { passive: true });

/* ------------------------------------------------------------------ */
/* Hero bubbles                                                        */
/* ------------------------------------------------------------------ */

function heroBubbles() {
  const host = document.querySelector(".hero-bubbles");
  if (!host || reduce) return;
  const rnd = mulberry32(42);
  const count = window.innerWidth < 700 ? 16 : 30;
  for (let i = 0; i < count; i += 1) {
    const s = document.createElement("span");
    const size = 6 + rnd() * 26;
    s.style.width = `${size}px`;
    s.style.height = `${size}px`;
    s.style.left = `${rnd() * 100}%`;
    s.style.animationDuration = `${7 + rnd() * 9}s`;
    s.style.animationDelay = `${-rnd() * 14}s`;
    s.style.setProperty("--drift", `${(rnd() - 0.5) * 80}px`);
    host.appendChild(s);
  }
}
heroBubbles();

/* ------------------------------------------------------------------ */
/* Loader + hero intro                                                 */
/* ------------------------------------------------------------------ */

const loader = document.querySelector(".loader");
const heroWords = gsap.utils.toArray(".hero-title .word");

if (!reduce) {
  gsap.set(heroWords, { yPercent: 115 });
  gsap.set([".hero-eyebrow", ".hero-lead", ".hero-actions", ".hero-meta"], { autoAlpha: 0, y: 24 });
  gsap.set(".hero-can-wrap .can", { yPercent: 18, rotate: 8, autoAlpha: 0 });
  gsap.set(".hero-slice", { scale: 0, autoAlpha: 0 });
  gsap.set(".badge", { scale: 0, rotate: -60 });
  if (lenis) lenis.stop();
  document.body.classList.add("is-loading");
}

function playIntro() {
  if (reduce) {
    loader?.classList.add("is-done");
    return;
  }
  const tl = gsap.timeline({
    defaults: { ease: "expo.out" },
    onComplete: () => {
      document.body.classList.remove("is-loading");
      if (lenis) lenis.start();
      ScrollTrigger.refresh();
    },
  });
  tl.to(loader, { yPercent: -101, duration: 0.9, ease: "expo.inOut" }, 0.55)
    .set(loader, { visibility: "hidden" })
    .to(heroWords, { yPercent: 0, duration: 1.2, stagger: 0.1 }, 0.85)
    .to(".hero-can-wrap .can", { yPercent: 0, rotate: 0, autoAlpha: 1, duration: 1.4 }, 0.9)
    .to(".hero-slice", { scale: 1, autoAlpha: 1, duration: 1, stagger: 0.1, ease: "back.out(1.6)" }, 1.2)
    .to(".badge", { scale: 1, rotate: 0, duration: 1, ease: "back.out(1.8)" }, 1.45)
    .to([".hero-eyebrow", ".hero-lead", ".hero-actions", ".hero-meta"], { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 }, 1.15);
}

const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1800))]) : Promise.resolve();
fontsReady.then(playIntro);

/* Hero parallax */
if (!reduce) {
  gsap.to(".hero-copy", {
    yPercent: -18,
    autoAlpha: 0.2,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".hero-can-wrap .can", {
    yPercent: 14,
    rotate: -6,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.utils.toArray(".hero-slice").forEach((el) => {
    const depth = parseFloat(el.dataset.depth || "0.5");
    gsap.to(el, {
      y: () => -window.innerHeight * 0.45 * depth,
      rotate: depth * 60,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
  });

  // Gentle idle float + pointer tilt on the hero can
  const heroCan = document.querySelector(".hero-can-wrap .can");
  if (heroCan) {
    gsap.to(heroCan, { y: -12, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
    if (finePointer) {
      const rx = gsap.quickTo(heroCan, "rotationY", { duration: 0.8, ease: "power3" });
      const ry = gsap.quickTo(".hero-can-wrap", "x", { duration: 1, ease: "power3" });
      window.addEventListener("pointermove", (e) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        rx(nx * 18);
        ry(nx * -14);
      });
      gsap.set(heroCan, { transformPerspective: 1200 });
    }
  }
}

/* ------------------------------------------------------------------ */
/* Marquee reacts to scroll speed                                      */
/* ------------------------------------------------------------------ */

if (!reduce) {
  const tracks = gsap.utils.toArray(".marquee-track");
  ScrollTrigger.create({
    trigger: ".marquee",
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => {
      const v = clamp(self.getVelocity() / 1200, -3, 3);
      tracks.forEach((t) => { t.style.animationDuration = (28 / (1 + Math.abs(v))) + 's'; });
    },
  });
}

/* ------------------------------------------------------------------ */
/* Pinned can burst                                                    */
/* ------------------------------------------------------------------ */

const burstSection = document.querySelector(".burst");
const stage = document.querySelector(".burst-stage");
const backCanvas = document.querySelector(".burst-fx.back");
const frontCanvas = document.querySelector(".burst-fx.front");
const burstState = { p: reduce ? 0.62 : 0 };

const JUICE = ["#FF7A1F", "#FFB02E", "#E8311A", "#FFD23F", "#FF5A1F", "#C8F53B"];

let W = 0;
let H = 0;
let DPR = 1;
let bubbles = [];
let drops = [];
let streams = [];
let slices = [];

function sizeCanvases() {
  if (!stage) return;
  W = stage.clientWidth;
  H = stage.clientHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  [backCanvas, frontCanvas].forEach((c) => {
    c.width = Math.round(W * DPR);
    c.height = Math.round(H * DPR);
  });
}

function buildBurst() {
  if (!stage) return;
  sizeCanvases();
  const rnd = mulberry32(2026);
  const mobile = W < 700;

  bubbles = [];
  const bubbleCount = mobile ? 120 : 220;
  for (let i = 0; i < bubbleCount; i += 1) {
    bubbles.push({
      t0: 0.3 + rnd() * 0.5,
      life: 0.25 + rnd() * 0.35,
      angle: -Math.PI / 2 + (rnd() - 0.5) * 2.4,
      speed: 0.25 + rnd() * 0.9,
      r: 2 + rnd() * (mobile ? 9 : 14),
      wobble: rnd() * Math.PI * 2,
      front: rnd() > 0.45,
      rise: 0.3 + rnd() * 0.9,
    });
  }

  drops = [];
  const dropCount = mobile ? 90 : 170;
  for (let i = 0; i < dropCount; i += 1) {
    drops.push({
      t0: 0.31 + rnd() * 0.22,
      life: 0.3 + rnd() * 0.3,
      angle: -Math.PI / 2 + (rnd() - 0.5) * 2.8,
      speed: 0.35 + rnd() * 1.1,
      r: 4 + rnd() * (mobile ? 9 : 15),
      color: JUICE[Math.floor(rnd() * JUICE.length)],
      gravity: 0.9 + rnd() * 0.8,
      front: rnd() > 0.35,
    });
  }

  streams = [];
  for (let i = 0; i < 9; i += 1) {
    streams.push({
      angle: -Math.PI / 2 + (i - 4) * 0.27 + (rnd() - 0.5) * 0.1,
      len: 0.45 + rnd() * 0.5,
      width: 10 + rnd() * 22,
      color: JUICE[i % JUICE.length],
      delay: rnd() * 0.05,
    });
  }

  // Fruit slices: DOM elements with parallax depth
  const backHost = document.querySelector(".burst-slices.back");
  const frontHost = document.querySelector(".burst-slices.front");
  backHost.innerHTML = "";
  frontHost.innerHTML = "";
  slices = [];
  const kinds = [
    ["bloodOrange", "slice"],
    ["lime", "slice"],
    ["yuzu", "slice"],
    ["grapefruit", "slice"],
    ["calamansi", "slice"],
    ["bloodOrange", "wedge"],
    ["lemon", "slice"],
    ["lime", "wedge"],
    ["grapefruit", "wedge"],
    ["bloodOrange", "slice"],
    ["yuzu", "wedge"],
    ["lime", "slice"],
    ["grapefruit", "slice"],
    ["calamansi", "wedge"],
  ];
  const count = mobile ? 10 : kinds.length;
  for (let i = 0; i < count; i += 1) {
    const [fruit, shape] = kinds[i % kinds.length];
    const front = i % 3 === 0;
    const el = document.createElement("div");
    el.className = "burst-slice";
    el.innerHTML = shape === "wedge" ? wedgeSVG(fruit) : sliceSVG(fruit);
    (front ? frontHost : backHost).appendChild(el);
    const depth = front ? 1.15 + rnd() * 0.35 : 0.45 + rnd() * 0.4;
    const base = Math.min(W, H);
    const size = base * (front ? 0.2 + rnd() * 0.12 : 0.1 + rnd() * 0.1) * (mobile ? 0.9 : 1);
    el.style.width = `${size}px`;
    el.style.height = `${shape === "wedge" ? size * 0.6 : size}px`;
    const spread = (i / (count - 1)) * 2 - 1; // -1..1
    slices.push({
      el,
      size,
      shape,
      t0: 0.36 + rnd() * 0.14,
      angle: -Math.PI / 2 + spread * 1.35 + (rnd() - 0.5) * 0.3,
      dist: (0.42 + rnd() * 0.35) * Math.max(W, H) * 0.8 * depth,
      depth,
      spin: (rnd() - 0.5) * 900,
      rot0: rnd() * 360,
      drift: (rnd() - 0.5) * 80,
      bob: rnd() * Math.PI * 2,
    });
  }
}

function canMouth() {
  const can = document.querySelector(".can-burst");
  const r = can.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  return {
    x: r.left - s.left + r.width * 0.5,
    y: r.top - s.top + r.height * 0.06,
    w: r.width,
  };
}

function drawBubble(ctx, x, y, r, alpha) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, `rgba(255,255,255,${0.85 * alpha})`);
  g.addColorStop(0.55, `rgba(255,255,255,${0.08 * alpha})`);
  g.addColorStop(0.85, `rgba(255,240,210,${0.18 * alpha})`);
  g.addColorStop(1, `rgba(255,255,255,${0.75 * alpha})`);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(0.8, r * 0.08);
  ctx.strokeStyle = `rgba(255,255,255,${0.55 * alpha})`;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - r * 0.38, y - r * 0.4, r * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,255,255,${0.95 * alpha})`;
  ctx.fill();
}

function drawDrop(ctx, x, y, r, vx, vy, color, alpha) {
  const ang = Math.atan2(vy, vx);
  const stretch = 1 + Math.min(0.5, Math.hypot(vx, vy) * 0.0007);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(stretch, 1);
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.05);
  g.addColorStop(0, "#FFD98A");
  g.addColorStop(0.45, color);
  g.addColorStop(1, color);
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.88, 0, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(1, r * 0.12);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.26, r * 0.15, -0.7, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.fill();
  ctx.restore();
}

function renderBurst(time = 0) {
  if (!stage) return;
  const p = burstState.p;
  const mouth = canMouth();
  const unit = Math.min(W, H);

  const layers = [
    [backCanvas, false],
    [frontCanvas, true],
  ];

  layers.forEach(([canvas, front]) => {
    const ctx = canvas.getContext("2d");
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Pressure flash
    const flash = Math.sin(clamp((p - 0.28) / 0.16) * Math.PI);
    if (flash > 0.01) {
      const g = ctx.createRadialGradient(mouth.x, mouth.y, 0, mouth.x, mouth.y, unit * 0.55 * flash + 10);
      g.addColorStop(0, `rgba(255,240,200,${(front ? 0.55 : 0.35) * flash})`);
      g.addColorStop(0.4, `rgba(255,140,40,${0.25 * flash})`);
      g.addColorStop(1, "rgba(255,90,31,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // Juice streams shooting out of the opening
    if (!front) {
      streams.forEach((s) => {
        const t = clamp((p - 0.3 - s.delay) / 0.2);
        const fade = 1 - clamp((p - 0.58) / 0.22);
        if (t <= 0 || fade <= 0) return;
        const reach = easeOut(t) * s.len * unit * 0.9;
        const ex = mouth.x + Math.cos(s.angle) * reach;
        const ey = mouth.y + Math.sin(s.angle) * reach + t * t * unit * 0.25;
        const mx = mouth.x + Math.cos(s.angle) * reach * 0.5;
        const my = mouth.y + Math.sin(s.angle) * reach * 0.5;
        ctx.save();
        ctx.globalAlpha = 0.85 * fade * Math.min(1, t * 3);
        ctx.strokeStyle = s.color;
        ctx.lineCap = "round";
        ctx.lineWidth = s.width * (1 - t * 0.5);
        ctx.beginPath();
        ctx.moveTo(mouth.x, mouth.y);
        ctx.quadraticCurveTo(mx, my, ex, ey);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.35)";
        ctx.lineWidth = s.width * 0.22;
        ctx.stroke();
        ctx.restore();
      });
    }

    // Fizz column rising from the can after the burst
    const fizz = clamp((p - 0.34) / 0.2) * (1 - clamp((p - 0.92) / 0.08));
    if (fizz > 0) {
      const n = front ? 26 : 34;
      for (let i = 0; i < n; i += 1) {
        const k = ((time * 0.00035 * (reduce ? 0 : 1) + i / n) % 1);
        const x = mouth.x + Math.sin(i * 12.9898) * mouth.w * 0.22 * (0.4 + k * 2.2) + Math.sin(time * 0.002 + i) * 4;
        const y = mouth.y - k * unit * 0.55;
        const r = (1.5 + (i % 5)) * (0.6 + k) * (front ? 1.1 : 0.8);
        drawBubble(ctx, x, y, r, fizz * (1 - k) * 0.9);
      }
    }

    // Burst bubbles
    bubbles.forEach((b) => {
      if (b.front !== front) return;
      const t = (p - b.t0) / b.life;
      if (t <= 0 || t >= 1) return;
      const travel = easeOut(t) * b.speed * unit * 0.95;
      const x = mouth.x + Math.cos(b.angle) * travel + Math.sin(b.wobble + t * 6) * 14;
      const y = mouth.y + Math.sin(b.angle) * travel - t * b.rise * unit * 0.35;
      const alpha = Math.min(1, t * 6) * (1 - easeIn(t));
      drawBubble(ctx, x, y, b.r * (0.4 + t * 0.9), alpha);
    });

    // Juice droplets with gravity
    drops.forEach((d) => {
      if (d.front !== front) return;
      const t = (p - d.t0) / d.life;
      if (t <= 0 || t >= 1) return;
      const v = d.speed * unit * 1.6;
      const vx = Math.cos(d.angle) * v;
      const vy = Math.sin(d.angle) * v + d.gravity * unit * 2.2 * t;
      const x = mouth.x + Math.cos(d.angle) * v * t;
      const y = mouth.y + Math.sin(d.angle) * v * t + 0.5 * d.gravity * unit * 2.2 * t * t;
      const alpha = Math.min(1, t * 8) * (1 - clamp((t - 0.7) / 0.3));
      drawDrop(ctx, x, y, d.r * (0.7 + t * 0.3), vx, vy, d.color, alpha);
    });
  });

  // Flying fruit slices
  slices.forEach((s) => {
    const t = clamp((p - s.t0) / (1 - s.t0));
    if (t <= 0) {
      s.el.style.opacity = "0";
      return;
    }
    const fly = easeOut(Math.min(1, t * 1.25));
    const cx = W / 2;
    const cy = H / 2;
    const x = lerp(mouth.x, cx + Math.cos(s.angle) * s.dist, fly) + Math.sin(s.bob + p * 5) * s.drift * t;
    const y = lerp(mouth.y, cy + Math.sin(s.angle) * s.dist * 0.8, fly) + t * t * H * 0.12 * s.depth + Math.cos(s.bob + p * 4) * 12 * t;
    const scale = lerp(0.15, 1, easeOut(Math.min(1, t * 1.8)));
    const rot = s.rot0 + s.spin * fly + p * 40 * s.depth;
    const fade = Math.min(1, t * 8) * (1 - clamp((p - 0.94) / 0.06));
    const hh = s.shape === "wedge" ? s.size * 0.6 : s.size;
    s.el.style.opacity = String(fade);
    s.el.style.transform = `translate3d(${x - s.size / 2}px, ${y - hh / 2}px, 0) rotate(${rot}deg) scale(${scale})`;
  });
}

function initBurst() {
  if (!burstSection) return;
  buildBurst();

  const tab = burstSection.querySelector(".tab-group");
  const hole = burstSection.querySelector(".can-hole");
  const can = burstSection.querySelector(".can-burst");
  const steps = gsap.utils.toArray(".burst-steps li");
  const copies = gsap.utils.toArray(".burst-copy");
  const bar = document.querySelector(".burst-progress span");

  const setStep = (p) => {
    const idx = p < 0.16 ? 0 : p < 0.32 ? 1 : p < 0.62 ? 2 : 3;
    steps.forEach((li, i) => li.classList.toggle("is-active", i === idx));
    if (bar) bar.style.transform = `scaleX(${p})`;
  };

  if (reduce) {
    gsap.set(".bt-1", { yPercent: -20, autoAlpha: 0.25 });
    gsap.set(".bt-2", { yPercent: 20, autoAlpha: 0.25 });
    if (tab) gsap.set(tab, { rotateX: -130, y: -6, transformPerspective: 400 });
    if (hole) gsap.set(hole, { opacity: 1 });
    copies.forEach((c, i) => gsap.set(c, { autoAlpha: i === 3 ? 1 : 0, y: 0 }));
    setStep(0.62);
    renderBurst(0);
    return;
  }

  gsap.set(tab, { transformPerspective: 300, transformOrigin: "50% 85%" });
  gsap.set(copies[0], { autoAlpha: 1, y: 0 });

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: burstSection,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * (window.innerWidth < 700 ? 3.2 : 4))}`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => setStep(self.progress),
      onRefresh: () => {
        buildBurst();
        renderBurst(performance.now());
      },
    },
  });

  tl.to(burstState, { p: 1, duration: 1, onUpdate: () => renderBurst(performance.now()) }, 0)
    // headline moves apart to frame the can
    .fromTo(".bt-1", { yPercent: 0 }, { yPercent: -25, duration: 0.3 }, 0)
    .fromTo(".bt-2", { yPercent: 0 }, { yPercent: 25, duration: 0.3 }, 0)
    .to([".bt-1", ".bt-2"], { autoAlpha: 0.22, duration: 0.25 }, 0.3)
    // can settles and tilts slightly
    .fromTo(can, { rotate: 0, scale: 0.92 }, { rotate: -3, scale: 1, duration: 0.18, ease: "power1.out" }, 0)
    // pull tab lifts, then pops open
    .to(tab, { rotateX: -35, duration: 0.1, ease: "power1.inOut" }, 0.16)
    .to(tab, { rotateX: -145, y: -4, duration: 0.08, ease: "back.out(2)" }, 0.27)
    .to(hole, { opacity: 1, duration: 0.03 }, 0.29)
    .to(can, { rotate: 4, duration: 0.06, ease: "power2.out" }, 0.3)
    .to(can, { rotate: -2, duration: 0.12, ease: "elastic.out(1, 0.4)" }, 0.36)
    .to(can, { y: 18, scale: 0.96, duration: 0.4 }, 0.6)
    // captions
    .to(copies[0], { autoAlpha: 0, y: -14, duration: 0.05 }, 0.16)
    .fromTo(copies[1], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.05 }, 0.2)
    .to(copies[1], { autoAlpha: 0, y: -14, duration: 0.05 }, 0.34)
    .fromTo(copies[2], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.05 }, 0.38)
    .to(copies[2], { autoAlpha: 0, y: -14, duration: 0.05 }, 0.62)
    .fromTo(copies[3], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.05 }, 0.66);

  // Keep the fizz column alive while the section is on screen
  gsap.ticker.add((time) => {
    if (burstState.p > 0.3 && burstState.p < 1 && ScrollTrigger.isInViewport(stage)) renderBurst(time * 1000);
  });
}

initBurst();

/* ------------------------------------------------------------------ */
/* Flavour lineup                                                      */
/* ------------------------------------------------------------------ */

const LINEUP = [
  {
    key: "blood-orange",
    name: "Blood Orange",
    notes: "Jammy blood orange, bitter peel and a ruby finish.",
    origin: "Sicilian blood oranges",
    profile: "Bold · Berry-tart",
    serve: "Over crushed ice",
    bg: "#FF5A1F",
    ink: "#0E0D0C",
    floats: ["bloodOrange", "bloodOrange", "yuzu"],
  },
  {
    key: "yuzu-lime",
    name: "Yuzu Lime",
    notes: "Floral yuzu, sharp lime zest and a clean green spark.",
    origin: "Yuzu and Persian limes",
    profile: "Bright · Floral-sharp",
    serve: "Straight from the can",
    bg: "#C8F53B",
    ink: "#0E0D0C",
    floats: ["lime", "yuzu", "lime"],
  },
  {
    key: "pink-grapefruit",
    name: "Pink Grapefruit",
    notes: "Pink pith, honeyed bitterness and a long citrus finish.",
    origin: "Pink grapefruit",
    profile: "Bittersweet · Crisp",
    serve: "With a salted rim",
    bg: "#FF8FAB",
    ink: "#0E0D0C",
    floats: ["grapefruit", "grapefruit", "bloodOrange"],
  },
  {
    key: "calamansi-gold",
    name: "Calamansi Gold",
    notes: "Sunny calamansi, mandarin honey and a golden sparkle.",
    origin: "Calamansi and mandarins",
    profile: "Sweet-tart · Sunny",
    serve: "Over ice with mint",
    bg: "#FFC21A",
    ink: "#0E0D0C",
    floats: ["calamansi", "lemon", "calamansi"],
  },
];

const flavourSection = document.querySelector(".flavours");
const tabs = gsap.utils.toArray(".flavour-tab");
const panel = document.querySelector(".flavour-panel");
const flavourCan = document.querySelector(".can-flavour");
const floats = gsap.utils.toArray(".flavour-float");
let currentFlavour = 0;
let switching = false;

function paintFloats(i) {
  floats.forEach((el, k) => {
    el.innerHTML = sliceSVG(LINEUP[i].floats[k]);
  });
}
paintFloats(0);

function applyFlavour(i) {
  const f = LINEUP[i];
  flavourCan.innerHTML = canSVG(f.key, { seed: 5 + i * 23 });
  flavourCan.dataset.flavour = f.key;
  paintFloats(i);
  panel.querySelector(".fp-num").textContent = String(i + 1).padStart(2, "0");
  panel.querySelector(".flavour-name").textContent = f.name;
  panel.querySelector(".flavour-notes").textContent = f.notes;
  panel.querySelector(".fp-origin").textContent = f.origin;
  panel.querySelector(".fp-profile").textContent = f.profile;
  panel.querySelector(".fp-serve").textContent = f.serve;
  panel.setAttribute("aria-labelledby", `tab-${i}`);
  flavourSection.style.setProperty("--flavour-bg", f.bg);
  tabs.forEach((t, k) => {
    const active = k === i;
    t.classList.toggle("is-active", active);
    t.setAttribute("aria-selected", String(active));
    t.tabIndex = active ? 0 : -1;
  });
  currentFlavour = i;
}

function setFlavour(i, { focus = false } = {}) {
  const next = (i + LINEUP.length) % LINEUP.length;
  if (focus) tabs[next].focus();
  if (next === currentFlavour || switching) return;
  if (reduce) {
    applyFlavour(next);
    return;
  }
  switching = true;
  const dir = next > currentFlavour ? 1 : -1;
  const text = panel.querySelectorAll(".flavour-kicker, .flavour-name, .flavour-notes, .flavour-specs, .flavour-nav");
  const out = gsap.timeline({
    onComplete: () => {
      applyFlavour(next);
      gsap.timeline({ onComplete: () => (switching = false) })
        .fromTo(flavourCan, { rotateY: dir * 90, autoAlpha: 0.2, scale: 0.94 }, { rotateY: 0, autoAlpha: 1, scale: 1, duration: 0.7, ease: "expo.out" })
        .fromTo(floats, { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 0.7, stagger: 0.06, ease: "back.out(1.7)" }, 0.1)
        .fromTo(text, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.05, ease: "power3.out" }, 0.05);
    },
  });
  gsap.set(flavourCan, { transformPerspective: 1200 });
  out
    .to(flavourCan, { rotateY: dir * -90, autoAlpha: 0.2, scale: 0.94, duration: 0.32, ease: "power2.in" }, 0)
    .to(floats, { scale: 0, duration: 0.25, ease: "power2.in" }, 0)
    .to(text, { autoAlpha: 0, y: -16, duration: 0.25, stagger: 0.02, ease: "power2.in" }, 0);
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => setFlavour(i));
});

document.querySelector(".flavour-tabs")?.addEventListener("keydown", (e) => {
  const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  if (e.key in keys) {
    e.preventDefault();
    setFlavour(currentFlavour + keys[e.key], { focus: true });
  } else if (e.key === "Home") {
    e.preventDefault();
    setFlavour(0, { focus: true });
  } else if (e.key === "End") {
    e.preventDefault();
    setFlavour(LINEUP.length - 1, { focus: true });
  }
});

document.querySelector(".fp-prev")?.addEventListener("click", () => setFlavour(currentFlavour - 1));
document.querySelector(".fp-next")?.addEventListener("click", () => setFlavour(currentFlavour + 1));

// Scrolling through the flavour section steps through the lineup on large screens
if (!reduce && window.innerWidth >= 1024) {
  // Clicking is the primary interaction; scroll nudges are left to the user.
}

if (!reduce) {
  gsap.from(".flavour-stage .can", {
    yPercent: 20,
    rotate: -10,
    autoAlpha: 0,
    duration: 1.2,
    ease: "expo.out",
    scrollTrigger: { trigger: ".flavours", start: "top 70%" },
  });
  gsap.to(".flavour-orbit", {
    rotate: 120,
    ease: "none",
    scrollTrigger: { trigger: ".flavours", start: "top bottom", end: "bottom top", scrub: true },
  });
}

/* ------------------------------------------------------------------ */
/* Reveals, counters, quote                                            */
/* ------------------------------------------------------------------ */

if (!reduce) {
  gsap.utils.toArray(".reveal").forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0,
      y: 40,
      duration: 1,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  gsap.utils.toArray(".ritual-step").forEach((el, i) => {
    gsap.from(el, {
      y: 80,
      rotate: i % 2 ? 3 : -3,
      autoAlpha: 0,
      duration: 1.1,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 90%" },
    });
  });

  gsap.from(".qw", {
    yPercent: 60,
    autoAlpha: 0,
    rotate: 4,
    stagger: 0.08,
    ease: "none",
    scrollTrigger: { trigger: ".quote", start: "top 80%", end: "center 55%", scrub: true },
  });
  gsap.to(".quote-slices span", {
    yPercent: (i) => (i % 2 ? -40 : 40),
    rotate: (i) => (i % 2 ? 30 : -30),
    ease: "none",
    scrollTrigger: { trigger: ".quote", start: "top bottom", end: "bottom top", scrub: true },
  });

  gsap.from(".footer-word", {
    yPercent: 30,
    autoAlpha: 0,
    ease: "none",
    scrollTrigger: { trigger: ".footer-word", start: "top bottom", end: "bottom 90%", scrub: true },
  });
}

gsap.utils.toArray(".count").forEach((el) => {
  const to = parseFloat(el.dataset.to);
  const decimals = parseInt(el.dataset.decimals || "0", 10);
  if (reduce) {
    el.textContent = to.toFixed(decimals);
    return;
  }
  const obj = { v: 0 };
  el.textContent = (0).toFixed(decimals);
  gsap.to(obj, {
    v: to,
    duration: 1.8,
    ease: "power2.out",
    scrollTrigger: { trigger: el, start: "top 85%" },
    onUpdate: () => {
      el.textContent = obj.v.toFixed(decimals);
    },
  });
});

/* ------------------------------------------------------------------ */
/* Waitlist form (client-side only, nothing is sent or stored)          */
/* ------------------------------------------------------------------ */

const form = document.querySelector(".waitlist");
form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = form.querySelector("input");
  const status = form.querySelector(".waitlist-status");
  const value = input.value.trim();
  const valid = /^[^s@]+@[^s@]+.[^s@]{2,}$/.test(value);
  if (!valid) {
    status.textContent = "Please enter a valid email address.";
    status.classList.add("is-error");
    input.focus();
    return;
  }
  status.classList.remove("is-error");
  status.textContent = "You're on the fizz list! We'll keep a can cold for you.";
  input.value = "";
});

/* ------------------------------------------------------------------ */
/* Resize                                                              */
/* ------------------------------------------------------------------ */

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    buildBurst();
    renderBurst(performance.now());
    ScrollTrigger.refresh();
  }, 150);
});
