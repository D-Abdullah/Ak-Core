<!-- @dsCard group="Data" height=1765 subtitle="Data table: sortable header, selection, numeric columns, status tags, row actions, long text; loading skeleton and empty state with a way out" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:جدول بيانات|Table}}</p>
<div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:الحجوزات|Bookings}}" data-ak-component="Table" data-ak-variant="ready">
<table class="ak-table">
  <caption class="heading-sm">{{t:الحجوزات القادمة (3)|Upcoming bookings (3)}}</caption>
  <thead><tr>
    <th data-select scope="col"><label class="ak-check"><input type="checkbox" class="pv-indeterminate" aria-label="{{t:تحديد كل الحجوزات|Select all bookings}}"></label></th>
    <th scope="col">{{t:رقم الحجز|Booking}}</th>
    <th scope="col">{{t:العميل|Client}}</th>
    <th scope="col" aria-sort="ascending"><button class="ak-table__sort">{{t:التاريخ|Date}}{{icon:arrow-up}}</button></th>
    <th scope="col">{{t:الحالة|Status}}</th>
    <th scope="col" data-numeric><button class="ak-table__sort">{{t:الإجمالي (ج.م.)|Total (EGP)}}{{icon:sort}}</button></th>
    <th scope="col"><span class="ak-sr-only">{{t:إجراءات|Actions}}</span></th>
  </tr></thead>
  <tbody>
    <tr data-selected><td data-select><label class="ak-check"><input type="checkbox" checked aria-label="{{t:تحديد BK-2026-004821|Select BK-2026-004821}}"></label></td><td><span class="ak-id">BK-2026-004821</span></td><td>{{t:عبد الرحمن محمد عبد العزيز الشريف|Alexandra Montgomery-Whitfield}}</td><td>{{t:14 مارس 2027|14 Mar 2027}}</td><td><span class="ak-status caption" data-tone="success">{{t:مؤكَّد|Confirmed}}</span></td><td data-numeric>12,450.00</td><td><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:خيارات BK-2026-004821|Options for BK-2026-004821}}">{{icon:more-horizontal}}</button></td></tr>
    <tr data-ak-state="hover"><td data-select><label class="ak-check"><input type="checkbox" aria-label="{{t:تحديد BK-2026-004812|Select BK-2026-004812}}"></label></td><td><span class="ak-id">BK-2026-004812</span></td><td>{{t:منى السيد|Mona El-Sayed}}</td><td>{{t:14 مارس 2027|14 Mar 2027}}</td><td><span class="ak-status caption" data-tone="warning">{{t:بانتظار الدفع|Awaiting payment}}</span></td><td data-numeric>81,000.00</td><td><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:خيارات BK-2026-004812|Options for BK-2026-004812}}">{{icon:more-horizontal}}</button></td></tr>
    <tr><td data-select><label class="ak-check"><input type="checkbox" aria-label="{{t:تحديد BK-2026-004815|Select BK-2026-004815}}"></label></td><td><span class="ak-id">BK-2026-004815</span></td><td>{{t:شركة النخبة للمؤتمرات|Elite Conferences Ltd.}}</td><td>{{t:19 مارس 2027|19 Mar 2027}}</td><td><span class="ak-status caption" data-tone="info">{{t:قيد المراجعة|In review}}</span></td><td data-numeric>45,600.00</td><td><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:خيارات BK-2026-004815|Options for BK-2026-004815}}">{{icon:more-horizontal}}</button></td></tr>
  </tbody>
</table>
</div>
<div class="pv-stack">
<div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:جارٍ تحميل الحجوزات|Loading bookings}}" aria-busy="true" data-ak-component="Table" data-ak-variant="loading">
<table class="ak-table"><caption class="heading-sm">{{t:جارٍ تحميل الحجوزات|Loading bookings}}</caption>
  <thead><tr><th scope="col">{{t:رقم الحجز|Booking}}</th><th scope="col">{{t:العميل|Client}}</th><th scope="col" data-numeric>{{t:الإجمالي (ج.م.)|Total (EGP)}}</th></tr></thead>
  <tbody><tr><td><span class="ak-skeleton"></span></td><td><span class="ak-skeleton"></span></td><td><span class="ak-skeleton"></span></td></tr><tr><td><span class="ak-skeleton"></span></td><td><span class="ak-skeleton"></span></td><td><span class="ak-skeleton"></span></td></tr></tbody></table>
</div>
<div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:نتائج البحث|Search results}}" data-ak-component="Table" data-ak-variant="no-results">
<table class="ak-table"><caption class="heading-sm">{{t:الحجوزات|Bookings}}</caption>
  <thead><tr><th scope="col">{{t:رقم الحجز|Booking}}</th><th scope="col">{{t:العميل|Client}}</th><th scope="col" data-numeric>{{t:الإجمالي (ج.م.)|Total (EGP)}}</th></tr></thead>
  <tbody><tr class="ak-table__empty"><td colspan="3"><div class="ak-empty">{{icon:search}}<p class="body-md">{{t:لا توجد حجوزات تطابق «مارس 2028»|No bookings match "March 2028"}}</p><button class="ak-btn" data-size="sm" data-variant="secondary">{{t:مسح عوامل التصفية|Clear filters}}</button></div></td></tr></tbody></table>
</div>
</div>
<!--/PANEL-->
<script>document.querySelectorAll('.pv-indeterminate').forEach(function (el) { el.indeterminate = true; });</script>
