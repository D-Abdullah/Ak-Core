<!-- @dsCard group="Overlays" height=1036 subtitle="Confirmation (alertdialog, safe action focused) and short form dialog; error stays inside; stacked buttons on phones" -->
<!--PANEL-->
<p class="pv-title overline">{{t:نافذة حوار|Dialog}}</p>
<div class="pv-stage"><div class="pv-scrim"></div>
  <dialog open class="ak-dialog" data-size="sm" role="alertdialog" aria-modal="true" aria-labelledby="{{id:t1}}" aria-describedby="{{id:d1}}" data-ak-component="Dialog" data-ak-variant="confirm">
    <div class="ak-dialog__header"><h2 class="heading-md" id="{{id:t1}}">{{t:إلغاء حجز|Cancel booking}} <span class="ak-nowrap"><span class="ak-id">BK-2026-004812</span>{{t:؟|?}}</span></h2></div>
    <div class="ak-dialog__body"><p class="body-md" id="{{id:d1}}">{{t:سيُبلَّغ 180 ضيفًا بالإلغاء، ويُسترد 24,300.00 ج.م. خلال 5 أيام عمل. لا يمكن التراجع عن هذا الإجراء.|180 guests will be notified and EGP 24,300.00 refunded within 5 business days. This can't be undone.}}</p></div>
    <div class="ak-dialog__footer"><button class="ak-btn" data-variant="destructive">{{t:إلغاء الحجز|Cancel booking}}</button><button class="ak-btn" data-variant="secondary" data-ak-state="focus" autofocus>{{t:الاحتفاظ بالحجز|Keep booking}}</button></div>
  </dialog>
</div>
<div class="pv-stage"><div class="pv-scrim"></div>
  <dialog open class="ak-dialog" role="dialog" aria-modal="true" aria-labelledby="{{id:t2}}" data-ak-component="Dialog" data-ak-variant="form">
    <div class="ak-dialog__header"><h2 class="heading-md" id="{{id:t2}}">{{t:إضافة ضيف|Add guest}}</h2><button class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق|Close}}">{{icon:close}}</button></div>
    <div class="ak-dialog__body">
      <div class="ak-field"><label class="ak-field__label label" for="{{id:n}}">{{t:الاسم الكامل|Full name}}</label><div class="ak-control" data-ak-state="focus"><input id="{{id:n}}" autocomplete="name" value="{{t:عبد الرحمن محمد عبد العزيز الشريف|Alexandra Montgomery-Whitfield}}"></div></div>
      <div class="ak-field"><label class="ak-field__label label" for="{{id:p}}">{{t:رقم الجوال|Mobile number}}</label><div class="ak-control" data-invalid><span class="ak-control__affix" dir="ltr">+20</span><input id="{{id:p}}" type="tel" inputmode="tel" autocomplete="tel-national" dir="ltr" value="100 000 00" aria-invalid="true" aria-describedby="{{id:pe}}"></div><p class="ak-field__error caption" id="{{id:pe}}">{{icon:alert-octagon}}<span>{{t:رقم الجوال المصري 10 أرقام بعد|An Egyptian mobile number has 10 digits after}} <span class="ak-id">+20</span></span></p></div>
      <div class="ak-field"><label class="ak-field__label label" for="{{id:m}}">{{t:ملاحظة|Note}} <span class="ak-field__optional">{{t:(اختياري)|(optional)}}</span></label><div class="ak-control" data-multiline><textarea id="{{id:m}}" rows="2"></textarea></div></div>
    </div>
    <div class="ak-dialog__footer"><button class="ak-btn" data-variant="ghost">{{t:إلغاء|Cancel}}</button><button class="ak-btn" data-variant="primary">{{t:إضافة الضيف|Add guest}}</button></div>
  </dialog>
</div>
<!--/PANEL-->
