<!-- @dsCard group="Data" height=1500 subtitle="Admin grid: toolbar (search, filter, columns, density, one primary), sticky first column, sort, selection, inline edit with error, column priorities" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:شبكة بيانات|Data grid}}</p>
<div class="ak-grid-toolbar" data-ak-density="compact">
  <div class="ak-control ak-search">{{icon:search}}<input type="search" aria-label="{{t:البحث في الفواتير|Search invoices}}" placeholder="{{t:رقم الفاتورة أو مقدّم الطلب|Invoice number or requester}}"></div>
  <button class="ak-btn" data-variant="secondary">{{icon:filter}}<span>{{t:تصفية|Filter}}</span></button>
  <button class="ak-btn" data-variant="secondary" aria-haspopup="dialog">{{icon:grid}}<span>{{t:الأعمدة|Columns}}</span></button>
  <fieldset class="ak-segmented caption"><legend class="ak-sr-only">{{t:كثافة الصفوف|Row density}}</legend><label><input type="radio" name="{{id:d}}" checked>{{t:مضغوط|Compact}}</label><label><input type="radio" name="{{id:d}}">{{t:عادي|Default}}</label></fieldset>
  <button class="ak-btn" data-variant="primary">{{icon:plus}}<span>{{t:فاتورة جديدة|New invoice}}</span></button>
</div>
<p class="ak-scrollhint caption">{{t:مرّر أفقيًا لرؤية بقية الأعمدة.|Scroll sideways to see the other columns.}}</p>
<div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:جدول الفواتير|Invoices table}}" data-ak-density="compact" data-ak-component="DataGrid" data-ak-variant="editing">
<table class="ak-table ak-grid body-sm">
  <caption class="heading-sm">{{t:الفواتير (248)|Invoices (248)}}</caption>
  <thead><tr>
    <th scope="col"><span class="ak-grid__name"><label class="ak-check"><input type="checkbox" class="pv-indeterminate" aria-label="{{t:تحديد كل فواتير الصفحة|Select all invoices on this page}}"></label>{{t:الفاتورة|Invoice}}</span></th>
    <th scope="col">{{t:مقدّم الطلب|Requester}}</th>
    <th scope="col" data-priority="3">{{t:النوع|Type}}</th>
    <th scope="col" aria-sort="descending" data-priority="2"><button class="ak-table__sort">{{t:الاستحقاق|Due}}{{icon:arrow-down}}</button></th>
    <th scope="col">{{t:الحالة|Status}}</th>
    <th scope="col" data-numeric>{{t:المبلغ (¤)|Amount (¤)}}</th>
  </tr></thead>
  <tbody>
    <tr data-selected><td><span class="ak-grid__name"><label class="ak-check"><input type="checkbox" checked aria-label="{{t:تحديد INV-2026-000481|Select INV-2026-000481}}"></label><a href="#" class="ak-id">INV-2026-000481</a></span></td><td>{{t:ليلى حسن|Layla Hassan}}</td><td data-priority="3">{{t:مراجعة|Review}}</td><td data-priority="2">{{t:20 مارس 2027|20 Mar 2027}}</td><td><span class="ak-status caption" data-tone="warning">{{t:مستحقة|Due}}</span></td><td data-numeric>3,200.00</td></tr>
    <tr><td><span class="ak-grid__name"><label class="ak-check"><input type="checkbox" aria-label="{{t:تحديد INV-2026-000477|Select INV-2026-000477}}"></label><a href="#" class="ak-id">INV-2026-000477</a></span></td><td>{{t:شركة المثال المحدودة|Example Organization Ltd.}}</td><td data-priority="3">{{t:تحديث|Update}}</td><td data-priority="2">{{t:15 مارس 2027|15 Mar 2027}}</td><td><span class="ak-status caption" data-tone="success">{{t:مدفوعة|Paid}}</span></td><td data-numeric data-editing data-invalid><div class="ak-control" data-invalid data-ak-state="focus"><input aria-label="{{t:المبلغ لـ INV-2026-000477|Amount for INV-2026-000477}}" inputmode="decimal" value="-500" aria-invalid="true" aria-describedby="{{id:e}}" dir="ltr"></div><span class="ak-grid__cell-error caption" id="{{id:e}}">{{icon:alert-octagon}}{{t:المبلغ لا يقل عن 0|Amount can't be below 0}}</span></td></tr>
    <tr><td><span class="ak-grid__name"><label class="ak-check"><input type="checkbox" aria-label="{{t:تحديد INV-2026-000470|Select INV-2026-000470}}"></label><a href="#" class="ak-id">INV-2026-000470</a></span></td><td>{{t:ألكسندرا مونتغمري-ويتفيلد|Alexandra Montgomery-Whitfield}}</td><td data-priority="3">{{t:تصدير البيانات|Data export}}</td><td data-priority="2">{{t:2 مارس 2027|2 Mar 2027}}</td><td><span class="ak-status caption" data-tone="danger">{{t:متأخرة|Overdue}}</span></td><td data-numeric>12,450.00</td></tr>
  </tbody>
</table>
</div>
<nav class="ak-pagination caption" aria-label="{{t:صفحات الفواتير|Invoice pages}}"><span>{{t:عرض 1–20 من 248|Showing 1–20 of 248}}</span><ol><li><a class="ak-page" role="link" aria-disabled="true" aria-label="{{t:الصفحة السابقة|Previous page}}">{{icon:chevron-left}}</a></li><li><a class="ak-page" href="#" aria-current="page">1</a></li><li><a class="ak-page" href="#">2</a></li><li><a class="ak-page" href="#" aria-label="{{t:الصفحة التالية|Next page}}">{{icon:chevron-right}}</a></li></ol></nav>
<div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:تعذّر تحميل الفواتير|Invoices could not load}}" data-ak-component="DataGrid" data-ak-variant="load-error">
<table class="ak-table body-sm"><caption class="heading-sm">{{t:تعذّر تحميل الفواتير|Invoices could not load}}</caption>
  <thead><tr><th scope="col">{{t:الفاتورة|Invoice}}</th><th scope="col" data-numeric>{{t:المبلغ (¤)|Amount (¤)}}</th></tr></thead>
  <tbody><tr class="ak-table__empty"><td colspan="2"><div class="ak-empty">{{icon:alert-octagon}}<p class="body-md">{{t:لم تصل الفواتير. بقيت عوامل التصفية كما هي.|The invoices did not arrive. Your filters are kept.}}</p><button class="ak-btn" data-size="sm" data-variant="secondary">{{t:إعادة المحاولة|Try again}}</button></div></td></tr></tbody></table></div>
<div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:فواتير أبريل|April invoices}}" data-ak-component="DataGrid" data-ak-variant="empty">
<table class="ak-table body-sm"><caption class="heading-sm">{{t:فواتير أبريل|April invoices}}</caption>
  <thead><tr><th scope="col">{{t:الفاتورة|Invoice}}</th><th scope="col" data-numeric>{{t:المبلغ (¤)|Amount (¤)}}</th></tr></thead>
  <tbody><tr class="ak-table__empty"><td colspan="2"><div class="ak-empty">{{icon:plus}}<p class="body-md">{{t:لا توجد فواتير في أبريل بعد.|No invoices in April yet.}}</p><button class="ak-btn" data-size="sm" data-variant="secondary">{{t:فاتورة جديدة|New invoice}}</button></div></td></tr></tbody></table></div>
<!--/PANEL-->
<script>document.querySelectorAll('.pv-indeterminate').forEach(function (el) { el.indeterminate = true; });</script>
