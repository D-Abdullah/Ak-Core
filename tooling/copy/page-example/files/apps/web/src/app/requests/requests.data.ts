/**
 * The data of the requests page. While there is no API it holds the sample list and changes it in memory.
 * It does not decide what the page shows: the page filters and selects. The backend step rewrites this file
 * only; the types and the two functions stay.
 */
import { ApiError } from '../api';
import type { Language } from '../texts';

/** Where a request stands. */
export type RequestStatus = 'received' | 'waiting' | 'review' | 'confirmed';

/** A person who sends or holds requests. */
export interface Person {
  id: string;
  name: string;
}

/** One request, as the list of the API will answer it. */
export interface RequestItem {
  id: string;
  /** The number people quote when they ask about it. */
  number: number;
  title: string;
  /** Who sent it. */
  from: string;
  /** Who holds it; null while nobody does. */
  assignee: Person | null;
  status: RequestStatus;
  /** Day by which an answer is due, as YYYY-MM-DD. */
  replyBy: string;
}

/** The answer of the list call. */
export interface RequestList {
  /** The signed-in person, to tell "mine" from the rest and to show who takes a request. */
  me: Person;
  /** What the list covers, shown under the title. */
  scope: string;
  items: RequestItem[];
}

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
 * To see the states without a server, open the page with `?mock=empty`, `error`, `slow` or `take-error`.
 * This switch goes away together with the sample.
 */
function mockState(): string | null {
  return new URLSearchParams(location.search).get('mock');
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const failure = () => new ApiError('UNREACHABLE', '0123456789abcdef0123456789abcdef');

/** The requests of the tenant, with titles and names in the language of the page. */
export async function listRequests(language: Language): Promise<RequestList> {
  const state = mockState();
  if (state === 'slow') await pause(3000);
  if (state === 'error') throw failure();
  const me = { id: ME.id, name: ME.name[language] };
  const items = ROWS.map(([number, ar, en, from, mine, status, replyBy]): RequestItem => {
    const id = String(number);
    const assignee = mine || taken.has(id) ? me : null;
    return { id, number, title: language === 'ar' ? ar : en, from: from[language], assignee, status, replyBy };
  });
  return { me, scope: SCOPE[language], items: state === 'empty' ? [] : items };
}

/** Gives the requests to the signed-in person. */
export async function takeRequests(ids: string[]): Promise<void> {
  await pause(mockState() === 'slow' ? 1500 : 0);
  if (mockState() === 'take-error') throw failure();
  for (const id of ids) taken.add(id);
}
