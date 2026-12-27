// AK Default — charts: reads the look of a chart from the tokens of the place where it stands, so mode, brand and language apply.
// It holds no colour of its own, and it draws nothing.

/** The theme as token references, for a server that renders an SVG: the drawing then follows the mode of the page that shows it. */
export const TOKEN_THEME = {
  series: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `var(--color-dataviz-cat-${i})`),
  label: 'var(--color-dataviz-label)', axis: 'var(--color-dataviz-axis)', grid: 'var(--color-dataviz-grid)',
  text: 'var(--color-text-primary)', surface: 'var(--color-bg-surface)', raised: 'var(--color-bg-surface-raised)', border: 'var(--color-border-default)',
  // The library needs sizes as numbers. A server has no page to read them from; the browser adapter replaces them with the tokens.
  fontFamily: 'sans-serif', fontSize: 12, lineWidth: 2, lineEmphasis: 3, pointSize: 8, barRadius: 4, gridWidth: 1, areaOpacity: 0.16, duration: 0,
};

/**
 * The theme of one element, as resolved values. Custom properties are read through a probe, because their raw text
 * can be a function such as light-dark() that only a real property resolves.
 */
export function readTheme(el) {
  const doc = el.ownerDocument, view = doc.defaultView, probe = doc.createElement('span');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  el.append(probe);
  const read = (property, value) => { probe.style[property] = value; return view.getComputedStyle(probe)[property]; };
  const color = (name) => read('color', `var(--color-${name})`);
  const px = (value) => parseFloat(read('width', value)) || 0;
  const arabic = el.closest('[lang]')?.getAttribute('lang')?.startsWith('ar');
  const theme = {
    series: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => color(`dataviz-cat-${i}`)),
    label: color('dataviz-label'), axis: color('dataviz-axis'), grid: color('dataviz-grid'),
    text: color('text-primary'), surface: color('bg-surface'), raised: color('bg-surface-raised'), border: color('border-default'),
    fontFamily: read('fontFamily', 'var(--font-text)'),
    fontSize: parseFloat(read('fontSize', arabic ? 'var(--font-size-caption-ar)' : 'var(--font-size-caption)')) || 12,
    lineWidth: px('var(--chart-line-width-default)'), lineEmphasis: px('var(--chart-line-width-emphasis)'), pointSize: px('var(--chart-point-size)'),
    barRadius: px('var(--chart-bar-radius)'), gridWidth: px('var(--chart-grid-width)'),
    areaOpacity: Number(view.getComputedStyle(el).getPropertyValue('--chart-area-opacity')) || 0.16,
    duration: 0,
  };
  // Read last: once the probe has a transition duration, a value read after it would still be on its way from the old one.
  const seconds = read('transitionDuration', 'var(--motion-duration-enter)');
  theme.duration = (parseFloat(seconds) || 0) * (seconds.endsWith('ms') ? 1 : 1000);
  probe.remove();
  return theme;
}

/** System colours for forced-colors mode, where token colours would vanish into the system background. */
export const forcedTheme = (theme) => ({
  ...theme, series: theme.series.map(() => 'CanvasText'), label: 'CanvasText', text: 'CanvasText', axis: 'CanvasText',
  grid: 'GrayText', surface: 'Canvas', raised: 'Canvas', border: 'CanvasText',
});
