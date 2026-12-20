<!-- @dsCard group="Overlays" height=428 subtitle="Non-modal panel anchored to its trigger: short content, may hold controls; Escape closes and returns focus" -->
<!--PANEL-->
<p class="pv-title overline">{{t:نافذة منبثقة|Popover}}</p>
<button class="ak-btn" data-variant="secondary" aria-expanded="true" aria-controls="{{id:p}}">{{icon:share}}<span>{{t:مشاركة الطلب|Share request}}</span></button>
<div class="ak-popover body-sm" role="dialog" id="{{id:p}}" aria-labelledby="{{id:t}}" data-ak-component="Popover" data-ak-variant="open">
  <div class="ak-popover__head"><h3 class="heading-sm" id="{{id:t}}">{{t:رابط المشاركة|Share link}}</h3><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:إغلاق|Close}}">{{icon:close}}</button></div>
  <div class="ak-control"><input aria-label="{{t:رابط المشاركة|Share link}}" readonly dir="ltr" value="https://example.com/r/4812"><button class="ak-control__action" type="button" aria-label="{{t:نسخ الرابط|Copy link}}">{{icon:copy}}</button></div>
  <p class="caption ak-field__hint">{{t:يرى أي شخص لديه الرابط عنوان الطلب وحالته فقط، دون المستندات.|Anyone with the link sees the title and status only, not the documents.}}</p>
  <div class="ak-popover__actions"><button class="ak-btn" data-size="sm" data-variant="ghost">{{t:إيقاف الرابط|Turn off link}}</button></div>
</div>
<!--/PANEL-->
