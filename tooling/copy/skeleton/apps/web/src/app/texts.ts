/**
 * Every text of the page, in Arabic and English. A text that is missing in one language fails the type check.
 */
/** The languages of the page. */
export type Language = 'ar' | 'en';

/** Each language is named in its own words, whichever language the page shows. */
export const LANGUAGE_NAMES: Record<Language, string> = { ar: 'العربية', en: 'English' };

const en = {
  appName: 'Starter app',
  description: 'A starter application that checks the way from a page to the API, the database, the queue and the worker.',
  language: 'Language',
  title: 'Connection check',
  intro: 'Each check goes from this page to the API, the database, the queue and the worker, and comes back here.',
  label: 'Name of the check',
  run: 'Run check',
  running: 'Running check…',
  latest: 'Latest checks',
  loading: 'Loading…',
  empty: 'No checks yet. Run the first one.',
  traceId: 'Trace ID',
  pending: 'Waiting',
  done: 'Done',
  failed: 'Failed',
  errorTitle: 'The request did not work',
  crashTitle: 'Something on this page broke',
  crashMessage: 'Reload the page. If it happens again, send the error ID to support.',
  errorId: 'Error ID',
  REQUEST_INVALID: 'Write a name of 1 to 80 characters.',
  SERVICE_UNAVAILABLE: 'The service is not available. Try again in a moment.',
  UNREACHABLE: 'The server cannot be reached. Check your connection and try again.',
  other: 'Something went wrong. Try again.',
};

const ar: typeof en = {
  appName: 'تطبيق البداية',
  description: 'تطبيق بداية يفحص المسار من الصفحة إلى واجهة البرمجة ثم قاعدة البيانات فقائمة المهام فالعامل.',
  language: 'اللغة',
  title: 'فحص الاتصال',
  intro: 'ينتقل كل فحص من هذه الصفحة إلى واجهة البرمجة ثم قاعدة البيانات فقائمة المهام فالعامل، ثم يعود إلى هنا.',
  label: 'اسم الفحص',
  run: 'شغّل الفحص',
  running: 'جارٍ تشغيل الفحص…',
  latest: 'أحدث الفحوص',
  loading: 'جارٍ التحميل…',
  empty: 'لا توجد فحوص بعد. شغّل أول فحص.',
  traceId: 'معرّف التتبّع',
  pending: 'قيد الانتظار',
  done: 'اكتمل',
  failed: 'فشل',
  errorTitle: 'تعذّر تنفيذ الطلب',
  crashTitle: 'تعطّل جزء من هذه الصفحة',
  crashMessage: 'أعد تحميل الصفحة، وإذا تكرر الأمر فأرسل معرّف الخطأ إلى الدعم.',
  errorId: 'معرّف الخطأ',
  REQUEST_INVALID: 'اكتب اسمًا من حرف واحد إلى 80 حرفًا.',
  SERVICE_UNAVAILABLE: 'الخدمة غير متاحة الآن. حاول مرة أخرى بعد قليل.',
  UNREACHABLE: 'تعذّر الوصول إلى الخادم. تحقّق من اتصالك ثم حاول مرة أخرى.',
  other: 'حدث خطأ. حاول مرة أخرى.',
};

/** All texts by language; both have the same keys. */
export const TEXTS: Record<Language, typeof en> = { ar, en };

/** The message for an error code of the API; an unknown code gets the general one. */
export function errorMessage(language: Language, code: string): string {
  const texts = TEXTS[language];
  if (code === 'REQUEST_INVALID' || code === 'SERVICE_UNAVAILABLE' || code === 'UNREACHABLE') return texts[code];
  return texts.other;
}
