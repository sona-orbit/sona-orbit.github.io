// Sona Orbit tools: kana sheets, charts, copybook. Everything is drawn in the browser.
(() => {
  const T = JSON.parse(document.getElementById('t').textContent), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const kind = document.body.dataset.kind;
  let K = {}, touched = false;
  const ev = (n, p) => { try { window.gtag && gtag('event', n, p); } catch (_) {} };
  const grid = (x, y, s, g, w = .25) => {
    const c = '#b9b3a6', d = `stroke="${c}" stroke-width="${w * .7}" stroke-dasharray="1.2 1.2"`;
    let o = g === 'none' ? '' : `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="none" stroke="${c}" stroke-width="${w * 1.2}"/>`;
    if (g === 'cross' || g === 'star') o += `<path d="M${x + s / 2} ${y}V${y + s}M${x} ${y + s / 2}H${x + s}" ${d}/>`;
    if (g === 'star') o += `<path d="M${x} ${y}L${x + s} ${y + s}M${x + s} ${y}L${x} ${y + s}" ${d}/>`;
    return o;
  };
  const glyph = (k, x, y, s, color, nums) => {
    const a = K[k]; if (!a) return '';
    const z = s / 109;
    let o = `<g transform="translate(${x} ${y}) scale(${z})" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">` + a.map(d => `<path d="${d}"/>`).join('') + '</g>';
    if (nums) a.forEach((d, i) => { const m = /^[Mm]\s*(-?[\d.]+)[ ,]\s*(-?[\d.]+)/.exec(d); if (m) o += `<text x="${x + m[1] * z - s * .045}" y="${y + m[2] * z - s * .02}" font-size="${s * .115}" fill="#c0392b" text-anchor="middle" font-family="Helvetica,Arial,sans-serif">${i + 1}</text>`; });
    return o;
  };
  const PAPER = { a4: [210, 297], letter: [215.9, 279.4] };
  const foot = (W, H) => `<text x="${W / 2}" y="${H - 6}" font-size="2.6" fill="#8a857b" text-anchor="middle" font-family="Helvetica,Arial,sans-serif">sona-orbit.github.io/tools${kind === 'sheet' ? ' · strokes: KanjiVG, CC BY-SA 3.0' : ''}</text>`;
  const show = (pages, paper) => {
    const [W, H] = PAPER[paper];
    $('#sheets').innerHTML = pages.map(p => `<svg class="sheet" viewBox="0 0 ${W} ${H}" xmlns="${NS}"><rect width="${W}" height="${H}" fill="#fff"/>${p}${foot(W, H)}</svg>`).join('');
    $('#count').textContent = pages.length + ' ' + T.pages;
    let st = $('#pg'); if (!st) { st = document.createElement('style'); st.id = 'pg'; document.head.append(st); }
    st.textContent = `@page{size:${paper === 'a4' ? 'A4' : 'letter'} portrait;margin:0}@media print{.sheet{width:${W}mm;height:${H - .5}mm}}`;
  };
  const val = n => { const e = document.querySelector(`[name=${n}]`); if (!e) return ''; if (e.type === 'radio') return (document.querySelector(`[name=${n}]:checked`) || {}).value; return e.type === 'checkbox' ? e.checked : e.value; };
  const hash = () => { const p = new URLSearchParams(location.hash.slice(1)); p.forEach((v, n) => { const es = $$(`[name=${n}]`); es.forEach(e => { if (e.type === 'radio') e.checked = e.value === v; else if (e.type === 'checkbox') e.checked = v === '1'; else e.value = v; }); }); if (p.get('rows')) $$('[name=row]').forEach(e => { e.checked = p.get('rows').split('.').includes(e.value); }); };

  function drawSheet() {
    const only = new URLSearchParams(location.hash.slice(1)).get('only') === '1' && !touched, kata = val('script') === 'kata', daku = val('daku'), on = new Set($$('[name=row]:checked').map(e => e.value));
    const toK = s => kata ? String.fromCodePoint(s.codePointAt(0) + 0x60) : s;
    let list = T.rows.filter(r => on.has(r.id)).flatMap(r => r.k); if (only) list = []; if (daku) list = list.concat(T.daku.filter(r => on.has(r.of)).flatMap(r => r.k));
    const cols = +val('cols'), trace = Math.min(+val('trace'), cols - 1), g = val('grid'), paper = val('paper'), [W, H] = PAPER[paper], ro = val('romaji');
    const mx = 14, lab = ro ? 9 : 0, s = (W - mx * 2 - lab) / cols, rh = s + 3, per = Math.floor((H - 26) / rh), pages = [];
    for (let i = 0; i < list.length; i += per) pages.push(list.slice(i, i + per).map(([k, r], j) => {
      const y = 12 + j * rh, c = toK(k); let o = ro ? `<text x="${mx}" y="${y + s * .62}" font-size="4" fill="#5c574e" font-family="Helvetica,Arial,sans-serif">${r}</text>` : '';
      for (let n = 0; n < cols; n++) { const x = mx + lab + n * s; o += grid(x, y, s, g); if (n === 0) o += glyph(c, x, y, s, '#1b1b1b', true); else if (n <= trace) o += glyph(c, x, y, s, n <= trace / 2 ? '#c4beb1' : '#ddd8cd', false); }
      return o;
    }).join(''));
    show(pages.length ? pages : [''], paper);
  }
  function drawCopy() {
    const tx = [...val('text').replace(/\r/g, '')], g = val('grid'), cols = +val('cols'), paper = val('paper'), [W, H] = PAPER[paper], mx = 14, tc = val('font') === 'tc';
    const F = tc ? "'LXGW WenKai TC','Klee One',serif" : "'Klee One','LXGW WenKai TC',serif";
    const esc = c => c.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
    const ch = (c, x, y, s, col) => `<text x="${x + s / 2}" y="${y + s * .5}" dominant-baseline="central" font-size="${s * .8}" text-anchor="middle" fill="${col}" style="font-family:${F}">${esc(c)}</text>`;
    if (g === 'geno') {
      const n = 20, gap = 2.4, s = Math.min((W - 24) / n - gap / 1.0 * .55, (H - 40) / n), cw = s + gap, x0 = (W - cw * n) / 2, y0 = (H - s * n) / 2 - 2, cs = tx.filter(c => c !== '\n'), N = n * n, P = [];
      for (let p = 0; p < Math.max(1, Math.ceil(cs.length / N)); p++) { let o = ''; for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) { const x = x0 + (n - 1 - c) * cw, y = y0 + r * s, q = cs[p * N + c * n + r]; o += grid(x, y, s, 'box'); if (q) o += ch(q, x, y, s, '#b5afa2'); } P.push(o); }
      return show(P, paper);
    }
    const s = (W - mx * 2) / cols, gap = val('mode') === 'line' && tx.length ? 3 : 2, rh = s + gap, per = Math.floor((H - 24) / rh), L = [];
    if (!tx.length) for (let i = 0; i < per; i++) L.push([]);
    else if (val('mode') === 'line') tx.filter(c => c.trim()).forEach(c => L.push(Array.from({ length: cols }, (_, i) => i <= cols / 2 ? [c, i ? (i < cols / 4 ? '#b5afa2' : '#d2ccc0') : '#1b1b1b'] : null)));
    else val('text').split('\n').forEach(l => { const a = [...l]; do { L.push(a.splice(0, cols).map(c => [c, '#b5afa2'])); L.push([]); } while (a.length); });
    const P = [];
    for (let i = 0; i < L.length; i += per) P.push(L.slice(i, i + per).map((row, j) => { let o = ''; for (let n = 0; n < cols; n++) { const x = mx + n * s, y = 12 + j * rh; o += grid(x, y, s, g); if (row[n] && row[n][0].trim()) o += ch(row[n][0], x, y, s, row[n][1]); } return o; }).join(''));
    show(P, paper);
  }
  function anim(svg, k) {
    const a = K[k]; if (!a) return; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    svg.innerHTML = a.map(d => `<path class="ghost" d="${d}"/>`).join('') + a.map(d => `<path class="ink" d="${d}"/>`).join(''); let t = 0;
    svg.querySelectorAll('.ink').forEach(p => { const n = p.getTotalLength(); p.style.strokeDasharray = n; if (still) return; const ms = 260 + n * 7; p.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: ms, delay: t, fill: 'both', easing: 'ease-in-out' }); t += ms + 160; });
  }
  function chart() {
    const d = $('#dlg'), big = $('#big'); let cur, au;
    const open = k => { cur = k; $('#dk').textContent = k; $('#dr').textContent = T.ro[k] + ' · ' + K[k].length + ' ' + T.strokes; d.showModal(); anim(big, k); };
    $$('.kana').forEach(b => b.addEventListener('click', e => { e.preventDefault(); open(b.dataset.k); ev('kana_open', { kana: b.dataset.k }); }));
    $('#play').onclick = () => anim(big, cur);
    $('#hear').onclick = () => { au && au.pause(); au = new Audio('/tools/v/' + T.voice[cur]); au.play().catch(() => {}); };
    $('#close').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); });
    $$('.mini').forEach(s => { s.innerHTML = K[s.dataset.k].map((p, i) => `<path class="ink" d="${p}"/>`).join(''); });
  }
  const run = async () => {
    if (kind !== 'copy') K = await (await fetch('/tools/strokes.json')).json();
    if (kind === 'chart') return chart();
    const draw = kind === 'sheet' ? drawSheet : drawCopy;
    hash(); draw();
    $('#opts').addEventListener('input', e => { touched = true; if (e.target.id === 'all') $$('[name=row]').forEach(x => { x.checked = e.target.checked; }); else if (e.target.name === 'row') { const a = $('#all'); a.checked = $$('[name=row]').every(x => x.checked); } draw(); });
    $('#opts').addEventListener('submit', e => e.preventDefault());
    $('#print').onclick = async () => { ev('worksheet_print', { kind }); if (kind === 'copy') { try { const f = val('font') === 'tc' ? 'LXGW WenKai TC' : 'Klee One'; await document.fonts.load(`20px "${f}"`, val('text') || '永'); } catch (_) {} } print(); };
    if (kind === 'copy' && document.fonts) document.fonts.ready.then(draw);
    document.documentElement.dataset.ready = '1';
  };
  $$('a[download]').forEach(a => a.addEventListener('click', () => ev('worksheet_pdf', { file: a.getAttribute('href') })));
  run();
})();
