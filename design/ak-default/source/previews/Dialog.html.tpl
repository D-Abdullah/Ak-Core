<!-- @dsCard group="Overlays" height=1036 subtitle="Confirmation (alertdialog, safe action focused) and short form dialog; error stays inside; stacked buttons on phones" -->
<!--PANEL-->
<p class="pv-title overline">{{t:نافذة حوار|Dialog}}</p>
<div class="pv-stage"><div class="pv-scrim"></div>
  <dialog open class="ak-dialog" data-size="sm" role="alertdialog" aria-modal="true" aria-labelledby="{{id:t1}}" aria-describedby="{{id:d1}}" data-ak-component="Dialog" data-ak-variant="confirm">
    <div class="ak-dialog__header"><h2 class="heading-md" id="{{id:t1}}">{{t:إلغاء الطلب|Cancel request}} <span class="ak-nowrap"><span class="ak-id">REQ-2026-004812</span>{{t:؟|?}}</span></h2></div>
    <div class="ak-dialog__body"><p class="body-md" id="{{id:d1}}">{{t:سيُبلَّغ المراجع عمر نبيل بالإلغاء، وينتقل مرفقا الطلب إلى الأرشيف. لا يمكن التراجع عن هذا الإجراء.|The reviewer, Omar Nabil, will be notified, and the request's 2 attachments move to the archive. This can't be undone.}}</p></div>
    <div class="ak-dialog__footer"><button class="ak-btn" data-variant="destructive">{{t:إلغاء الطلب|Cancel request}}</button><button class="ak-btn" data-variant="secondary" data-ak-state="focus" autofocus>{{t:الاحتفاظ بالطلب|Keep request}}</button></div>
  </dialog>
</div>
<div class="pv-stage"><div class="pv-scrim"></div>
  <dialog open class="ak-dialog" role="dialog" aria-modal="true" aria-labelledby="{{id:t2}}" data-ak-component="Dialog" data-ak-variant="form">
    <div class="ak-dialog__header"><h2 class="heading-md" id="{{id:t2}}">{{t:إضافة عضو|Add member}}</h2><button class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق|Close}}">{{icon:close}}</button></div>
    <div class="ak-dialog__body">
      <div class="ak-field"><label class="ak-field__label label" for="{{id:n}}">{{t:الاسم الكامل|Full name}}</label><div class="ak-control" data-ak-state="focus"><input id="{{id:n}}" autocomplete="name" value="{{t:ألكسندرا مونتغمري-ويتفيلد|Alexandra Montgomery-Whitfield}}"></div></div>
      <div class="ak-field"><label class="ak-field__label label" for="{{id:p}}">{{t:رقم الجوال|Mobile number}}</label><div class="ak-control" data-invalid><span class="ak-control__affix" dir="ltr">+00</span><input id="{{id:p}}" type="tel" inputmode="tel" autocomplete="tel-national" dir="ltr" value="000 000 00" aria-invalid="true" aria-describedby="{{id:pe}}"></div><p class="ak-field__error caption" id="{{id:pe}}">{{icon:alert-octagon}}<span>{{t:أكمل الرقم: 10 أرقام بعد|Complete the number: 10 digits after}} <span class="ak-id">+00</span></span></p></div>
      <div class="ak-field"><label class="ak-field__label label" for="{{id:m}}">{{t:ملاحظة|Note}} <span class="ak-field__optional">{{t:(اختياري)|(optional)}}</span></label><div class="ak-control" data-multiline><textarea id="{{id:m}}" rows="2"></textarea></div></div>
    </div>
    <div class="ak-dialog__footer"><button class="ak-btn" data-variant="ghost">{{t:إلغاء|Cancel}}</button><button class="ak-btn" data-variant="primary">{{t:إضافة العضو|Add member}}</button></div>
  </dialog>
</div>
<div class="pv-stage"><div class="pv-scrim"></div>
  <dialog open class="ak-dialog" data-size="sm" role="alertdialog" aria-modal="true" aria-labelledby="{{id:t3}}" aria-describedby="{{id:d3}}" data-ak-component="Dialog" data-ak-variant="error">
    <div class="ak-dialog__header"><h2 class="heading-md" id="{{id:t3}}">{{t:حذف المسودة؟|Delete the draft?}}</h2></div>
    <div class="ak-dialog__body"><p class="body-md" id="{{id:d3}}">{{t:ستُحذف المسودة وملفاتها الثلاثة نهائيًا.|The draft and its 3 files are deleted for good.}}</p><p class="ak-inline caption" data-tone="danger" role="alert">{{icon:alert-octagon}}<span>{{t:لم تُحذف المسودة لأن الاتصال انقطع. حاول مرة أخرى.|The draft was not deleted because the connection dropped. Try again.}}</span></p></div>
    <div class="ak-dialog__footer"><button type="button" class="ak-btn" data-variant="destructive">{{t:إعادة المحاولة|Try again}}</button><button type="button" class="ak-btn" data-variant="secondary">{{t:الاحتفاظ بالمسودة|Keep draft}}</button></div>
  </dialog>
</div>
<!--/PANEL-->
