/* =========================================================
   Muhammad Hassan — E-commerce Portfolio
   Vanilla JS interactions (no framework, no build step).
   Three.js is loaded from a CDN only for the hero scene and
   fails gracefully to a static fallback if it can't load.
   ========================================================= */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
const isSmall = () => window.innerWidth < 760;

/* ---------- Loader ---------- */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => loader && loader.classList.add('done'), 350);
});

/* ---------- Navbar ---------- */
function initNav() {
  const navbar = document.getElementById('navbar');
  const burger = document.getElementById('navBurger');
  const links = document.querySelectorAll('[data-nav]');

  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    lastY = window.scrollY;
  }, { passive: true });

  burger.addEventListener('click', () => {
    const open = navbar.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  links.forEach(link => {
    link.addEventListener('click', () => {
      navbar.classList.remove('menu-open');
    });
  });

  const sections = [...links].map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = '#' + entry.target.id;
      const link = document.querySelector(`[data-nav][href="${id}"]`);
      if (!link) return;
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  sections.forEach(s => spy.observe(s));
}

/* ---------- Scroll reveal ---------- */
function initReveal() {
  const items = document.querySelectorAll('.reveal-up, .reveal-fade');
  if (reduceMotion) { items.forEach(el => el.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  items.forEach(el => io.observe(el));
}

/* ---------- Animated counters ---------- */
function initCounters() {
  const els = document.querySelectorAll('[data-counter]');
  const animate = (el) => {
    const target = parseFloat(el.dataset.target || '0');
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const start = performance.now();
    const duration = 1400;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { animate(entry.target); io.unobserve(entry.target); }
    });
  }, { threshold: 0.6 });
  els.forEach(el => io.observe(el));
}

/* ---------- Cursor glow ---------- */
function initCursorGlow() {
  if (isTouch) return;
  const glow = document.querySelector('.cursor-glow');
  window.addEventListener('mousemove', (e) => {
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
    glow.classList.add('active');
  }, { passive: true });
  window.addEventListener('mouseleave', () => glow.classList.remove('active'));
}

/* ---------- Magnetic buttons ---------- */
function initMagnetic() {
  if (isTouch || reduceMotion) return;
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.22}px, ${y * 0.32}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
}

/* ---------- 3D tilt cards ---------- */
function initTilt() {
  if (isTouch || reduceMotion) return;
  document.querySelectorAll('[data-tilt]').forEach(card => {
    const inner = card.querySelector('.tilt-card-inner');
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 10;
      const ry = (px - 0.5) * 12;
      inner.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
      inner.style.setProperty('--mx', `${px * 100}%`);
      inner.style.setProperty('--my', `${py * 100}%`);
    });
    card.addEventListener('mouseleave', () => { inner.style.transform = ''; });
  });
}

/* ---------- Soft tilt for cards without a nested inner wrapper ---------- */
function initSoftTilt() {
  if (isTouch || reduceMotion) return;
  document.querySelectorAll('[data-tilt-soft]').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 7;
      const ry = (px - 0.5) * 8;
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(4px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

/* ---------- Ambient background orb parallax ---------- */
function initOrbParallax() {
  const orbs = document.querySelectorAll('[data-orb]');
  if (!orbs.length) return;

  let scrollY = window.scrollY, mx = 0, my = 0;
  let px = 0, py = 0;

  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });
  if (!isTouch) {
    window.addEventListener('mousemove', (e) => {
      mx = (e.clientX / window.innerWidth - 0.5);
      my = (e.clientY / window.innerHeight - 0.5);
    }, { passive: true });
  }

  function frame() {
    px += (mx - px) * 0.04;
    py += (my - py) * 0.04;
    orbs.forEach(orb => {
      const strength = parseFloat(orb.dataset.orb || '0.03');
      const scrollShift = scrollY * strength;
      const mouseShift = 60 * strength * 10;
      orb.style.transform = `translate3d(${px * mouseShift}px, ${scrollShift + py * mouseShift}px, 0)`;
    });
    requestAnimationFrame(frame);
  }
  if (!reduceMotion) requestAnimationFrame(frame);
}

/* ---------- Process line fill on scroll ---------- */
function initProcessLine() {
  const track = document.querySelector('.process-track');
  const fill = document.getElementById('processFill');
  if (!track || !fill) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { fill.style.width = '100%'; io.disconnect(); }
    });
  }, { threshold: 0.4 });
  io.observe(track);
}

/* ---------- Skill cloud (pure CSS 3D sphere) ---------- */
function initSkillCloud() {
  const wrap = document.getElementById('skillCloud');
  const layer = document.getElementById('skillBadges');
  if (!wrap || !layer) return;

  const skills = [
    'Shopify', 'Shopify Liquid', 'Product Research', 'Winning Products', 'UI/UX',
    'CRO', 'Meta Ads', 'TikTok Ads', 'Google Ads', 'SEO', 'Email Marketing',
    'Copywriting', 'Branding', 'Analytics', 'Sales Funnels', 'Dropshipping',
    'Automation', 'Marketing Strategy'
  ];

  const radius = isSmall() ? 150 : 230;
  const n = skills.length;
  const badgeEls = skills.map((label, i) => {
    // Fibonacci sphere distribution
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;

    const el = document.createElement('span');
    el.className = 'skill-badge';
    el.textContent = label;
    el.style.transform = `translate3d(${x * radius}px, ${y * radius}px, ${z * radius}px) translate(-50%,-50%)`;
    layer.appendChild(el);
    return { el, x, y, z };
  });

  let rotX = -0.15, rotY = 0;
  let dragging = false, lastX = 0, lastY = 0;
  let autoSpin = !reduceMotion;

  function render() {
    layer.style.transform = `rotateX(${rotX}rad) rotateY(${rotY}rad)`;
  }
  render();

  function frame() {
    if (autoSpin && !dragging) rotY += 0.0022;
    render();
    requestAnimationFrame(frame);
  }
  if (!reduceMotion) requestAnimationFrame(frame); else render();

  const onDown = (x, y) => { dragging = true; lastX = x; lastY = y; wrap.style.cursor = 'grabbing'; };
  const onMove = (x, y) => {
    if (!dragging) return;
    rotY += (x - lastX) * 0.006;
    rotX += (y - lastY) * -0.006;
    rotX = Math.max(-1.1, Math.min(1.1, rotX));
    lastX = x; lastY = y;
  };
  const onUp = () => { dragging = false; wrap.style.cursor = 'grab'; };

  wrap.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
  window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
  window.addEventListener('mouseup', onUp);

  wrap.addEventListener('touchstart', (e) => { const t = e.touches[0]; onDown(t.clientX, t.clientY); }, { passive: true });
  wrap.addEventListener('touchmove', (e) => { const t = e.touches[0]; onMove(t.clientX, t.clientY); }, { passive: true });
  wrap.addEventListener('touchend', onUp);
}

/* ---------- Portfolio case-study modal ---------- */
function initCaseModal() {
  const modal = document.getElementById('caseModal');
  if (!modal) return;

  const cases = {
    fashion: {
      title: 'Fashion Store — Concept Project',
      challenge: 'A concept apparel brand needed a store that felt premium on mobile, where most fashion traffic converts.',
      strategy: 'Lead with lifestyle imagery, simplify navigation to three core collections, and reduce checkout steps.',
      product: 'A curated capsule collection concept, positioned around a single seasonal drop.',
      store: 'Shopify theme customized with a large hero lookbook, sticky add-to-cart and size-guide modals.',
      marketing: 'Concept plan: Meta and TikTok creative testing paired with an email capture pop-up for the drop.'
    },
    beauty: {
      title: 'Beauty Brand — Concept Project',
      challenge: 'A beauty brand concept needed packaging-led visuals and trust signals for a first-time buyer.',
      strategy: 'Ingredient storytelling, before/after style proof blocks, and a bundle offer on the product page.',
      product: 'A skincare-focused range concept built around one hero product.',
      store: 'Shopify build with ingredient breakdown sections and a review-forward product template.',
      marketing: 'Concept plan: influencer seeding paired with Google Shopping for high-intent searches.'
    },
    gadget: {
      title: 'Gadget Store — Concept Project',
      challenge: 'A gadget concept required fast validation before committing budget to inventory.',
      strategy: 'Run product research against demand and competition data before designing the storefront.',
      product: 'Shortlisted using search trend and competitor-saturation analysis.',
      store: 'Lightweight Shopify build focused on a single hero product page and fast load times.',
      marketing: 'Concept plan: TikTok organic + paid to validate demand ahead of scaling spend.'
    },
    fitness: {
      title: 'Fitness Brand — Concept Project',
      challenge: 'A fitness brand concept needed a store and marketing plan that could scale together.',
      strategy: 'Build a content-driven store, then layer in retention flows once first orders come in.',
      product: 'An entry-level fitness accessory line concept with room for future bundles.',
      store: 'Shopify store with a program/routine content section next to product listings.',
      marketing: 'Concept plan: Meta Ads full-funnel setup with retargeting on past site visitors.'
    }
  };

  const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };

  document.querySelectorAll('[data-case]').forEach(card => {
    const open = () => {
      const data = cases[card.dataset.case];
      if (!data) return;
      document.getElementById('caseTitle').textContent = data.title;
      set('caseChallenge', data.challenge);
      set('caseStrategy', data.strategy);
      set('caseProduct', data.product);
      set('caseStore', data.store);
      set('caseMarketing', data.marketing);
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });

  const close = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); };
  modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', close));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}

/* ---------- Testimonial slider ---------- */
function initTestimonials() {
  const track = document.getElementById('testiTrack');
  const dotsWrap = document.getElementById('testiDots');
  if (!track || !dotsWrap) return;
  const slides = [...track.children];
  slides.forEach((s, i) => {
    const dot = document.createElement('button');
    dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Show testimonial ${i + 1}`);
    dotsWrap.appendChild(dot);
    dot.addEventListener('click', () => show(i));
  });
  const dots = [...dotsWrap.children];
  let current = 0;
  function show(i) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (i + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }
  show(0);
  if (!reduceMotion) setInterval(() => show(current + 1), 5500);
}

/* ---------- Contact form ---------- */


/* ---------- Hero 3D scene (Three.js via CDN, progressive enhancement) ---------- */
async function initHeroScene() {
  const canvas = document.getElementById('heroScene');
  const fallback = document.getElementById('sceneFallback');
  if (!canvas) return;

  if (reduceMotion || isSmall()) {
    canvas.style.display = 'none';
    if (fallback) fallback.hidden = false;
    return;
  }

  let THREE;
  try {
    THREE = await import('https://unpkg.com/three@0.160.0/build/three.module.js');
  } catch {
    canvas.style.display = 'none';
    if (fallback) fallback.hidden = false;
    return;
  }

  const wrap = canvas.parentElement;
  let width = wrap.clientWidth, height = wrap.clientHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(0, 0, 9);

  const group = new THREE.Group();
  scene.add(group);

  const copper = 0xc98a4b;
  const teal = 0x3ecf8e;
  const ice = 0x6fa8ff;

  const matStore = new THREE.MeshStandardMaterial({ color: copper, metalness: 0.35, roughness: 0.35 });
  const matGhost = new THREE.MeshStandardMaterial({ color: 0x1a2130, metalness: 0.2, roughness: 0.6, transparent: true, opacity: 0.7 });
  const matTeal = new THREE.MeshStandardMaterial({ color: teal, metalness: 0.2, roughness: 0.4 });
  const matIce = new THREE.MeshStandardMaterial({ color: ice, metalness: 0.2, roughness: 0.4 });

  // storefront: stacked boxes (packages)
  const packages = new THREE.Group();
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), matStore);
  p1.position.set(-2.1, -0.6, 0);
  const p2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), matGhost);
  p2.position.set(-2.6, 0.6, -0.6);
  packages.add(p1, p2);
  group.add(packages);

  // cart ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 24, 100), matTeal);
  ring.position.set(1.9, 0.9, -0.3);
  ring.rotation.x = Math.PI / 2.3;
  group.add(ring);

  // revenue bars
  const bars = new THREE.Group();
  const heights = [0.7, 1.3, 1.0, 1.7];
  heights.forEach((h, i) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, h, 0.32), i % 2 === 0 ? matIce : matStore);
    bar.position.set(1.4 + i * 0.42, -1.3 + h / 2, 1.1);
    bars.add(bar);
  });
  group.add(bars);

  // orbiting dot (customer/order)
  const orderDot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 24), matTeal);
  group.add(orderDot);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(4, 5, 6);
  scene.add(key);
  const rim = new THREE.PointLight(copper, 1.4, 20);
  rim.position.set(-4, -2, 3);
  scene.add(rim);

  let targetRotX = 0, targetRotY = 0;
  let pointerActive = false;

  const onPointerMove = (clientX, clientY) => {
    const r = wrap.getBoundingClientRect();
    const nx = (clientX - r.left) / r.width - 0.5;
    const ny = (clientY - r.top) / r.height - 0.5;
    targetRotY = nx * 0.6;
    targetRotX = ny * -0.35;
  };
  wrap.addEventListener('mousemove', (e) => { pointerActive = true; onPointerMove(e.clientX, e.clientY); });
  wrap.addEventListener('mouseleave', () => { pointerActive = false; targetRotX = 0; targetRotY = 0; });

  const clock = new THREE.Clock();
  let raf;
  function animate() {
    raf = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    group.rotation.y += (targetRotY - group.rotation.y) * 0.04;
    group.rotation.x += (targetRotX - group.rotation.x) * 0.04;

    packages.position.y = Math.sin(t * 0.6) * 0.08;
    ring.rotation.z = t * 0.3;
    bars.children.forEach((b, i) => { b.position.y = -1.3 + heights[i] / 2 + Math.sin(t + i) * 0.04; });

    const orbitR = 2.6;
    orderDot.position.set(Math.cos(t * 0.5) * orbitR, 1.4 + Math.sin(t * 0.9) * 0.3, Math.sin(t * 0.5) * orbitR * 0.5);

    renderer.render(scene, camera);
  }
  animate();

  const ro = new ResizeObserver(() => {
    width = wrap.clientWidth; height = wrap.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
  ro.observe(wrap);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf); else animate();
  });
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initReveal();
  initCounters();
  initCursorGlow();
  initMagnetic();
  initTilt();
  initSoftTilt();
  initOrbParallax();
  initProcessLine();
  initSkillCloud();
  initCaseModal();
  initTestimonials();
  initContactForm();
  initHeroScene();
});
