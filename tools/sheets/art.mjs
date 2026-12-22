// Drawn content for the paper sheets used by the home page scene.
// Everything is generated, so there are no third-party pictures to license.
export const C = { paper: '#fffbf4', ink: '#1c1f19', soft: '#6e685d', orange: '#e65b37', deep: '#c64625', blush: '#f7d8cc', sage: '#6f7f68', green: '#2c3d33', line: 'rgba(60,52,42,.2)' };

export function rng(seed) {
  let a = seed;
  return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// Soft ridge line: a sum of a few sines, closed at the bottom of the picture.
function ridge(w, h, base, amp, seed) {
  const r = rng(seed), k = [...Array(5)].map((_, i) => [(.6 + i * .9 + r()) * Math.PI * 2 / w, r() * 7, amp / (1 + i * 1.15)]);
  let d = `M0 ${h}`;
  for (let x = 0; x <= w; x += 8) d += `L${x} ${(base + k.reduce((s, [f, p, a]) => s + Math.sin(x * f + p) * a, 0)).toFixed(1)}`;
  return d + `L${w} ${h}Z`;
}

function trees(w, h, base, amp, seed, col) {
  const r = rng(seed); let s = '';
  for (let x = -10; x < w + 10; x += 9 + r() * 13) {
    const t = 26 + r() * 44, y = base + Math.sin(x / 90 + seed) * amp + r() * 8, b = t * .21;
    s += `<path d="M${x} ${y - t}l${b * .55} ${t * .4}h${-b * .25}l${b * .55} ${t * .36}h${-b * .2}l${b * .5} ${t * .4}H${x - b * 1.15}l${b * .5} ${-t * .4}h${-b * .2}l${b * .55} ${-t * .36}h${-b * .25}Z" fill="${col}"/>`;
  }
  return s + `<path d="M0 ${h}V${base - 6}H${w}V${h}Z" fill="${col}"/>`;
}

export function hills(w, h) {
  const layers = [['#e9a98a', .54, 30], ['#cf8d76', .6, 34], ['#94867a', .67, 30], ['#657568', .75, 34], ['#435747', .84, 26]];
  return `<svg viewBox="0 0 ${w} ${h}"><defs><linearGradient id="hs" x2="0" y2="1"><stop stop-color="#f3b48d"/><stop offset=".34" stop-color="#f7cda8"/><stop offset=".62" stop-color="#fbe6cd"/></linearGradient>
  <linearGradient id="hf" x2="0" y2="1"><stop stop-color="#fff0dd" stop-opacity="0"/><stop offset="1" stop-color="#fff0dd" stop-opacity=".5"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#hs)"/><circle cx="${w * .66}" cy="${h * .36}" r="${h * .135}" fill="#e8603b"/>
  ${layers.map(([c, y, a], i) => `<path d="${ridge(w, h, h * y, a, 11 + i * 7)}" fill="${c}"/><path d="${ridge(w, h, h * y, a, 11 + i * 7)}" fill="url(#hf)" opacity="${.75 - i * .15}"/>`).join('')}
  ${trees(w, h, h * .95, 9, 4, '#26362c')}</svg>`;
}

export function sea(w, h) {
  const r = rng(5), H = h * .5; let g = '';
  for (let i = 0; i < 150; i++) {
    const t = r(), y = H + 4 + t * t * (h - H), s = .25 + t, l = (18 + r() * 60) * s, x = w * .36 + (r() - .5) * (60 + t * 300);
    g += `<rect x="${x - l / 2}" y="${y}" width="${l}" height="${1.4 + t * 3.4}" rx="2" fill="#fff1d6" opacity="${.65 - t * .35}"/>`;
  }
  return `<svg viewBox="0 0 ${w} ${h}"><defs><linearGradient id="ss" x2="0" y2="1"><stop stop-color="#48676a"/><stop offset=".6" stop-color="#9db3a4"/><stop offset="1" stop-color="#eed9b6"/></linearGradient>
  <linearGradient id="sw" x2="0" y2="1"><stop stop-color="#a9b7a2"/><stop offset=".3" stop-color="#587a78"/><stop offset="1" stop-color="#23413f"/></linearGradient></defs>
  <rect width="${w}" height="${H}" fill="url(#ss)"/><circle cx="${w * .36}" cy="${H * .6}" r="${w * .1}" fill="#fff3da"/>
  <path d="${ridge(w, H, H * .93, 9, 40)}" fill="#6d8a80"/><rect y="${H}" width="${w}" height="${h - H}" fill="url(#sw)"/>${g}
  <g transform="translate(${w * .69} ${H + h * .13})"><path d="M-46 0H50L34 17H-30Z" fill="#1d2c2a"/><path d="M2 -5V-104C36 -70 44 -36 46 -8Z" fill="#fff6e6"/><path d="M-4 -8V-84C-26 -58 -36 -30 -40 -8Z" fill="#e65b37"/><path d="M-34 20H36L20 26H-18Z" fill="#1d2c2a" opacity=".35"/></g></svg>`;
}

export function arches(w, h) {
  const n = 3, bw = w * .235, gap = (w - n * bw) / (n + 1); let s = '';
  for (let i = 0; i < n; i++) {
    const x = gap + i * (bw + gap), y = h * .3, R = bw / 2;
    const p = `M${x} ${h * .86}V${y + R}A${R} ${R} 0 0 1 ${x + bw} ${y + R}V${h * .86}Z`;
    s += `<clipPath id="ac${i}"><path d="${p}"/></clipPath><path d="${p}" fill="#8b3a24"/><g clip-path="url(#ac${i})"><path d="${p}" fill="#f2c9a1" transform="translate(${bw * .2} 0)"/><path d="M0 ${h * .7}H${w}V${h}H0Z" fill="#5f7a6a" transform="translate(${bw * .2} 0)"/><circle cx="${w * .8}" cy="${h * .47}" r="${w * .06}" fill="#fff3da"/></g>`;
  }
  return `<svg viewBox="0 0 ${w} ${h}"><defs><linearGradient id="aw" x2="1" y2=".3"><stop stop-color="#ee8a5f"/><stop offset="1" stop-color="#d9623c"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#aw)"/><path d="M0 0H${w}V${h * .12}L0 ${h * .2}Z" fill="#b4482a"/>${s}
  <path d="M0 ${h * .86}H${w}V${h}H0Z" fill="#f0c7a2"/>${[0, 1, 2].map(i => { const x = gap + i * (bw + gap); return `<path d="M${x + 6} ${h * .86}h${bw - 6}l${-bw * .55} ${h * .14}h${-bw}Z" fill="#fbe3c6"/>`; }).join('')}</svg>`;
}

export function contours({ contours: mk, geoPath }, w, h) {
  const W = 120, H = Math.round(W * h / w), v = new Float64Array(W * H);
  const peaks = [[.36, .34, 1, .2], [.7, .6, .82, .17], [.2, .78, .5, .15], [.86, .18, .42, .14], [.52, .5, .34, .3]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x / W, Y = y / H; let s = 0;
    for (const [px, py, a, r] of peaks) s += a * Math.exp(-(((X - px) ** 2) + ((Y - py) * h / w) ** 2 * .62) / (2 * r * r));
    v[y * W + x] = s + .05 * Math.sin(X * 17 + Y * 9) + .035 * Math.sin(Y * 27 - X * 12) + .02 * Math.sin(X * 44);
  }
  const th = [...Array(24)].map((_, i) => .1 + i * .052), path = geoPath(), k = (w + 14) / W;
  const cs = mk().size([W, H]).thresholds(th)([...v]);
  return `<svg viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#dfe6d6"/><g transform="translate(-7 -7) scale(${k})">
  ${cs.map((c, i) => `<path d="${path(c) || ''}" fill="${['#d3dcc7', '#c6d2ba', '#b8c7ad', '#aabb9f', '#9caf93', '#8ea387'][Math.min(5, i >> 2)]}" stroke="#4e6350" stroke-width="${i % 4 ? .16 : .42}"/>`).join('')}</g>
  <path d="M${w * .06} ${h * .98}C${w * .3} ${h * .86} ${w * .1} ${h * .62} ${w * .37} ${h * .56}S${w * .56} ${h * .4} ${w * .37} ${h * .335}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/>
  <path d="M${w * .06} ${h * .98}C${w * .3} ${h * .86} ${w * .1} ${h * .62} ${w * .37} ${h * .56}S${w * .56} ${h * .4} ${w * .37} ${h * .335}" fill="none" stroke="#e65b37" stroke-width="4.5" stroke-dasharray="1 11" stroke-linecap="round"/>
  <circle cx="${w * .37}" cy="${h * .335}" r="13" fill="#e65b37" stroke="#fff" stroke-width="4"/></svg>`;
}

export function fern(w, h) {
  let s = '';
  const stem = t => [w * .5 + Math.sin(t * 2.1 - .4) * w * .1 + (t - .5) * w * .1, h * .93 - t * h * .8];
  const leaf = (x, y, a, l, col, d = 0) => {
    const c = Math.cos(a), n = Math.sin(a), wd = l * .15;
    s += `<path d="M${x} ${y}Q${x + c * l * .45 - n * wd * 1.5} ${y + n * l * .45 + c * wd * 1.5} ${x + c * l} ${y + n * l}Q${x + c * l * .45 + n * wd * 1.5} ${y + n * l * .45 - c * wd * 1.5} ${x} ${y}Z" fill="${col}"/>`;
  };
  for (let i = 0; i < 17; i++) {
    const t = .1 + i / 17 * .87, [x, y] = stem(t), L = w * .36 * Math.pow(Math.sin(Math.PI * Math.min(1, (1 - t) * .92 + .06)), .8);
    for (const side of [-1, 1]) {
      const a0 = -Math.PI / 2 + side * (1.22 - t * .45), n = Math.max(3, Math.round(L / 17));
      let px = x, py = y, a = a0;
      const pts = [[px, py]];
      for (let j = 1; j <= n; j++) {
        a = a0 - side * j / n * .42; px += Math.cos(a) * L / n; py += Math.sin(a) * L / n; pts.push([px, py]);
        const q = L * .19 * (1 - j / (n + 1.6)) + 7;
        leaf(px, py, a - .95, q, j % 2 ? '#3c5443' : '#4a6550'); leaf(px, py, a + .95, q, '#5b7760');
      }
      s += `<polyline points="${pts.map(p => p.map(v => v.toFixed(1))).join(' ')}" fill="none" stroke="#33473a" stroke-width="1.6"/>`;
      leaf(px, py, a, 11, '#4a6550');
    }
  }
  const st = [...Array(40)].map((_, i) => stem(i / 39).map(v => v.toFixed(1))).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}"><polyline points="${st}" fill="none" stroke="#33473a" stroke-width="4" stroke-linecap="round"/>${s}</svg>`;
}

// A real piece of sky: the bright northern stars, by right ascension (hours) and declination.
export function sky(w, h) {
  const S = {
    UMa: [[11.06, 61.75], [11.03, 56.38], [11.9, 53.69], [12.26, 57.03], [12.9, 55.96], [13.4, 54.93], [13.79, 49.31]],
    UMi: [[2.53, 89.26], [17.54, 86.59], [16.77, 82.04], [15.73, 77.79], [14.85, 74.16], [15.35, 71.83], [16.29, 75.76]],
    Cas: [[.15, 59.15], [.68, 56.54], [.95, 60.72], [1.43, 60.24], [1.91, 63.67]],
    Cep: [[21.31, 62.59], [21.48, 70.56], [23.66, 77.63], [22.83, 66.2], [22.18, 58.2]],
    Dra: [[11.52, 69.33], [12.56, 69.79], [14.07, 64.38], [15.42, 58.97], [16.4, 61.51], [17.15, 65.71], [19.21, 67.66], [17.89, 56.87], [17.94, 51.49], [17.51, 52.3], [17.54, 55.18]],
    Cyg: [[20.69, 45.28], [20.37, 40.26], [19.94, 35.08], [19.51, 27.96]], Cy2: [[19.75, 45.13], [20.37, 40.26], [20.77, 33.97]],
    Lyr: [[18.62, 38.78], [18.75, 37.6], [18.98, 32.69], [18.83, 33.36], [18.75, 37.6]],
    Aur: [[5.28, 46], [5.99, 44.95], [5.99, 37.21], [5.44, 28.61], [4.95, 33.17], [5.28, 46]],
    Per: [[3.08, 53.51], [3.41, 49.86], [3.72, 47.79], [3.96, 40.01], [3.9, 31.88]], Pe2: [[3.41, 49.86], [3.14, 40.96]],
    Gem: [[7.58, 31.89], [6.73, 25.13]], Leo: [[9.76, 23.77], [10.28, 23.42]], Boo: [[14.53, 38.31], [15.03, 40.39], [15.26, 33.31], [14.75, 27.07], [14.53, 30.37], [14.53, 38.31]],
    And: [[2.06, 42.33], [1.16, 35.62], [.66, 30.86], [.14, 29.09]],
  };
  const cx = w / 2, cy = h * .45, R = w * .43;
  const P = ([ra, d]) => { const a = ra / 24 * Math.PI * 2 - .6, r = (90 - d) / 68 * R; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  const r = rng(9); let dots = '';
  for (let i = 0; i < 420; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * R; dots += `<circle cx="${cx + Math.cos(a) * q}" cy="${cy + Math.sin(a) * q}" r="${.5 + r() * r() * 1.7}" fill="#f7f1e7" opacity="${.25 + r() * .5}"/>`; }
  const big = new Set(['18.62', '5.28', '20.69', '2.53']);
  return `<svg viewBox="0 0 ${w} ${h}"><g fill="none" stroke="#f7f1e7" stroke-opacity=".22">${[.25, .5, .75].map(q => `<circle cx="${cx}" cy="${cy}" r="${R * q}"/>`).join('')}
  ${[...Array(12)].map((_, i) => { const a = i / 12 * 6.283 - .6; return `<path d="M${cx + Math.cos(a) * R * .06} ${cy + Math.sin(a) * R * .06}L${cx + Math.cos(a) * R} ${cy + Math.sin(a) * R}"/>`; }).join('')}</g>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#f7f1e7" stroke-opacity=".8" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="${R + 12}" fill="none" stroke="#f7f1e7" stroke-opacity=".5"/>
  ${[...Array(72)].map((_, i) => { const a = i / 72 * 6.283 - .6, q = i % 6 ? 6 : 12; return `<path d="M${cx + Math.cos(a) * R} ${cy + Math.sin(a) * R}L${cx + Math.cos(a) * (R + q)} ${cy + Math.sin(a) * (R + q)}" stroke="#f7f1e7" stroke-opacity=".6"/>`; }).join('')}
  ${dots}${Object.values(S).map(c => `<polyline points="${c.map(P).map(p => p.map(v => v.toFixed(1))).join(' ')}" fill="none" stroke="#f2ac93" stroke-width="1.5"/>`).join('')}
  ${Object.values(S).flat().map(c => { const [x, y] = P(c), b = big.has(String(c[0])); return `<circle cx="${x}" cy="${y}" r="${b ? 6.5 : 3.6}" fill="${b ? '#e65b37' : '#fffbf4'}"/>`; }).join('')}</svg>`;
}

export function score(w, rows, seed) {
  const r = rng(seed), g = 9.5; let s = '';
  for (let R = 0; R < rows; R++) {
    const y = R * 118 + 26; let x = 78, prev = 4;
    s += [0, 1, 2, 3, 4].map(i => `<path d="M0 ${y + i * g}H${w}" stroke="#1c1f19" stroke-width="1"/>`).join('');
    s += `<text x="6" y="${y + g * 3.95}" font-family="FreeSerif" font-size="54">𝄞</text><path d="M0 ${y}V${y + 4 * g}M${w} ${y}V${y + 4 * g}" stroke="#1c1f19" stroke-width="1.6"/>`;
    for (let b = 0; b < 4; b++) {
      const bw = (w - 78) / 4, groups = r() > .45 ? [4, 2] : r() > .5 ? [2, 4] : [2, 2, 1];
      const total = groups.reduce((a, c) => a + c, 0), step = (bw - 20) / total; let k = 0;
      for (const n of groups) {
        const pts = [];
        for (let i = 0; i < n; i++) { prev = Math.max(0, Math.min(8, prev + Math.round((r() - .5) * 4))); pts.push([x + k++ * step + 6, y + prev * g / 2]); }
        const up = pts.reduce((a, p) => a + p[1], 0) / n > y + 2 * g, dx = up ? 5.4 : -5.4;
        const tip = up ? Math.min(...pts.map(p => p[1])) - 30 : Math.max(...pts.map(p => p[1])) + 30, sl = (pts[n - 1][1] - pts[0][1]) * .25;
        pts.forEach(([a, c], i) => { const ty = tip + (n > 1 ? sl * (i / (n - 1) - .5) : 0); s += `<ellipse cx="${a}" cy="${c}" rx="6" ry="4.3" transform="rotate(-22 ${a} ${c})"/><path d="M${a + dx} ${c}V${ty}" stroke="#1c1f19" stroke-width="1.5"/>`; });
        if (n > 1) s += `<path d="M${pts[0][0] + dx} ${tip - sl / 2}L${pts[n - 1][0] + dx} ${tip + sl / 2}" stroke="#1c1f19" stroke-width="5"/>`;
      }
      x += bw; if (b < 3) s += `<path d="M${x - 7} ${y}V${y + 4 * g}" stroke="#1c1f19" stroke-width="1.2"/>`;
    }
  }
  return `<svg viewBox="-2 -14 ${w + 4} ${rows * 118 + 10}" fill="#1c1f19">${s}</svg>`;
}
