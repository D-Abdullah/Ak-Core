/**
 * The sample answers of the requests page, changed in memory. Only `requests.data.ts` imports this file, and
 * the backend step deletes it.
 */
import { ApiError } from '../api';
import type { Language } from '../texts';
import type { RequestItem, RequestList, RequestStatus } from './requests.data';

type Both = Record<Language, string>;

const ME = { id: 'u-1', name: { ar: 'عمر نبيل', en: 'Omar Nabil' } };
const LAYLA: Both = { ar: 'ليلى حسن', en: 'Layla Hassan' };
const COMPANY: Both = { ar: 'شركة المثال المحدودة', en: 'Example Organization Ltd.' };
const SCOPE: Both = { ar: 'مشروع أطلس ومشروع الأرز · بيانات للعرض', en: 'Project Atlas and Project Cedar · Sample data' };

type Row = [number: number, ar: string, en: string, from: Both, mine: boolean, status: RequestStatus, replyBy: string];

const ROWS: Row[] = [
  [1042, 'تأكيد مخطط غرفة القراءة', 'Confirm the reading room floor plan', LAYLA, true, 'waiting', '2027-03-03'],
  [1045, 'تحديث سياسة السجلات', 'Update the records policy', LAYLA, false, 'received', '2027-03-05'],
  [1039, 'قائمة فحص الجودة', 'Quality checklist', COMPANY, true, 'review', '2027-03-07'],
  [1038, 'أرقام التقرير السنوي 2026', 'Figures for the annual report 2026', LAYLA, true, 'review', '2027-03-08'],
  [1036, 'لوحات أسماء المكاتب', 'Name plates for the offices', COMPANY, false, 'received', '2027-03-09'],
  [1031, 'أرشفة ملفات 2025', 'Archive the 2025 files', LAYLA, true, 'confirmed', '2027-02-24'],
];

/** What was taken during this visit; the sample forgets it on a reload of the browser tab. */
const taken = new Set<string>();

/**
 * To see the states without a server, open the page with `?mock=empty`, `error`, `slow`, `slow-error` or
 * `take-error`.
 * This switch goes away together with the sample.
 */
function mockState(): string | null {
  return new URLSearchParams(location.search).get('mock');
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const failure = () => new ApiError('UNREACHABLE', '0123456789abcdef0123456789abcdef');

/** The sample list, in the language of the page. */
export async function mockList(language: Language): Promise<RequestList> {
  const state = mockState();
  if (state === 'slow') await pause(3000);
  // Long enough to see what the page does while a read that will fail is on its way.
  if (state === 'slow-error') await pause(300);
  if (state === 'error' || state === 'slow-error') throw failure();
  const me = { id: ME.id, name: ME.name[language] };
  const items = ROWS.map(([number, ar, en, from, mine, status, replyBy]): RequestItem => {
    const id = String(number);
    const assignee = mine || taken.has(id) ? me : null;
    return { id, number, title: language === 'ar' ? ar : en, from: from[language], assignee, status, replyBy };
  });
  return { me, scope: SCOPE[language], items: state === 'empty' ? [] : items };
}

/** Remembers which requests were taken. */
export async function mockTake(ids: string[]): Promise<void> {
  await pause(mockState() === 'slow' ? 1500 : 0);
  if (mockState() === 'take-error') throw failure();
  for (const id of ids) taken.add(id);
}
