// Canva story-page measuring helpers for the canva-challenge-story-pages skill.
// Paste the whole file into the browser's javascript tool on the open Canva editor.
// Read-only: it scrolls and measures, it never edits the design.
//
// Requires: viewport 1280x900, editor zoom 33% (a page renders at 357x639 CSS px),
// side panels closed while measuring.
//
//   await __run(2, 59)        measure a range (keep each call to about 55 pages)
//   __report()                pages more than 10 px off centre, and pages not measured
//   __targets([2, 3, 5])      new Y for the listed pages (omit the list for all off-centre pages)
//   await __go(37)            scroll to a page before selecting its picture
//   await __check(37)         with the Position panel open: throws unless page 37's picture is selected

const sleep = ms => new Promise(r => setTimeout(r, ms));
const S = 357 / 1080; // CSS px per design px

window.__sc = [...document.querySelectorAll('div')]
  .filter(d => d.scrollHeight > d.clientHeight + 2000 && /(auto|scroll)/.test(getComputedStyle(d).overflowY))
  .sort((a, b) => b.clientWidth - a.clientWidth)[0];
__sc.scrollTop = 0;
await sleep(2500);

const bgs = () => [...document.querySelectorAll('img')]
  .map(i => i.getBoundingClientRect())
  .filter(r => Math.round(r.width) === 357 && Math.round(r.height) === 639)
  .map(r => r.top + __sc.scrollTop)
  .sort((a, b) => a - b)
  .filter((t, i, a) => i == 0 || t - a[i - 1] > 100);

const first = bgs();
window.__t0 = first[0];
window.__pitch = first[1] - first[0];

// Which pixel rows of a picture contain visible ink (transparent background ignored).
const cache = new Map();
async function alpha(src) {
  if (cache.has(src)) return cache.get(src);
  const n = new Image();
  n.crossOrigin = 'anonymous';
  n.src = src;
  await n.decode();
  const c = document.createElement('canvas');
  c.width = n.naturalWidth;
  c.height = n.naturalHeight;
  const x = c.getContext('2d');
  x.drawImage(n, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  const rows = [];
  for (let y = 0; y < c.height; y++) {
    let k = 0;
    for (let i = 0; i < c.width; i++) if (d[(y * c.width + i) * 4 + 3] > 60) k++;
    rows.push(k > 2);
  }
  cache.set(src, rows);
  return rows;
}

window.__res = {};
async function measure() {
  for (const abs of bgs()) {
    const top = abs - __sc.scrollTop;
    const page = Math.round((abs - __t0) / __pitch) + 1;
    const inPage = r => r.top >= top - 8 && r.top < top + 630 && r.x + r.width / 2 > 450 && r.x + r.width / 2 < 900;
    const ps = [...document.querySelectorAll('p')]
      .map(p => ({ p, r: p.getBoundingClientRect(), s: getComputedStyle(p) }))
      .filter(o => o.r.width > 0 && inPage(o.r) && !o.s.fontFamily.includes('Times') && o.p.textContent.trim());
    const imgs = [...document.querySelectorAll('img')]
      .filter(i => {
        const r = i.getBoundingClientRect();
        const cy = r.top + r.height / 2;
        return r.width > 90 && r.width < 350 && r.height > 60 && cy > top && cy < top + 639 &&
          r.x + r.width / 2 > 450 && r.x + r.width / 2 < 900;
      })
      .map(i => {
        const ir = i.getBoundingClientRect();
        let c = i, box = ir;
        for (let k = 0; k < 3; k++) {
          c = c.parentElement;
          if (getComputedStyle(c).overflow === 'hidden') {
            const r = c.getBoundingClientRect();
            box = { left: Math.max(ir.left, r.left), top: Math.max(ir.top, r.top), right: Math.min(ir.right, r.right), bottom: Math.min(ir.bottom, r.bottom) };
            break;
          }
        }
        return { i, ir, box };
      });
    if (!ps.length) continue;
    if (!imgs.length) { __res[page] = { page, noimg: true }; continue; }
    imgs.sort((a, b) => b.ir.width * b.ir.height - a.ir.width * a.ir.height);
    const m = imgs[0];
    const mid = (m.box.top + m.box.bottom) / 2;
    const above = ps.filter(o => (o.r.top + o.r.bottom) / 2 < mid);
    const below = ps.filter(o => (o.r.top + o.r.bottom) / 2 > mid);
    const date = above.sort((a, b) => a.r.top - b.r.top)[0];
    const head = above.filter(o => o !== date);
    if (!head.length || !below.length) { __res[page] = { page, bad: ps.length }; continue; }
    let it = m.box.top, ib = m.box.bottom, ink = true;
    try {
      const rows = await alpha(m.i.src);
      const k = m.ir.height / rows.length;
      it = Math.max(m.box.top, m.ir.top + rows.indexOf(true) * k);
      ib = Math.min(m.box.bottom, m.ir.top + (rows.lastIndexOf(true) + 1) * k);
    } catch (e) { ink = false; }
    const d = v => Math.round((v - top) / S);
    const hb = Math.max(...head.map(o => o.r.bottom));
    const vt = Math.min(...below.map(o => o.r.top));
    const a = d(it) - (d(hb) - 24); // space above the drawing
    const b = (d(vt) + 8) - d(ib);  // space below the drawing
    __res[page] = { page, ink, y: d(m.box.top), w: Math.round((m.box.right - m.box.left) / S), a, b, off: Math.round((a - b) / 2) };
  }
}

window.__run = async (from, to) => {
  for (let pg = from; pg <= to; pg += 3) {
    __sc.scrollTop = (pg - 1) * __pitch;
    await sleep(1300);
    await measure();
  }
  return Object.keys(__res).length;
};

window.__report = (last = Math.max(...Object.keys(__res).map(Number))) => {
  const missing = [];
  for (let i = 1; i <= last; i++) if (!__res[i]) missing.push(i);
  const all = Object.values(__res);
  return {
    measured: all.length,
    missing,
    unreadable: all.filter(o => o.noimg || o.bad || o.ink === false).map(o => o.page),
    off: all.filter(o => Math.abs(o.off) > 10).map(o => [o.page, o.off]),
  };
};

window.__targets = pages => {
  window.__tg = {};
  const list = Object.values(__res)
    .filter(o => Math.abs(o.off) > 10 && o.ink && (!pages || pages.includes(o.page)))
    .sort((a, b) => a.page - b.page);
  for (const o of list) __tg[o.page] = { y: o.y, w: o.w, newY: o.y - o.off };
  return list.length + ' | ' + list.map(o => o.page + '>' + __tg[o.page].newY).join(' ');
};

window.__go = async pg => {
  __sc.scrollTop = (pg - 1) * __pitch;
  await sleep(1400);
  return pg;
};

window.__check = async pg => {
  await sleep(600);
  const v = [...document.querySelectorAll('input')].map(i => i.value).filter(v => /px$/.test(v)).map(parseFloat); // W, H, X, Y
  const t = __tg[pg];
  if (v.length < 4 || Math.abs(v[0] - t.w) > 2.5 || Math.abs(v[3] - t.y) > 1.6) {
    throw new Error('page ' + pg + ' selection mismatch ' + v.join(',') + ' want w' + t.w + ' y' + t.y);
  }
  return 'ok ' + pg;
};

({ pitch: __pitch, ready: true });
