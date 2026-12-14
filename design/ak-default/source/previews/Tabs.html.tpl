<!-- @dsCard group="Navigation" height=293 subtitle="Tabs with counts, selected, hover, disabled with reason; manual activation; scrolls on narrow screens" -->
<!--PANEL-->
<p class="pv-title overline">{{t:تبويبات|Tabs}}</p>
<div data-ak-component="Tabs" data-ak-variant="default">
  <div class="ak-tabs__list" role="tablist" aria-label="{{t:تفاصيل الطلب|Request details}}">
    <button class="ak-tab" role="tab" aria-selected="true" aria-controls="{{id:p1}}" id="{{id:tb1}}">{{t:نظرة عامة|Overview}}</button>
    <button class="ak-tab" role="tab" aria-selected="false" tabindex="-1" data-ak-state="hover">{{t:المستندات|Documents}} <span class="ak-badge caption">180</span></button>
    <button class="ak-tab" role="tab" aria-selected="false" tabindex="-1">{{t:النشاط|Activity}}</button>
    <button class="ak-tab" role="tab" aria-selected="false" tabindex="-1" aria-disabled="true" aria-describedby="{{id:why}}">{{t:التقييمات|Reviews}}</button>
  </div>
  <div class="ak-tabs__panel" role="tabpanel" id="{{id:p1}}" aria-labelledby="{{id:tb1}}"><p class="body-md">{{t:مراجعة التقرير السنوي · مشروع أطلس · 14 مارس 2027، 8:00 م|Annual report review · Project Atlas · 14 March 2027, 8:00 PM}}</p><p class="caption ak-field__hint" id="{{id:why}}">{{t:التقييمات تُفتح بعد إغلاق الطلب|Reviews open after the request closes}}</p></div>
</div>
<!--/PANEL-->
