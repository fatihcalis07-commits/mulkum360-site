// Açılış: kaydırdıkça uydu görüntüsü ülkeden mahalleye iner, sonunda örnek yapı ve değeri görünür.
// Her yakınlık düzeyi (3..16) aynı noktayı ortalayan 1280 birimlik bir karedir; üst üste çizilir, böylece merkez hep nettir.
// Son düzey, .uydu kutusundaki net görüntüdür (17. düzeyde 2046 birim genişliğe karşılık gelir).
(() => {
  if (!document.documentElement.classList.contains('zum')) return;
  const bolum = document.querySelector('.kahraman'), sahne = bolum.querySelector('.sahne'), tuval = sahne.querySelector(':scope > canvas');
  const uydu = sahne.querySelector('.uydu'), son = uydu.querySelector('img'), yazi = sahne.querySelector('.olcek b'), c = tuval.getContext('2d', { alpha: false });
  const telefon = matchMedia('(max-width:760px)').matches, ILK = 3, SON = 16, BAS = telefon ? 4.6 : 5.15;
  const METRE = 78271.517 * Math.cos((40.958168 * Math.PI) / 180); // 0. düzeyde bir birimin metre karşılığı (512'lik karo)
  const kare = []; let en, boy, ox, oy, zSon, kirp, istek = 0, sonP = -1;

  function yukle(z) { return new Promise((t) => { const i = new Image(); i.decoding = 'async'; i.onload = () => { kare[z] = i; sonP = -1; iste(); t(); }; i.onerror = t; i.src = `assets/zum/${z}${telefon ? '-t' : ''}.webp`; }); }
  function olc() {
    const s = sahne.getBoundingClientRect(), u = uydu.getBoundingClientRect(), g = son.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    en = s.width; boy = s.height; ox = u.left + u.width / 2 - s.left; oy = u.top + u.height / 2 - s.top;
    zSon = 17 + Math.log2(u.width / 2046);
    kirp = [g.left - s.left - ox, g.top - s.top - oy, g.width, g.height];
    tuval.width = Math.round(en * d); tuval.height = Math.round(boy * d); c.setTransform(d, 0, 0, d, 0, 0); c.imageSmoothingQuality = 'high';
    sonP = -1; iste();
  }
  function ciz() {
    istek = 0;
    const r = bolum.getBoundingClientRect(), yol = r.height - boy, ham = Math.max(0, Math.min(1, (68 - r.top) / yol));
    if (ham === sonP) return; sonP = ham;
    const p = Math.min(1, ham / 0.82), e = p + 0.045 * Math.sin(2 * Math.PI * p) * -1; // başta ve sonda biraz yavaş
    const z = BAS + (zSon - BAS) * e;
    c.fillStyle = '#0B1B33'; c.fillRect(0, 0, en, boy);
    // En uzaktaki düzey ekranı tümüyle kaplayan son düzeydir; ondan öncekiler görünmez
    const yari = Math.max(ox, en - ox, oy, boy - oy); let taban = ILK;
    for (let k = SON; k >= ILK; k--) if (kare[k] && 640 * 0.86 * 2 ** (z - k) >= yari) { taban = k; break; }
    for (let k = taban; k <= SON; k++) {
      const b = 1280 * 2 ** (z - k); if (!kare[k] || b < 90) continue;
      c.globalAlpha = k === taban ? 1 : Math.min(1, (b - 90) / 260); c.drawImage(kare[k], ox - b / 2, oy - b / 2, b, b);
    }
    const o = 2 ** (z - zSon);
    if (son.complete && son.naturalWidth && o > 0.12) { c.globalAlpha = Math.min(1, (o - 0.12) / 0.3); c.drawImage(son, ox + kirp[0] * o, oy + kirp[1] * o, kirp[2] * o, kirp[3] * o); }
    c.globalAlpha = 1;
    const m = (METRE / 2 ** z) * en, y = m >= 1e5 ? Math.round(m / 1e4) * 10 : m >= 1e4 ? Math.round(m / 1e3) : m / 1e3;
    yazi.textContent = m >= 1000 ? y.toLocaleString('tr-TR', { maximumFractionDigits: m < 1e4 ? 1 : 0 }) + ' km' : Math.round(m / 10) * 10 + ' m';
    sahne.classList.toggle('indi', p > 0.985); sahne.classList.toggle('basladi', ham > 0.03);
  }
  const iste = () => { if (!istek) istek = requestAnimationFrame(ciz); };
  addEventListener('scroll', iste, { passive: true });
  let gen = innerWidth; addEventListener('resize', () => { if (telefon && innerWidth === gen && Math.abs(sahne.clientHeight - boy) < 2) return; gen = innerWidth; olc(); });
  son.addEventListener('load', () => { sonP = -1; iste(); });
  olc();
  // Önce görünen düzeyler, sonra kaydırdıkça gerekecekler
  yukle(5).then(() => Promise.all([yukle(4), yukle(3), yukle(6)])).then(async () => { for (let z = 7; z <= SON; z += 2) await Promise.all([yukle(z), z < SON ? yukle(z + 1) : 0]); });
})();
