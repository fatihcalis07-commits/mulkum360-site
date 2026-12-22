// Oda karşılaştırma sürgüsü ve klip videosu
(() => {
  const k = document.querySelector('.kars'), g = k && k.querySelector('input');
  if (g) {
    const yaz = () => { k.style.setProperty('--k', g.value + '%'); g.setAttribute('aria-valuetext', `Yüzde ${100 - g.value} döşenmiş hâli görünüyor`); };
    g.addEventListener('input', yaz); yaz();
    // Kutunun her yerinden sürüklenir; dikey kaydırma sayfada kalır
    let s = false;
    const git = (e) => { const r = k.getBoundingClientRect(); g.value = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)); yaz(); };
    k.addEventListener('pointerdown', (e) => { s = true; if (e.pointerType === 'mouse') { k.setPointerCapture(e.pointerId); git(e); } });
    k.addEventListener('pointermove', (e) => { if (s) git(e); });
    ['pointerup', 'pointercancel'].forEach((o) => k.addEventListener(o, () => { s = false; }));
  }
  const v = document.querySelector('.klip video');
  if (v && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator.connection && navigator.connection.saveData))
    new IntersectionObserver((l) => l.forEach((x) => (x.isIntersecting ? v.play().catch(() => {}) : v.pause())), { threshold: 0.5 }).observe(v);
})();
