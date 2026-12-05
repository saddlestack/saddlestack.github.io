// Motion for the portfolio pages. Runs only when the reader allows motion:
// the inline check in <head> adds the "motion" class to <html> first.
// Without this file (or without JavaScript) every element is simply visible.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('motion')) return;
  root.classList.add('motion-js');

  // 1. Hero headline: the words come into focus one after another.
  const h1 = document.querySelector('.hero h1');
  if (h1) {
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
  const phones = document.querySelector('.hero-phones');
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

  // 3. Numbers count up once they are on screen. Years stay as they are.
  const counters = [...document.querySelectorAll('.numbers b')];
  const isYear = (n) => Number(n) >= 1900;
  counters.forEach((b) => {
    b.dataset.final = b.textContent;
    b.setAttribute('aria-label', b.textContent);
    b.textContent = b.textContent.replace(/\d+/g, (n) => (isYear(n) ? n : '0'));
  });
  const countUp = (b, delay) => {
    const final = b.dataset.final;
    const duration = 1200;
    let t0 = 0;
    const step = (now) => {
      if (!t0) t0 = now + delay;
      const p = Math.max(0, Math.min(1, (now - t0) / duration));
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      b.textContent = final.replace(/\d+/g, (n) => (isYear(n) ? n : String(Math.round(Number(n) * eased))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // 4. Mark blocks as "in" when they reach the screen: the CSS does the rest.
  const watched = document.querySelectorAll('.gallery, .steps, .numbers');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      if (entry.target.classList.contains('numbers')) {
        counters.forEach((b, i) => countUp(b, i * 100));
      }
      io.unobserve(entry.target);
    });
  }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
  watched.forEach((el) => io.observe(el));
})();
