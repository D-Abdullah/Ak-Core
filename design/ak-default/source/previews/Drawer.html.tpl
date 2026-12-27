<!-- @dsCard group="Overlays" height=790 subtitle="Side panel for record detail or a short edit next to the list; enters from the inline end; full width on phones" -->
<!--PANEL-->
<p class="pv-title overline">{{t:لوحة جانبية|Side drawer}}</p>
<div class="pv-stage pv-stage--end"><div class="pv-scrim"></div>
<dialog open class="ak-sidepanel body-sm" aria-labelledby="{{id:t}}" data-ak-component="Drawer" data-ak-variant="detail">
  <div class="ak-sidepanel__header"><div><p class="caption ak-field__hint"><span class="ak-id">REQ-2026-004812</span></p><h2 class="heading-md" id="{{id:t}}">{{t:مراجعة التقرير السنوي&nbsp;· مشروع أطلس|Annual report review&nbsp;· Project Atlas}}</h2></div><button class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق|Close}}" data-ak-state="focus">{{icon:close}}</button></div>
  <div class="ak-sidepanel__body">
    <dl class="ak-dl"><dt>{{t:مقدّم الطلب|Requester}}</dt><dd>{{t:ليلى حسن|Layla Hassan}}</dd><dt>{{t:تاريخ الاستحقاق|Due date}}</dt><dd>{{t:الأحد 14 مارس 2027، 8:00 م|Sun 14 Mar 2027, 8:00 PM}}</dd><dt>{{t:العناصر|Items}}</dt><dd>3</dd><dt>{{t:الحالة|Status}}</dt><dd>{{t:مؤكَّد|Confirmed}}</dd></dl>
    <p class="ak-inline caption" data-tone="warning">{{icon:alert-triangle}}<span>{{t:سؤال المراجع ينتظر رد مقدّم الطلب في موعد أقصاه 7 مارس.|The reviewer's question needs the requester's reply by 7 March.}}</span></p>
  </div>
  <div class="ak-sidepanel__footer"><button class="ak-btn" data-variant="secondary">{{t:فتح الطلب|Open request}}</button><button class="ak-btn" data-variant="primary">{{t:إرسال تذكير|Send reminder}}</button></div>
</dialog></div>
<!--/PANEL-->
