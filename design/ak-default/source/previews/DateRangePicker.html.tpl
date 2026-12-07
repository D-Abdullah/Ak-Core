<!-- @dsCard group="Forms" height=560 subtitle="One component for from/to: presets first, typed fields, one calendar with range; end before start prevented" -->
<!--PANEL-->
<p class="pv-title overline">{{t:نطاق تاريخ|Date range}}</p>
<fieldset class="ak-fieldset ak-datefield" data-ak-component="DateRangePicker" data-ak-variant="open">
  <legend class="label">{{t:فترة التقرير|Report period}}</legend>
  <div class="ak-rangefields">
    <div class="ak-control"><input aria-label="{{t:الفترة من|Period from}}" inputmode="numeric" dir="ltr" value="10/03/2027"></div>
    <span aria-hidden="true">–</span>
    <div class="ak-control" data-ak-state="focus"><input aria-label="{{t:الفترة إلى|Period to}}" inputmode="numeric" dir="ltr" value="14/03/2027" aria-describedby="{{id:h}}"></div>
  </div>
  <p class="ak-field__hint caption" id="{{id:h}}">{{t:يوم/شهر/سنة · 5 أيام|DD/MM/YYYY · 5 days}}</p>
  <div class="ak-calpop ak-rangepop" role="dialog" aria-label="{{t:اختيار الفترة|Choose period}}">
    <ul class="ak-presets body-sm">
      <li><button aria-pressed="false">{{t:آخر 7 أيام|Last 7 days}}</button></li>
      <li><button aria-pressed="false">{{t:هذا الشهر|This month}}</button></li>
      <li><button aria-pressed="false">{{t:الربع الحالي|This quarter}}</button></li>
      <li><button aria-pressed="true">{{t:فترة مخصصة|Custom range}}</button></li>
    </ul>
    <div class="pv-stack">
      <div class="ak-calpop__head"><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:الشهر السابق|Previous month}}">{{icon:chevron-left}}</button><h3 class="heading-sm" id="{{id:m}}">{{month:2027-03}}</h3><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:الشهر التالي|Next month}}">{{icon:chevron-right}}</button></div>
      {{cal:2027-03|sel=10,14|range=10-14|today=4@m}}
    </div>
  </div>
</fieldset>
<!--/PANEL-->
