// Motion for the portfolio pages. Runs only when the reader allows motion:
// the inline check in <head> adds the "motion" class to <html> first.
// Without this file (or without JavaScript) every element is simply visible.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('motion')) return;
  root.classList.add('motion-js');

  // 1. Hero headline: the words come into focus one after another.
  // A headline marked .split is already laid out in the HTML (personal page): leave it.
  const h1 = document.querySelector('.hero h1');
  if (h1 && !h1.classList.contains('split')) {
    const text = h1.textContent.trim();
    const words = text.split(/\s+/);
    h1.setAttribute('aria-label', text);
    h1.textContent = '';
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'w';
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--i', i);
      span.textContent = word;
      h1.append(span);
      if (i < words.length - 1) h1.append(' ');
    });
    h1.classList.add('split');
  }

  // 2. Hero phones follow the pointer a little (mouse or trackpad only).
  const hero = document.querySelector('.hero');
  const phones = document.querySelector('.hero-phones, .stack3d');
  if (hero && phones && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      phones.style.setProperty('--mx', x.toFixed(3));
      phones.style.setProperty('--my', y.toFixed(3));
      const moving = Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001;
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      start();
    });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; start(); });
  }

  // 2b. Studio stack: the layers spread further apart as the hero scrolls away.
  const stack = document.querySelector('.stack3d');
  if (stack && hero) {
    let sraf = 0;
    const spread = () => {
      sraf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight || 1)));
      stack.style.setProperty('--sg', (p * 70).toFixed(1) + 'px');
    };
    addEventListener('scroll', () => { if (!sraf) sraf = requestAnimationFrame(spread); }, { passive: true });
    spread();
  }

  // 2c. Personal page scene: loose notes (the brief) line up into a spec, then shrink into the phone (the app).
  // Scroll position drives it; the pointer tilts the stage a little.
  const scene = document.querySelector('.scene');
  if (scene) {
    const notes = [...scene.querySelectorAll('.note')];
    const phone = scene.querySelector('.scene-phone');
    const shot = phone && phone.querySelector('img');
    const rig = scene.querySelector('.rig');
    const phases = [...scene.querySelectorAll('.phases li')];
    // Loose positions: x, y, z (px) and rotations x, y, z (deg)
    const loose = [
      [-175, -215, 120, -14, 22, -8], [125, -175, -60, 10, -18, 7], [-70, -70, 190, -8, 28, 4],
      [165, 15, 40, 16, -26, -10], [-190, 105, -80, -12, 14, 9], [55, 175, 140, 8, -20, -6],
      [-35, 250, -20, -18, 10, 12],
    ];
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const seg = (p, a, b) => clamp01((p - a) / (b - a));
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const lerp = (a, b, t) => a + (b - a) * t;
    let mx = 0, my = 0, raf2 = 0, active = -1;
    const render = () => {
      raf2 = 0;
      const r = scene.getBoundingClientRect();
      const total = r.height - innerHeight;
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const p = total > 0 ? clamp01(-r.top / total) : 1;
      const a = ease(seg(p, 0.1, 0.42));   // loose -> spec
      const b = ease(seg(p, 0.55, 0.82));  // spec -> inside the phone
      const fade = seg(p, 0.8, 0.9);
      notes.forEach((n, i) => {
        const s = loose[i % loose.length];
        let x = lerp(s[0], -90, a), y = lerp(s[1], (i - 3) * 62, a), z = lerp(s[2], 0, a);
        const rx = lerp(s[3], 0, a), ry = lerp(s[4], 0, a), rz = lerp(s[5], 0, a);
        x = lerp(x, 150, b); y = lerp(y, -132 + i * 40, b);
        const sc = lerp(1, 0.7, b);
        n.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        n.style.setProperty('--t', a.toFixed(3));
        n.style.opacity = (1 - fade).toFixed(3);
      });
      const ph = ease(seg(p, 0.45, 0.7));
      if (phone) {
        phone.style.opacity = ph.toFixed(3);
        phone.style.transform = `translate3d(${lerp(330, 150, ph).toFixed(1)}px, ${lerp(30, 0, ph).toFixed(1)}px, -30px) rotateY(${lerp(-25, 0, ph).toFixed(2)}deg)`;
      }
      if (shot) shot.style.opacity = seg(p, 0.8, 0.92).toFixed(3);
      rig.style.transform = `rotateX(${(lerp(16, 0, a) - my * 5).toFixed(2)}deg) rotateY(${(lerp(-22, 0, a) + mx * 7).toFixed(2)}deg)`;
      const idx = p < 0.45 ? 0 : p < 0.82 ? 1 : 2;
      if (idx !== active) { phases.forEach((li, i) => li.classList.toggle('on', i === idx)); active = idx; }
    };
    const queue = () => { if (!raf2) raf2 = requestAnimationFrame(render); };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      scene.addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; queue(); });
    }
    render();
  }

  // 3. Numbers stay as written (2026-12-17: a count-up showed "0+" to anyone scrolling fast).

  // 4. Mark blocks as "in" when they reach the screen: the CSS does the rest.
  const watched = document.querySelectorAll('.steps');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
  watched.forEach((el) => io.observe(el));
})();
