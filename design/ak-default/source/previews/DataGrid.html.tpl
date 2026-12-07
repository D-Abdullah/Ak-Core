<!-- @dsCard group="Data" height=939 subtitle="Admin grid: toolbar (search, filter, columns, density, one primary), sticky first column, sort, selection, inline edit with error, column priorities" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:شبكة بيانات|Data grid}}</p>
<div class="ak-grid-toolbar" data-ak-density="compact">
  <div class="ak-control ak-search">{{icon:search}}<input type="search" aria-label="{{t:البحث في الفواتير|Search invoices}}" placeholder="{{t:رقم الفاتورة أو العميل|Invoice number or client}}"></div>
  <button class="ak-btn" data-variant="secondary">{{icon:filter}}<span>{{t:تصفية|Filter}}</span></button>
  <button class="ak-btn" data-variant="secondary" aria-haspopup="dialog">{{icon:grid}}<span>{{t:الأعمدة|Columns}}</span></button>
  <fieldset class="ak-segmented caption"><legend class="ak-sr-only">{{t:كثافة الصفوف|Row density}}</legend><label><input type="radio" name="{{id:d}}" checked>{{t:مضغوط|Compact}}</label><label><input type="radio" name="{{id:d}}">{{t:عادي|Default}}</label></fieldset>
  <button class="ak-btn" data-variant="primary">{{icon:plus}}<span>{{t:فاتورة جديدة|New invoice}}</span></button>
</div>
<div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:جدول الفواتير|Invoices table}}" data-ak-density="compact" data-ak-component="DataGrid" data-ak-variant="editing">
<table class="ak-table ak-grid body-sm">
  <caption class="heading-sm">{{t:الفواتير (248)|Invoices (248)}}</caption>
  <thead><tr>
    <th scope="col"><span class="ak-grid__name"><label class="ak-check"><input type="checkbox" class="pv-indeterminate" aria-label="{{t:تحديد كل فواتير الصفحة|Select all invoices on this page}}"></label>{{t:الفاتورة|Invoice}}</span></th>
    <th scope="col">{{t:العميل|Client}}</th>
    <th scope="col" data-priority="3">{{t:الفعالية|Event}}</th>
    <th scope="col" aria-sort="descending" data-priority="2"><button class="ak-table__sort">{{t:الاستحقاق|Due}}{{icon:arrow-down}}</button></th>
    <th scope="col">{{t:الحالة|Status}}</th>
    <th scope="col" data-numeric>{{t:المبلغ (ج.م.)|Amount (EGP)}}</th>
  </tr></thead>
  <tbody>
    <tr data-selected><td><span class="ak-grid__name"><label class="ak-check"><input type="checkbox" checked aria-label="{{t:تحديد INV-2026-000481|Select INV-2026-000481}}"></label><a href="#" class="ak-id">INV-2026-000481</a></span></td><td>{{t:منى السيد|Mona El-Sayed}}</td><td data-priority="3">{{t:حفل زفاف|Wedding}}</td><td data-priority="2">{{t:10 مارس 2027|10 Mar 2027}}</td><td><span class="ak-status caption" data-tone="warning">{{t:مستحقة|Due}}</span></td><td data-numeric>3,200.00</td></tr>
    <tr><td><span class="ak-grid__name"><label class="ak-check"><input type="checkbox" aria-label="{{t:تحديد INV-2026-000477|Select INV-2026-000477}}"></label><a href="#" class="ak-id">INV-2026-000477</a></span></td><td>{{t:شركة النخبة للمؤتمرات|Elite Conferences Ltd.}}</td><td data-priority="3">{{t:مؤتمر|Conference}}</td><td data-priority="2">{{t:15 مارس 2027|15 Mar 2027}}</td><td><span class="ak-status caption" data-tone="success">{{t:مدفوعة|Paid}}</span></td><td data-numeric data-editing data-invalid><div class="ak-control" data-invalid data-ak-state="focus"><input aria-label="{{t:المبلغ لـ INV-2026-000477|Amount for INV-2026-000477}}" inputmode="decimal" value="-500" aria-invalid="true" aria-describedby="{{id:e}}" dir="ltr"></div><span class="ak-grid__cell-error caption" id="{{id:e}}">{{icon:alert-octagon}}{{t:المبلغ لا يقل عن 0|Amount can't be below 0}}</span></td></tr>
    <tr><td><span class="ak-grid__name"><label class="ak-check"><input type="checkbox" aria-label="{{t:تحديد INV-2026-000470|Select INV-2026-000470}}"></label><a href="#" class="ak-id">INV-2026-000470</a></span></td><td>{{t:عبد الرحمن محمد عبد العزيز الشريف|Alexandra Montgomery-Whitfield}}</td><td data-priority="3">{{t:عشاء خاص|Private dinner}}</td><td data-priority="2">{{t:2 مارس 2027|2 Mar 2027}}</td><td><span class="ak-status caption" data-tone="danger">{{t:متأخرة|Overdue}}</span></td><td data-numeric>12,450.00</td></tr>
  </tbody>
</table>
</div>
<nav class="ak-pagination caption" aria-label="{{t:صفحات الفواتير|Invoice pages}}"><span>{{t:عرض 1–20 من 248|Showing 1–20 of 248}}</span><ol><li><a class="ak-page" role="link" aria-disabled="true" aria-label="{{t:الصفحة السابقة|Previous page}}">{{icon:chevron-left}}</a></li><li><a class="ak-page" href="#" aria-current="page">1</a></li><li><a class="ak-page" href="#">2</a></li><li><a class="ak-page" href="#" aria-label="{{t:الصفحة التالية|Next page}}">{{icon:chevron-right}}</a></li></ol></nav>
<!--/PANEL-->
<script>document.querySelectorAll('.pv-indeterminate').forEach(function (el) { el.indeterminate = true; });</script>
