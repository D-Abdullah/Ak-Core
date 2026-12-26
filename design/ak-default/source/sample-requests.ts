// The one list of sample requests that the page cards show: a number and the title in both languages. The build reads the page sources against it, so one
// request cannot carry two numbers. It does not check the state, date or price of a request.
export const SAMPLE_REQUESTS: Record<number, [ar: string, en: string]> = {
  1031: ['أرشفة ملفات 2025', 'Archive the 2025 files'],
  1036: ['لوحات أسماء المكاتب', 'Name plates for the offices'],
  1038: ['أرقام التقرير السنوي 2026', 'Figures for the annual report 2026'],
  1039: ['قائمة فحص الجودة', 'Quality checklist'],
  1042: ['تأكيد مخطط غرفة القراءة', 'Confirm the reading room floor plan'],
  1045: ['تحديث سياسة السجلات', 'Update the records policy'],
  1046: ['إضافة مقبسَي كهرباء قرب طاولات القراءة', 'Add two power sockets by the reading tables'],
  1051: ['مراجعة التقرير السنوي', 'Annual report review'],
};
// The "no such request" state of the record page names a number that must not be in the list.
const MISSING = 1099;

/** What a page source says wrongly about the sample requests; an empty list when it agrees with the list above. */
export function sampleProblems(file: string, source: string): string[] {
  const out: string[] = [];
  const text = source.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '');
  for (const [i, lang] of (['ar', 'en'] as const).entries()) {
    const page = text.replace(/\{\{t:([^|}]*)\|([^}]*)\}\}/g, (_, a, e) => (i === 0 ? a : e));
    const numbersIn = (s: string) => [...s.matchAll(/(?:(?:[Rr]equest|الطلب|REQ-) ?(?:<span[^>]*>)?|class="ak-id">)(\d{4})(?![\d-])/g)].map((m) => Number(m[1]));
    const all = numbersIn(page);
    out.push(...all.filter((n) => !SAMPLE_REQUESTS[n] && n !== MISSING).map((n) => `${file}: request ${n} is not in the sample list (${lang})`));
    if (!all.length) continue;
    // In a row or block that names both, the number must be the one of the title. Over the whole page only a title that stands alone counts, so that
    // "the quality checklist was updated" is read as news about a document and not as a request.
    const blocks = page.split(/(?=<(?:li|tr|article|header|section)\b|role="row")/);
    for (const [part, alone] of [[page, true], ...blocks.map((b) => [b, false])] as [string, boolean][]) {
      const numbers = numbersIn(part);
      if (!numbers.length) continue;
      for (const [n, titles] of Object.entries(SAMPLE_REQUESTS)) if (part.includes(alone ? `>${titles[i]}<` : titles[i]) && !numbers.includes(Number(n))) out.push(`${file}: shows "${titles[i]}" without its number ${n}`);
    }
  }
  return [...new Set(out)];
}
