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
