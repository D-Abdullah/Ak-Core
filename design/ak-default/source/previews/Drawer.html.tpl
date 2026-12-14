<!-- @dsCard group="Overlays" height=790 subtitle="Side panel for record detail or a short edit next to the list; enters from the inline end; full width on phones" -->
<!--PANEL-->
<p class="pv-title overline">{{t:لوحة جانبية|Side drawer}}</p>
<div class="pv-stage pv-stage--end"><div class="pv-scrim"></div>
<dialog open class="ak-sidepanel body-sm" aria-labelledby="{{id:t}}" data-ak-component="Drawer" data-ak-variant="detail">
  <div class="ak-sidepanel__header"><div><p class="caption ak-field__hint"><span class="ak-id">REQ-2026-004812</span></p><h2 class="heading-md" id="{{id:t}}">{{t:مراجعة التقرير السنوي · مشروع أطلس|Annual report review · Project Atlas}}</h2></div><button class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق|Close}}" data-ak-state="focus">{{icon:close}}</button></div>
  <div class="ak-sidepanel__body">
    <dl class="ak-dl"><dt>{{t:مقدّم الطلب|Requester}}</dt><dd>{{t:ليلى حسن|Layla Hassan}}</dd><dt>{{t:التاريخ|Date}}</dt><dd>{{t:الأحد 14 مارس 2027، 8:00 م|Sun 14 Mar 2027, 8:00 PM}}</dd><dt>{{t:الوحدات|Units}}</dt><dd>180</dd><dt>{{t:المتبقي|Balance}}</dt><dd>{{t:{{money:56700.00}}|{{money:56700.00}}}}</dd></dl>
    <p class="ak-inline caption" data-tone="warning">{{icon:alert-triangle}}<span>{{t:الدفعة الثانية ({{money:28350.00}}) مستحقة 7 مارس.|Second payment ({{money:28350.00}}) due 7 March.}}</span></p>
  </div>
  <div class="ak-sidepanel__footer"><button class="ak-btn" data-variant="secondary">{{t:فتح الطلب|Open request}}</button><button class="ak-btn" data-variant="primary">{{t:إرسال رابط الدفع|Send payment link}}</button></div>
</dialog></div>
<!--/PANEL-->
