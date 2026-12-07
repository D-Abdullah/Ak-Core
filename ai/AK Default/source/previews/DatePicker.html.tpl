<!-- @dsCard group="Forms" height=583 subtitle="Typing always works; calendar from locale (ar-EG starts Saturday, en-GB Monday); closed days blocked and explained; optional Hijri line" -->
<!--PANEL-->
<p class="pv-title overline">{{t:منتقي التاريخ|Date picker}}</p>
<div class="ak-datefield" data-ak-component="DatePicker" data-ak-variant="open">
  <label class="ak-field__label label" for="{{id:a}}">{{t:تاريخ الفعالية|Event date}}</label>
  <div class="ak-control" data-ak-state="focus"><input id="{{id:a}}" inputmode="numeric" autocomplete="off" value="14/03/2027" dir="ltr" aria-describedby="{{id:ah}}"><button class="ak-control__action" type="button" aria-haspopup="dialog" aria-expanded="true" aria-controls="{{id:pop}}" aria-label="{{t:اختيار التاريخ من التقويم|Choose date from calendar}}">{{icon:calendar}}</button></div>
  <p class="ak-field__hint caption" id="{{id:ah}}">{{t:يوم/شهر/سنة · الأحد 14 مارس 2027 · {{hijri:2027-03-14}}|DD/MM/YYYY · Sunday 14 March 2027 · {{hijri:2027-03-14}}}}</p>
  <div class="ak-calpop" role="dialog" id="{{id:pop}}" aria-label="{{t:اختيار التاريخ|Choose date}}">
    <div class="ak-calpop__head"><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:الشهر السابق|Previous month}}">{{icon:chevron-left}}</button><h3 class="heading-sm" id="{{id:m}}" aria-live="polite">{{month:2027-03}}</h3><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:الشهر التالي|Next month}}">{{icon:chevron-right}}</button></div>
    {{cal:2027-03|sel=14|today=4|off=5,12,19,26@m}}
    <p class="ak-field__hint caption">{{icon:info}}<span>{{t:القاعة مغلقة أيام الجمعة|The venue is closed on Fridays}}</span></p>
  </div>
</div>
<!--/PANEL-->
