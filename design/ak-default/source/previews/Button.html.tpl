<!-- @dsCard group="Actions" height=879 subtitle="Primary, secondary, ghost, destructive, link · sizes · icons · loading · disabled · RTL/LTR" -->
<!--PANEL-->
<p class="pv-title overline">{{t:زر|Button}}</p>
<div class="pv-row">
  <button class="ak-btn" data-variant="primary" data-ak-component="Button" data-ak-variant="primary">{{t:تأكيد الطلب|Confirm request}}</button>
  <button class="ak-btn" data-variant="secondary" data-ak-component="Button" data-ak-variant="secondary">{{t:حفظ كمسودة|Save draft}}</button>
  <button class="ak-btn" data-variant="ghost" data-ak-component="Button" data-ak-variant="ghost">{{t:إلغاء|Cancel}}</button>
  <button class="ak-btn" data-variant="destructive" data-ak-component="Button" data-ak-variant="destructive">{{t:إلغاء الطلب|Cancel request}}</button>
  <button class="ak-btn" data-variant="link" data-ak-component="Button" data-ak-variant="link">{{t:سياسة الإلغاء|Cancellation policy}}</button>
</div>
<div class="pv-row">
  <button class="ak-btn" data-variant="secondary" data-ak-component="Button" data-ak-variant="secondary">{{icon:plus}}<span>{{t:إضافة عضو|Add member}}</span></button>
  <button class="ak-btn" data-variant="primary" data-ak-component="Button" data-ak-variant="primary"><span>{{t:متابعة إلى الدفع|Continue to payment}}</span>{{icon:arrow-right}}</button>
  <button class="ak-btn" data-variant="ghost" data-ak-component="Button" data-ak-variant="ghost">{{icon:download}}<span>{{t:تنزيل الفاتورة|Download invoice}}</span></button>
</div>
<div class="pv-grid">
  <div class="pv-cell"><span class="pv-label">sm</span><button class="ak-btn" data-size="sm" data-variant="primary" data-ak-component="Button" data-ak-variant="primary">{{t:حفظ|Save}}</button></div>
  <div class="pv-cell"><span class="pv-label">md (density)</span><button class="ak-btn" data-variant="primary" data-ak-component="Button" data-ak-variant="primary">{{t:حفظ|Save}}</button></div>
  <div class="pv-cell"><span class="pv-label">lg</span><button class="ak-btn" data-size="lg" data-variant="primary" data-ak-component="Button" data-ak-variant="primary">{{t:حفظ|Save}}</button></div>
  <div class="pv-cell"><span class="pv-label">hover</span><button class="ak-btn" data-ak-state="hover" data-variant="primary" data-ak-component="Button" data-ak-variant="primary">{{t:حفظ|Save}}</button></div>
  <div class="pv-cell"><span class="pv-label">active</span><button class="ak-btn" data-ak-state="active" data-variant="primary" data-ak-component="Button" data-ak-variant="primary">{{t:حفظ|Save}}</button></div>
  <div class="pv-cell"><span class="pv-label">focus-visible</span><button class="ak-btn" data-ak-state="focus" data-variant="secondary" data-ak-component="Button" data-ak-variant="secondary">{{t:حفظ|Save}}</button></div>
  <div class="pv-cell"><span class="pv-label">loading</span><button class="ak-btn" aria-busy="true" data-variant="primary" data-ak-component="Button" data-ak-variant="primary"><span class="ak-spinner" aria-hidden="true"></span><span class="ak-btn__label">{{t:جارٍ الحفظ…|Saving…}}</span></button></div>
  <div class="pv-cell"><span class="pv-label">disabled + reason</span><button class="ak-btn" aria-disabled="true" aria-describedby="{{id:why}}" data-variant="primary" data-ak-component="Button" data-ak-variant="primary">{{t:تأكيد الطلب|Confirm request}}</button><span id="{{id:why}}" class="caption ak-field__hint">{{t:اختر تاريخ البدء أولًا|Pick a start date first}}</span></div>
</div>
<button class="ak-btn" data-full data-size="lg" data-variant="primary" data-ak-component="Button" data-ak-variant="primary">{{t:دفع {{money:12450.00}}|Pay {{money:12450.00}}}}</button>
<!--/PANEL-->
<!--MODES-->
<div class="pv-row"><button class="ak-btn" data-variant="primary" data-ak-component="Button" data-ak-variant="primary">Confirm</button><button class="ak-btn" data-variant="secondary" data-ak-component="Button" data-ak-variant="secondary">Draft</button><button class="ak-btn" data-variant="destructive" data-ak-component="Button" data-ak-variant="destructive">Delete</button><button class="ak-btn" aria-disabled="true" data-variant="primary" data-ak-component="Button" data-ak-variant="primary">Disabled</button></div>
<!--/MODES-->
