// AK Default — the one measure of text contrast, shared by run.ts and theme-pages.ts. It is in-page code (strings that a page evaluates): the colour sums, and
// judgeTexts(), which takes the answer of axe and measures every shown text that axe did not judge. It does not run axe, read pixels or judge SVG text,
// control borders or ::before and ::after text; a text over a background image is handed back to the caller.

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
// A text is shown when an element holds a letter or a number that has a box on the screen. No contrast is asked of hidden or visually hidden text, or of a
// switched-off control and its label; SVG text is measured by run.ts on its own.
// It answers: texts (the shown elements), judged (those that axe or this measure decided), byAxe and here (their numbers), bad (too low, or not measurable),
// images (text over a background image, which computed colours cannot judge).
export const JUDGE_TEXTS = `${PAINT}
  const judgeTexts = (r) => {
    const shown = (e) => { if (!e.getClientRects().length || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
      for (let x = e; x; x = x.parentElement) if (/inset\\(50%\\)/.test(getComputedStyle(x).clipPath)) return false;
      return true; };
    const texts = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('.ak-sr-only, svg, select, script, style, template, :disabled, [aria-disabled="true"], [inert]') && !e.closest('label')?.control?.disabled
      && shown(e) && [...e.childNodes].some((n) => { if (n.nodeType !== 3 || !/[\\p{L}\\p{N}]/u.test(n.textContent)) return false;
        const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(); return q.width > 0 && q.height > 0; }));
    const of = (list) => list.filter((v) => v.id === 'color-contrast').flatMap((v) => v.nodes).map((x) => { const t = x.target.join(' '); return { t, e: x.element || document.querySelector(t) }; });
    const decided = [...of(r.passes), ...of(r.violations)], judged = new Set(decided.map((x) => x.e));
    const line = (e) => e.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40);
    const tag = (x) => x.tagName.toLowerCase() + (typeof x.className === 'string' && x.className ? '.' + x.className.trim().split(/\\s+/).join('.') : '');
    const left = new Map(of(r.incomplete).map((x, i) => [x.e || i, x.e ? x.t + ' "' + line(x.e) + '"' : x.t + ': not found']));
    for (const e of texts) if (!judged.has(e) && !left.has(e)) left.set(e, (e.parentElement ? tag(e.parentElement) + ' > ' : '') + tag(e) + ' "' + line(e) + '"');
    let here = 0; const bad = [], images = [];
    for (const [e, who] of left) { if (!(e instanceof Element)) { bad.push(who); continue; }
      let image = false; const s = getComputedStyle(e), c = e.closest('svg') ? rgb(s.fill) : rgb(s.webkitTextFillColor);
      if (!c) { bad.push(who + ': no text colour'); continue; }
      const q = ratio(paint(e, c), paint(e, null, () => { image = true; })), min = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
      if (image) { let o = 1; for (let a = e; a; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity); images.push({ e, who, fg: c.a * o < 0.999 ? null : [c.r, c.g, c.b], min }); continue; }
      here++; judged.add(e); if (q < min) bad.push(who + ' ' + show(q) + ':1'); }
    return { texts, judged, byAxe: decided.length, here, bad, images };
  };`;
