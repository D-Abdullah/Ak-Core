<!-- @dsCard group="Data" height=2500 subtitle="Data table: sortable header, selection, numeric columns, status tags, row actions, long text; loading skeleton and empty state with a way out" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:جدول بيانات|Table}}</p>
<p class="ak-scrollhint caption">{{t:مرّر أفقيًا لرؤية بقية الأعمدة.|Scroll sideways to see the other columns.}}</p>
<div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:الطلبات|Requests}}" data-ak-component="Table" data-ak-variant="ready">
<table class="ak-table">
  <caption class="heading-sm">{{t:الطلبات القادمة (3)|Upcoming requests (3)}}</caption>
  <thead><tr>
    <th data-select scope="col"><label class="ak-check"><input type="checkbox" class="pv-indeterminate" aria-label="{{t:تحديد كل الطلبات|Select all requests}}"></label></th>
    <th scope="col">{{t:رقم الطلب|Request}}</th>
    <th scope="col">{{t:مقدّم الطلب|Requester}}</th>
    <th scope="col" aria-sort="ascending"><button class="ak-table__sort">{{t:تاريخ الاستحقاق|Due date}}{{icon:arrow-up}}</button></th>
    <th scope="col">{{t:الحالة|Status}}</th>
    <th scope="col" data-numeric><button class="ak-table__sort">{{t:الإجمالي (¤)|Total (¤)}}{{icon:sort}}</button></th>
    <th scope="col"><span class="ak-sr-only">{{t:إجراءات|Actions}}</span></th>
  </tr></thead>
  <tbody>
    <tr data-selected><td data-select><label class="ak-check"><input type="checkbox" checked aria-label="{{t:تحديد REQ-2026-004821|Select REQ-2026-004821}}"></label></td><td><span class="ak-id">REQ-2026-004821</span></td><td>{{t:ألكسندرا مونتغمري-ويتفيلد|Alexandra Montgomery-Whitfield}}</td><td>{{t:14 مارس 2027|14 Mar 2027}}</td><td><span class="ak-status caption" data-tone="success">{{t:مؤكَّد|Confirmed}}</span></td><td data-numeric>12,450.00</td><td><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:خيارات REQ-2026-004821|Options for REQ-2026-004821}}">{{icon:more-horizontal}}</button></td></tr>
    <tr data-ak-state="hover"><td data-select><label class="ak-check"><input type="checkbox" aria-label="{{t:تحديد REQ-2026-004812|Select REQ-2026-004812}}"></label></td><td><span class="ak-id">REQ-2026-004812</span></td><td>{{t:ليلى حسن|Layla Hassan}}</td><td>{{t:14 مارس 2027|14 Mar 2027}}</td><td><span class="ak-status caption" data-tone="success">{{t:مؤكَّد|Confirmed}}</span></td><td data-numeric>81,000.00</td><td><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:خيارات REQ-2026-004812|Options for REQ-2026-004812}}">{{icon:more-horizontal}}</button></td></tr>
    <tr><td data-select><label class="ak-check"><input type="checkbox" aria-label="{{t:تحديد REQ-2026-004815|Select REQ-2026-004815}}"></label></td><td><span class="ak-id">REQ-2026-004815</span></td><td>{{t:شركة المثال المحدودة|Example Organization Ltd.}}</td><td>{{t:19 مارس 2027|19 Mar 2027}}</td><td><span class="ak-status caption" data-tone="info">{{t:قيد المراجعة|In review}}</span></td><td data-numeric>45,600.00</td><td><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:خيارات REQ-2026-004815|Options for REQ-2026-004815}}">{{icon:more-horizontal}}</button></td></tr>
  </tbody>
</table>
</div>
<p class="label">{{t:على الهاتف أو في عمود ضيق: بطاقة لكل صف|On a phone or in a narrow column: one card per row}}</p>
<div class="pv-narrow">
<div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:الطلبات على شكل بطاقات|Requests as cards}}" data-stack data-ak-component="Table" data-ak-variant="cards">
<table class="ak-table" role="table">
  <caption class="heading-sm">{{t:الطلبات القادمة (3)|Upcoming requests (3)}}</caption>
  <thead role="rowgroup"><tr role="row">
    <th data-select scope="col" role="columnheader"><label class="ak-check"><input type="checkbox" class="pv-indeterminate" aria-label="{{t:تحديد كل الطلبات|Select all requests}}"></label></th>
    <th role="columnheader" scope="col">{{t:رقم الطلب|Request}}</th>
    <th role="columnheader" scope="col">{{t:مقدّم الطلب|Requester}}</th>
    <th role="columnheader" scope="col" aria-sort="ascending"><button class="ak-table__sort">{{t:تاريخ الاستحقاق|Due date}}{{icon:arrow-up}}</button></th>
    <th role="columnheader" scope="col">{{t:الحالة|Status}}</th>
    <th role="columnheader" scope="col" data-numeric><button class="ak-table__sort">{{t:الإجمالي (¤)|Total (¤)}}{{icon:sort}}</button></th>
    <th role="columnheader" scope="col"><span class="ak-sr-only">{{t:إجراءات|Actions}}</span></th>
  </tr></thead>
  <tbody role="rowgroup">
    <tr role="row" data-selected><td role="cell" data-select><label class="ak-check"><input type="checkbox" checked aria-label="{{t:تحديد REQ-2026-004821|Select REQ-2026-004821}}"></label></td><td role="cell" data-label="{{t:رقم الطلب|Request}}"><span class="ak-id">REQ-2026-004821</span></td><td role="cell" data-label="{{t:مقدّم الطلب|Requester}}">{{t:ألكسندرا مونتغمري-ويتفيلد|Alexandra Montgomery-Whitfield}}</td><td role="cell" data-label="{{t:تاريخ الاستحقاق|Due date}}">{{t:14 مارس 2027|14 Mar 2027}}</td><td role="cell" data-label="{{t:الحالة|Status}}"><span class="ak-status caption" data-tone="success">{{t:مؤكَّد|Confirmed}}</span></td><td role="cell" data-label="{{t:الإجمالي (¤)|Total (¤)}}" data-numeric>12,450.00</td><td role="cell"><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:خيارات REQ-2026-004821|Options for REQ-2026-004821}}">{{icon:more-horizontal}}</button></td></tr>
    <tr role="row" data-ak-state="hover"><td role="cell" data-select><label class="ak-check"><input type="checkbox" aria-label="{{t:تحديد REQ-2026-004812|Select REQ-2026-004812}}"></label></td><td role="cell" data-label="{{t:رقم الطلب|Request}}"><span class="ak-id">REQ-2026-004812</span></td><td role="cell" data-label="{{t:مقدّم الطلب|Requester}}">{{t:ليلى حسن|Layla Hassan}}</td><td role="cell" data-label="{{t:تاريخ الاستحقاق|Due date}}">{{t:14 مارس 2027|14 Mar 2027}}</td><td role="cell" data-label="{{t:الحالة|Status}}"><span class="ak-status caption" data-tone="success">{{t:مؤكَّد|Confirmed}}</span></td><td role="cell" data-label="{{t:الإجمالي (¤)|Total (¤)}}" data-numeric>81,000.00</td><td role="cell"><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:خيارات REQ-2026-004812|Options for REQ-2026-004812}}">{{icon:more-horizontal}}</button></td></tr>
    <tr role="row"><td role="cell" data-select><label class="ak-check"><input type="checkbox" aria-label="{{t:تحديد REQ-2026-004815|Select REQ-2026-004815}}"></label></td><td role="cell" data-label="{{t:رقم الطلب|Request}}"><span class="ak-id">REQ-2026-004815</span></td><td role="cell" data-label="{{t:مقدّم الطلب|Requester}}">{{t:شركة المثال المحدودة|Example Organization Ltd.}}</td><td role="cell" data-label="{{t:تاريخ الاستحقاق|Due date}}">{{t:19 مارس 2027|19 Mar 2027}}</td><td role="cell" data-label="{{t:الحالة|Status}}"><span class="ak-status caption" data-tone="info">{{t:قيد المراجعة|In review}}</span></td><td role="cell" data-label="{{t:الإجمالي (¤)|Total (¤)}}" data-numeric>45,600.00</td><td role="cell"><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:خيارات REQ-2026-004815|Options for REQ-2026-004815}}">{{icon:more-horizontal}}</button></td></tr>
  </tbody>
</table>
</div>
</div>
<div class="pv-stack">
<div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:جارٍ تحميل الطلبات|Loading requests}}" aria-busy="true" data-ak-component="Table" data-ak-variant="loading">
<table class="ak-table"><caption class="heading-sm">{{t:جارٍ تحميل الطلبات|Loading requests}}</caption>
  <thead><tr><th scope="col">{{t:رقم الطلب|Request}}</th><th scope="col">{{t:مقدّم الطلب|Requester}}</th><th scope="col" data-numeric>{{t:الإجمالي (¤)|Total (¤)}}</th></tr></thead>
  <tbody><tr><td><span class="ak-skeleton"></span></td><td><span class="ak-skeleton"></span></td><td><span class="ak-skeleton"></span></td></tr><tr><td><span class="ak-skeleton"></span></td><td><span class="ak-skeleton"></span></td><td><span class="ak-skeleton"></span></td></tr></tbody></table>
</div>
<div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:نتائج البحث|Search results}}" data-ak-component="Table" data-ak-variant="no-results">
<table class="ak-table"><caption class="heading-sm">{{t:الطلبات|Requests}}</caption>
  <thead><tr><th scope="col">{{t:رقم الطلب|Request}}</th><th scope="col">{{t:مقدّم الطلب|Requester}}</th><th scope="col" data-numeric>{{t:الإجمالي (¤)|Total (¤)}}</th></tr></thead>
  <tbody><tr class="ak-table__empty"><td colspan="3"><div class="ak-empty">{{icon:search}}<p class="body-md">{{t:لا توجد طلبات تطابق «مارس 2028»|No requests match "March 2028"}}</p><button class="ak-btn" data-size="sm" data-variant="secondary">{{t:مسح عوامل التصفية|Clear filters}}</button></div></td></tr></tbody></table>
</div>
</div>
<!--/PANEL-->
<script>document.querySelectorAll('.pv-indeterminate').forEach(function (el) { el.indeterminate = true; });</script>
