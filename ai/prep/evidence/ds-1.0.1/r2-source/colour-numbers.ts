// Numbers for R2-P1-08 and R2-P1-09: the lowest contrast of the component aliases, and the sequential chart ramp as each simulated viewer sees it.
// Usage: node colour-numbers.ts   (inside the repository)
const S = '../../../../../design/ak-default/source/', M: any = await import(S + 'model.ts'), C: any = await import(S + 'checks.ts'), K: any = await import(S + 'color.ts');
const brands: [string, any][] = [['default', M.PRIMS], ['demo-aubergine', { ...M.PRIMS, ...M.buildRamps(M.DEMO_BRAND) }]];
for (const [name, prims] of brands) {
  console.log(`## ${name}`); const problems = [...C.componentContrast(prims, '', M.COMP), ...C.runViz(prims).fails]; console.log(`problems of component aliases and chart colours: ${problems.length}`); for (const p of problems) console.log(`  ${p}`);
  for (const m of ['light', 'dark', 'hc', 'hc-dark']) {
    const ramp = Array.from({ length: 7 }, (_, i) => C.resolve(`color-dataviz-seq-${i + 1}`, m, 0, prims)); console.log(`${m} ramp ${ramp.join(' ')}`);
    for (const sim of K.SIMS) { const l = ramp.map((h: string) => K.simLum(h, sim)), d = ramp.slice(1).map((h: string, i: number) => K.deltaE(ramp[i], h, sim)); console.log(`  ${(sim ?? 'normal').padEnd(7)} luminance ${l.map((x: number) => x.toFixed(3)).join(' ')}  smallest step ΔE ${Math.min(...d).toFixed(1)} (floor ${C.SEQ_MIN})`); }
    const low = C.COMP_PAIRS.filter(([, , k]: string[]) => k === 'text').map(([f, b]: string[]) => { const bg = C.composite(C.resolve(b, m, 0, prims), C.resolve('color-bg-canvas', m, 0, prims)); return [K.wcag(C.composite(C.resolve(f, m, 0, prims), bg), bg), f, b]; }).sort((a: any, b: any) => a[0] - b[0])[0];
    console.log(`  lowest text pair of the component aliases: ${low[1]} on ${low[2]} ${low[0].toFixed(2)}:1`);
  }
}
