// AK Default — the one measure of text contrast, shared by run.ts and theme-pages.ts. In-page code (strings that a page evaluates): the colour sums, and
// judgeTexts(), which takes the answer of axe and measures the shown texts. measureOnPixels() then measures on screenshots what no sum can know.
// It does not run axe or judge SVG text, control borders or ::before and ::after text; run.ts does the first three.
// Limits: a text is measured where the page stands when it opens, or in the middle of the window. A pinned bar over the last line of a page, which no scrolling clears, is not seen, nor is the ground
// that a pinned text meets further down. Under an opaque layer, or a veil that lets less than about 3% through, only the uncovered part of a text is judged; a text that is covered as a whole is reported.
// A highlight drawn as a thick underline is hidden while measuring, so its colour is not judged.

// Colour helpers, also used by the other in-page checks of run.ts: paint() composites a colour (or nothing) at element n over every background from
// n to the root in paint order, and applies each element's opacity once, to everything painted inside that element (group opacity). Opaque white is the canvas.
// onImage runs when a background image is visible behind the result. Ratios are never rounded before a comparison; show() rounds down for messages.
export const PAINT = `const rgb = (c) => { const m = c.match(/^rgba?\\(([^)]+)\\)$/); if (!m) { if (!c || /^(none|url\\(|context-)/.test(c)) return null; // no plain colour
      const x = new OffscreenCanvas(1, 1).getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; } const v = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v[3] ?? 1 }; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const over = (t, c) => { const k = c.a * (1 - t.a); return { r: t.r + c.r * k, g: t.g + c.g * k, b: t.b + c.b * k, a: t.a + k }; }; // t premultiplied, c not
  const fade = (c, a) => ({ ...c, a: c.a * a });
  const paint = (n, top, onImage) => { const none = { r: 0, g: 0, b: 0, a: 0 }; let p = over(none, top || none);
    for (let x = n; x; x = x.parentElement) { const s = getComputedStyle(x); if (onImage && p.a < 0.999 && s.backgroundImage && s.backgroundImage !== 'none') onImage();
      const c = rgb(s.backgroundColor); if (c) p = over(p, c); const o = parseFloat(s.opacity); p = { r: p.r * o, g: p.g * o, b: p.b * o, a: p.a * o }; }
    return over(p, { r: 255, g: 255, b: 255, a: 1 }); };
  const show = (r) => (Math.floor(r * 1000) / 1000).toFixed(3);`;

// axe does not judge every text. It reports some as undecided (one character, overlapped, a picture behind), and it drops others without saying so: to find
// icon fonts it compares the width of a first letter with the drawn word, joined Arabic letters look like one glyph, and after three such texts it skips every
// later text of that font family, English too. So judgeTexts(result of axe.run) measures the undecided nodes and every shown text that axe did not report at all.
//
// The sum of the colours takes what is behind a text from its ancestors. That is wrong where something else is painted there: a sibling, a drawing, a ::before
// layer, a border, a shadow, a picture, or whatever lies beside the box when the text stands outside of it. Such a text goes to the pixels, also when axe passed it,
// because axe looks for siblings but not for pseudo-elements or drawings. One text too many there costs time; one too few hides a fault, so every doubt goes to the pixels.
//
// A text is shown when an element holds a letter or a number that has a box on the screen. No contrast is asked of a visually hidden text, or of a switched-off
// control and its label; other text in a switched-off fieldset or an inert part is still there to be read.
// It answers: texts (the shown elements), judged (those that axe or the sum decided), byAxe and here (their numbers), bad (too low), unjudged (no colour to
// measure), skipped (how many texts were left out, by reason), pixels (how many wait in the page for measureOnPixels).
export const JUDGE_TEXTS = `${PAINT}
  const judgeTexts = (r) => {
    const styles = new Map(), css = (e) => { let s = styles.get(e); if (!s) styles.set(e, s = getComputedStyle(e)); return s; };
    const boxed = (e) => { while (e.parentElement && css(e).display === 'contents') e = e.parentElement; return e; }; // the element itself has no box, its text has
    const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3 && /[\\p{L}\\p{N}]/u.test(n.textContent));
    const rects = (e) => own(e).flatMap((n) => { const g = document.createRange(); g.selectNodeContents(n); return [...g.getClientRects()]; }).filter((q) => q.width > 0 && q.height > 0);
    const shown = (e) => css(e).visibility === 'visible' && boxed(e).checkVisibility({ opacityProperty: true }) && rects(e).length > 0;
    const clipped = (e) => { for (let x = e; x; x = x.parentElement) if (/inset\\(50%\\)/.test(css(x).clipPath)) return true; return false; };
    // aria-disabled on a group says something about its controls, not about the text between them
    const OFF = ':is(button, input, select, textarea, option, optgroup):disabled, :is(a, button, input, select, textarea, summary, [role]:not([role="group"], [role="radiogroup"], [role="toolbar"], [role="region"], [role="form"]))[aria-disabled="true"]';
    const skipped = {}, texts = [];
    for (const e of document.body.querySelectorAll('*')) { if (e.closest('script, style, template, noscript') || !own(e).length) continue;
      const why = e.closest('svg') ? 'SVG text, measured on its own' : e.closest('select') ? 'an option of a select' : !shown(e) ? 'not shown' : clipped(e) ? 'visually hidden'
        : e.closest(OFF) || e.closest('label')?.control?.matches(OFF) ? 'a switched-off control or its label' : '';
      if (why) skipped[why] = (skipped[why] ?? 0) + 1; else texts.push(e); }
    const of = (list) => list.filter((v) => v.id === 'color-contrast').flatMap((v) => v.nodes).map((x) => { const t = x.target.join(' '); return { t, e: x.element || document.querySelector(t) }; });
    const passed = of(r.passes), failed = new Set(of(r.violations).map((x) => x.e)), judged = new Set([...passed.map((x) => x.e), ...failed]), byAxe = passed.length + failed.size;
    const line = (e) => e.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40);
    const tag = (x) => x.tagName.toLowerCase() + (typeof x.className === 'string' && x.className ? '.' + x.className.trim().split(/\\s+/).join('.') : '');
    const name = (e) => (e.parentElement ? tag(e.parentElement) + ' > ' : '') + tag(e) + ' "' + line(e) + '"';

    // Everything that paints, with its place. A border or a shadow is a strip along the edge; the place of a pseudo-element comes from its computed insets, and when these do not say it, from its element
    const seen = (c) => { const k = c && rgb(c); return !k || k.a > 0; }, box = (q) => ({ left: q.left, top: q.top, right: q.right, bottom: q.bottom });
    const meet = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
    const strips = (s, q) => { const out = [], w = (side) => (seen(s['border' + side + 'Color']) ? parseFloat(s['border' + side + 'Width']) : 0), edge = (t, r, b, l) => {
        if (t > 0) out.push({ ...q, bottom: q.top + t }); if (b > 0) out.push({ ...q, top: q.bottom - b }); if (l > 0) out.push({ ...q, right: q.left + l }); if (r > 0) out.push({ ...q, left: q.right - r }); };
      edge(w('Top'), w('Right'), w('Bottom'), w('Left'));
      if (s.boxShadow !== 'none') for (const one of s.boxShadow.split(/,(?![^(]*\\))/)) { const [x, y, blur, spread] = (one.replace(/[a-z-]+\\([^)]*\\)/g, '').match(/-?[\\d.]+px/g) ?? []).map(parseFloat), colour = one.match(/[a-z-]+\\([^)]*\\)/)?.[0];
        if (x === undefined || !seen(colour)) continue; const reach = blur + spread; if (/inset/.test(one)) edge(reach + y, reach - x, reach - y, reach + x);
        else out.push({ left: q.left + x - reach, right: q.right + x + reach, top: q.top + y - reach, bottom: q.bottom + y + reach, around: true }); }
      const o = s.outlineStyle !== 'none' && seen(s.outlineColor) ? parseFloat(s.outlineWidth) : 0, grown = (d) => ({ left: q.left - d, top: q.top - d, right: q.right + d, bottom: q.bottom + d });
      if (o > 0) out.push({ ...grown(parseFloat(s.outlineOffset) + o), hole: grown(parseFloat(s.outlineOffset)) });
      return out.map((t) => ({ q: t, hole: t.hole ?? (t.around ? q : null) })); };
    const filled = (s) => seen(s.backgroundColor) || s.backgroundImage !== 'none';
    const painters = [];
    for (const e of document.querySelectorAll('html, body, body *')) { if (e.closest('script, style, template, noscript, defs, clipPath, mask, symbol')) continue;
      const s = css(e), inSvg = e.ownerSVGElement, seenBox = s.display !== 'none' && s.visibility === 'visible' && e.checkVisibility({ opacityProperty: true });
      if (seenBox && inSvg) { if (e.matches('rect, circle, ellipse, path, line, polyline, polygon, image, use') && (seen(s.fill === 'none' ? 'rgba(0,0,0,0)' : s.fill) || s.stroke !== 'none')) { const q = box(e.getBoundingClientRect()), w = s.stroke === 'none' ? 0 : parseFloat(s.strokeWidth) / 2; painters.push({ e, q: { left: q.left - w, right: q.right + w, top: q.top - w, bottom: q.bottom + w } }); } continue; }
      if (seenBox && s.display !== 'contents') for (const one of e.getClientRects()) { const q = box(one); if (!q.right || q.right === q.left || q.bottom === q.top) continue;
        if (filled(s) || e.matches('img, video, canvas, iframe, object, embed, input, select, textarea, progress, meter')) painters.push({ e, q, ground: true });
        for (const t of strips(s, q)) painters.push({ e, ...t }); }
      for (const which of ['::before', '::after']) { const p = getComputedStyle(e, which); if (p.content === 'none' || p.content === 'normal' || p.display === 'none' || p.visibility !== 'visible' || p.opacity === '0') continue;
        if (!filled(p) && !strips(p, { left: 0, top: 0, right: 0, bottom: 0 }).length && !/url\\(/.test(p.content)) continue;
        const host = boxed(e), hq = box(host.getBoundingClientRect()); let q = null;
        if (/absolute|fixed/.test(p.position) && p.transform === 'none' && p.translate === 'none' && p.rotate === 'none' && p.scale === 'none') { let c = host;
          if (p.position === 'absolute') { while (c.parentElement && css(c).position === 'static' && css(c).transform === 'none' && css(c).containerType === 'normal' && css(c).contain === 'none') c = c.parentElement; const cs = css(c), cq = c === document.documentElement ? { left: -scrollX, top: -scrollY } : c.getBoundingClientRect(), n = (k) => parseFloat(p[k]) || 0;
            const left = cq.left + parseFloat(cs.borderLeftWidth) + parseFloat(p.left) + n('marginLeft'), top = cq.top + parseFloat(cs.borderTopWidth) + parseFloat(p.top) + n('marginTop'), more = p.boxSizing === 'border-box' ? [0, 0] : [n('paddingLeft') + n('paddingRight') + n('borderLeftWidth') + n('borderRightWidth'), n('paddingTop') + n('paddingBottom') + n('borderTopWidth') + n('borderBottomWidth')];
            q = { left, top, right: left + parseFloat(p.width) + more[0], bottom: top + parseFloat(p.height) + more[1] }; } }
        if (!q || Object.values(q).some((v) => !Number.isFinite(v))) { const w = parseFloat(p.width) || 0, h = parseFloat(p.height) || 0; q = p.position === 'static' ? hq : { left: hq.left - w, right: hq.right + w, top: hq.top - h, bottom: hq.bottom + h }; }
        painters.push({ e, q }); for (const t of strips(p, q)) painters.push({ e, ...t }); } }

    // Why this text must be measured on pixels, or '' when the sum is right. The ancestors up to the first opaque one are its ground; the text has to stand inside each of them, and nothing else may be painted there
    const odd = (x) => css(x).filter !== 'none' || css(x).mixBlendMode !== 'normal';
    // a line of text that reaches into a round corner of its box, where the box paints nothing
    const cut = (s, q, t) => { const w = q.right - q.left, h = q.bottom - q.top; return [['TopLeft', 1, 1], ['TopRight', 0, 1], ['BottomLeft', 1, 0], ['BottomRight', 0, 0]].some(([k, l, u]) => {
      let [x, y] = s['border' + k + 'Radius'].split(' ').map((v, i) => (/%/.test(v) ? parseFloat(v) / 100 * (i ? h : w) : parseFloat(v))); if (!x) return false; if (y === undefined) y = /%/.test(s['border' + k + 'Radius']) ? x / w * h : x;
      const f = Math.min(1, w / 2 / x, h / 2 / y); x *= f; y *= f; const dx = l ? q.left + x - t.left : t.right - q.right + x, dy = u ? q.top + y - t.top : t.bottom - q.bottom + y; return dx > 0 && dy > 0 && (dx / x) ** 2 + (dy / y) ** 2 > 1; }); };
    const whyPixels = (e) => { for (let x = e; x; x = x.parentElement) if (parseInt(css(x).zIndex) < 0) return 'on a layer behind the page'; const ground = new Set(); let lines = rects(e).map(box), out = null, solid = false;
      for (let x = e; x && !solid; x = x.parentElement) { const s = css(x); if (odd(x)) return 'inside a filter or a blend mode';
        if (s.display === 'contents' || x === document.documentElement || (x === document.body && !filled(css(document.documentElement)))) { ground.add(x); continue; } // the background of the page covers the whole canvas
        if (filled(s)) { ground.add(x); const boxes = [...x.getClientRects()]; if (lines.some((t) => !boxes.some((q) => t.left >= q.left - 1 && t.right <= q.right + 1 && t.top >= q.top - 1 && t.bottom <= q.bottom + 1 && !cut(s, q, t)))) return 'outside of its own box';
          if (s.backgroundImage !== 'none') return 'over a background image'; const c = rgb(s.backgroundColor); solid = Boolean(c && c.a > 0.999 && parseFloat(s.opacity) > 0.999); }
        // what a box cuts off is not seen, so it cannot stand outside of a box further up. An absolute text can escape such a box
        const free = /absolute|fixed/.test(s.position); if (free) out = s.position;
        if (out && !free && out === 'absolute' && s.position !== 'static') out = null;
        if (!out && /hidden|clip|auto|scroll/.test(s.overflowX + s.overflowY)) { const q = x.getBoundingClientRect(); lines = lines.map((t) => { const k = { left: Math.max(t.left, q.left), top: Math.max(t.top, q.top), right: Math.min(t.right, q.right), bottom: Math.min(t.bottom, q.bottom) }; return k.left < k.right && k.top < k.bottom ? k : box(q); }); } }
      const real = rects(e).map(box);
      return painters.some((p) => !(p.ground && (ground.has(p.e) || (p.e !== e && p.e.contains(e)))) && real.some((t) => meet(t, p.q) && !(p.hole && t.left >= p.hole.left && t.right <= p.hole.right && t.top >= p.hole.top && t.bottom <= p.hole.bottom))) ? 'where something else is painted' : ''; };

    const left = new Map(of(r.incomplete).map((x, i) => [x.e || i, x.e ? x.t + ' "' + line(x.e) + '"' : x.t + ': not found']));
    for (const e of texts) if (!left.has(e) && !failed.has(e) && (!judged.has(e) || whyPixels(e))) left.set(e, name(e));
    // the initials of an avatar wait under its photo and show when the photo fails; the name of the picture is what counts for a reader
    const photo = (e) => [...(e.closest('[role="img"][aria-label], [role="img"][aria-labelledby]')?.querySelectorAll('img, svg') ?? [])].some((i) => { const q = i.getBoundingClientRect(); return (i.localName === 'svg' || (i.complete && i.naturalWidth > 0)) && rects(e).every((t) => t.left >= q.left - 1 && t.right <= q.right + 1 && t.top >= q.top - 1 && t.bottom <= q.bottom + 1); });
    let here = 0; const bad = [], unjudged = [], pixels = [];
    for (const [e, who] of left) { if (!(e instanceof Element)) { unjudged.push(who); continue; }
      const s = css(e), c = e.closest('svg') ? rgb(s.fill) : rgb(s.webkitTextFillColor);
      if (!c) { unjudged.push(who + ': no text colour'); continue; }
      const min = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
      const why = !e.closest('svg') && rects(e).length ? whyPixels(e) : '';
      if (why) { let o = 1; for (let a = e; a; a = a.parentElement) if (css(a).display !== 'contents') o *= parseFloat(css(a).opacity);
        judged.delete(e); pixels.push({ e, who, fg: [c.r, c.g, c.b], alpha: c.a, group: o, min, why, photo: photo(e) }); continue; }
      const q = ratio(paint(e, c), paint(e)); here++; judged.add(e); if (q < min) bad.push(who + ' ' + show(q) + ':1'); }
    window.__qaPixels = { list: pixels, rects };
    return { texts, judged, byAxe, here, bad, unjudged, skipped, pixels: pixels.length };
  };`;

// Two captures that are equal: a slow machine must not catch a frame before a style change is painted. The answer says when eight were not enough
export const FRAMES = 'new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0))))';
export const steadyShot = async (pg: any, options: Record<string, unknown>): Promise<{ png: Buffer; steady: boolean }> => { let prev: Buffer | null = null;
  for (let k = 0; k < 8; k++) { if (k > 1) await pg.evaluate(FRAMES); const b: Buffer = await pg.screenshot({ ...options, animations: 'disabled' }); if (prev && b.equals(prev)) return { png: b, steady: true }; prev = b; }
  return { png: prev as Buffer, steady: false }; };

type Clip = { x: number; y: number; width: number; height: number };
// The place of some texts, on the whole page or in the window, and those of them that can be in one picture: the lines of two texts in one picture never share a pixel,
// and when their groups are not equally faded, the wide stroke of one does not reach the other
const STROKE = 4; // px, half of it on each side of the outline, and its copies reach one pixel further: more than an antialiased edge
const PLACES = (whole: boolean) => `((ids) => { const { list, rects } = window.__qaPixels, W = ${whole} ? Math.max(innerWidth, document.documentElement.scrollWidth) : innerWidth, H = ${whole} ? Math.max(innerHeight, document.documentElement.scrollHeight) : innerHeight, sets = [];
  for (const id of ids) { const x = ${whole} ? scrollX : 0, y = ${whole} ? scrollY : 0; const at = rects(list[id].e).map((q) => [Math.max(0, Math.floor(q.left + x)), Math.max(0, Math.floor(q.top + y)), Math.min(W, Math.ceil(q.right + x)), Math.min(H, Math.ceil(q.bottom + y))]).filter((q) => q[2] > q[0] && q[3] > q[1]);
    if (!at.length) continue; const clash = (s) => s.some((o) => { const m = list[o.id].group === list[id].group ? 0 : ${STROKE / 2 + 1}; return o.at.some((a) => at.some((b) => a[0] < b[2] + m && b[0] < a[2] + m && a[1] < b[3] + m && b[1] < a[3] + m)); });
    const free = sets.find((s) => !clash(s)); if (free) free.push({ id, at }); else sets.push([{ id, at }]); }
  return sets.map((s) => { const all = s.flatMap((o) => o.at), x = Math.min(...all.map((q) => q[0])), y = Math.min(...all.map((q) => q[1])); return { set: s, clip: { x, y, width: Math.max(...all.map((q) => q[2])) - x, height: Math.max(...all.map((q) => q[3])) - y } }; }); })`;
const COLOUR = `(([ids, colour, stroke]) => { for (const id of ids) { const p = window.__qaPixels.list[id], e = p.e; if (p.was === undefined) p.was = e.getAttribute('style');
  if (colour) { for (const k of ['-webkit-text-fill-color', 'fill']) e.style.setProperty(k, colour, 'important'); e.style.setProperty('-webkit-text-stroke', stroke + 'px ' + colour, 'important'); e.style.setProperty('text-shadow', stroke ? ['1px 0', '-1px 0', '0 1px', '0 -1px', '1px 1px', '-1px 1px', '1px -1px', '-1px -1px'].map((at) => at + ' ' + colour).join(', ') : 'none', 'important'); }
  else { if (p.was === null) e.removeAttribute('style'); else e.setAttribute('style', p.was); delete p.was; } } })`;
// The lowest contrast of each text over the pixels that its glyphs paint, from five pictures: the text in white, in black and not drawn, then in white and in black with a wide
// stroke. The first two say which pixels belong to a glyph: they differ there by a quarter of what they can differ (a repaint alone moves an antialiased edge by a few levels).
// The stroke, with copies of itself one pixel aside, covers such a pixel completely, so nobody has to guess how much of an edge is covered. Some fonts keep a pinhole at a dot or where lines meet, so the
// best covered of the pixel and its neighbours on the same ground speaks for it: what differs between the two wide pictures is the share of the text
// colour that arrives on the screen, for each pixel and channel, and the black one is what a veil or a faded group adds. null: the text paints nothing.
const LOWEST = async ([pictures, clip, set]: [string[], Clip, { id: number; at: number[][] }[]]): Promise<{ id: number; low: number | null }[]> => { const g: any = globalThis;
  const load = async (d: string) => { const i = await g.createImageBitmap(await (await fetch('data:image/png;base64,' + d)).blob()); const x = new g.OffscreenCanvas(i.width, i.height).getContext('2d'); x.drawImage(i, 0, 0); return { w: i.width as number, d: x.getImageData(0, 0, i.width, i.height).data as Uint8ClampedArray }; };
  const t = (v: number) => { v = Math.min(255, Math.max(0, v)) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, L = (c: number[]) => 0.2126 * t(c[0]) + 0.7152 * t(c[1]) + 0.0722 * t(c[2]);
  const [white, black, none, wideWhite, wideBlack] = await Promise.all(pictures.map(load)), zoom = none.w / clip.width;
  return set.map(({ id, at }) => { const { fg, alpha } = g.__qaPixels.list[id]; let worst = 21, painted = 0;
    for (const [l, tp, r, bt] of at) for (let y = Math.round((tp - clip.y) * zoom); y < Math.round((bt - clip.y) * zoom); y++) for (let x = Math.round((l - clip.x) * zoom); x < Math.round((r - clip.x) * zoom); x++) { const k = (y * none.w + x) * 4;
      const of = (p: { d: Uint8ClampedArray }, i = k) => [p.d[i], p.d[i + 1], p.d[i + 2]], W = of(white), K = of(black), N = of(none); let full = of(wideWhite), under = of(wideBlack);
      if (![0, 1, 2].some((c) => full[c] - under[c] >= 8 && W[c] - K[c] >= Math.max(2, (full[c] - under[c]) / 4))) continue; painted++;
      const gap = (i: number) => wideWhite.d[i] + wideWhite.d[i + 1] + wideWhite.d[i + 2] - wideBlack.d[i] - wideBlack.d[i + 1] - wideBlack.d[i + 2]; let best = k;
      for (const dy of [-1, 0, 1]) for (const dx of [-1, 0, 1]) { const i = k + (dy * none.w + dx) * 4; if (x + dx >= 0 && x + dx < none.w && i >= 0 && i < none.d.length && gap(i) > gap(best) && of(none, i).every((v, c) => Math.abs(v - N[c]) <= 8)) best = i; }
      full = of(wideWhite, best); under = of(wideBlack, best);
      const drawn = [0, 1, 2].map((c) => alpha * ((full[c] - under[c]) / 255 * fg[c] + under[c]) + (1 - alpha) * N[c]);
      const p = L(drawn), q = L(N); worst = Math.min(worst, (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05)); }
    return { id, low: painted ? worst : null }; }); };

/**
 * Measures on screenshots the texts that judgeTexts() left in the page: all of them in a few pictures of the whole page, and one by one, scrolled to the middle of
 * the window, those that paint nothing there (they wait in a part that scrolls, or under a bar) or are too low there. bad: too low; unjudged: a text that still paints nothing.
 * covered: initials of which nothing is drawn, because the photo of the same picture lies over them. Styles and scroll positions are put back. "shoot" takes a picture that is steady.
 */
export const measureOnPixels = async (pg: any, shoot: (options: { clip: Clip; fullPage?: boolean }) => Promise<Buffer>): Promise<{ bad: string[]; unjudged: string[]; covered: number }> => {
  const list: { who: string; min: number; why: string; photo: boolean }[] = await pg.evaluate('window.__qaPixels.list.map(({ who, min, why, photo }) => ({ who, min, why, photo }))'), bad: string[] = [], unjudged: string[] = [];
  const low = new Map<number, number>(); let covered = 0;
  // the underline of a link has the colour of its text: where a letter touches it, it would be taken for the ground of that letter
  await pg.evaluate("document.head.append(Object.assign(document.createElement('style'), { id: 'qa-no-underline', textContent: '* { text-decoration-color: transparent !important; }' }))");
  const measure = async (ids: number[], whole: boolean) => { if (!ids.length) return;
    for (const { set, clip } of await pg.evaluate(`${PLACES(whole)}(${JSON.stringify(ids)})`)) { const now = set.map((x: { id: number }) => x.id), pictures: string[] = [];
      for (const [colour, stroke] of [['#fff', 0], ['#000', 0], ['transparent', 0], ['#fff', STROKE], ['#000', STROKE]]) { await pg.evaluate(`${COLOUR}(${JSON.stringify([now, colour, stroke])})`); pictures.push((await shoot(whole ? { clip, fullPage: true } : { clip })).toString('base64')); }
      await pg.evaluate(`${COLOUR}(${JSON.stringify([now, null])})`);
      for (const { id, low: v } of await pg.evaluate(LOWEST, [pictures, clip, set]) as { id: number; low: number | null }[]) if (v !== null) low.set(id, Math.max(v, low.get(id) ?? 0)); } };
  const ids = list.map((x, i) => (/filter/.test(x.why) ? -1 : i)).filter((i) => i >= 0);
  await measure(ids, true);
  // which line stands under a pinned bar or in its shadow is an accident of the window height, so a text that is too low there gets a second look in the middle of the window
  const waiting = ids.filter((i) => (low.get(i) ?? 0) < list[i].min);
  if (waiting.length) { await pg.evaluate("window.__qaScroll = [[document.scrollingElement, scrollX, scrollY], ...[...document.querySelectorAll('body *')].filter((e) => e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight).map((e) => [e, e.scrollLeft, e.scrollTop])]; window.__qaBack = (which) => window.__qaScroll.filter(([e]) => which(e)).forEach(([e, x, y]) => e.scrollTo({ left: x, top: y, behavior: 'instant' }))");
    for (const i of waiting) { // every look starts from the page as it was; and what scrolls behind a pinned text would only give it another ground, so that stays where it was
      await pg.evaluate(`{ const e = window.__qaPixels.list[${i}].e; window.__qaBack(() => true); e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        for (let a = e; a; a = a.parentElement) { const { position } = getComputedStyle(a); if (position === 'fixed' || (position === 'sticky' && ${low.has(i)})) window.__qaBack((x) => !a.contains(x)); } }`);
      // a part of a text must not speak for the whole
      if (!low.has(i) || await pg.evaluate(`window.__qaPixels.rects(window.__qaPixels.list[${i}].e).every((q) => q.left >= 0 && q.top >= 0 && q.right <= innerWidth && q.bottom <= innerHeight)`)) await measure([i], false); }
    await pg.evaluate('window.__qaBack(() => true)'); }
  await pg.evaluate("document.getElementById('qa-no-underline').remove()");
  for (const [i, { who, min, why, photo }] of list.entries()) { const v = low.get(i);
    if (/filter/.test(why)) unjudged.push(`${who}: ${why}, which changes its colours`); else if (v === undefined && photo) covered++; else if (v === undefined) unjudged.push(`${who}: paints nothing that can be measured`);
    else if (v < min) bad.push(`${who} ${(Math.floor(v * 1000) / 1000).toFixed(3)}:1 ${why}`); }
  return { bad, unjudged, covered }; };
