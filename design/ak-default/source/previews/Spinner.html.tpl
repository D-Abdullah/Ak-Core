<!-- @dsCard group="Feedback" height=420 subtitle="Indeterminate progress for short waits inside a control or area; owner carries aria-busy and a status message; still under reduced motion; skeleton for page loads" -->
<!--PANEL-->
<p class="pv-title overline">{{t:مؤشر انتظار|Spinner}}</p>
<div class="ak-stack" data-ak-component="Spinner" data-ak-variant="all">
  <div class="ak-cluster"><button class="ak-btn" data-variant="primary" aria-busy="true"><span class="ak-spinner" aria-hidden="true"></span><span class="ak-btn__label">{{t:جارٍ الحفظ…|Saving…}}</span></button><span class="ak-loading body-sm" role="status"><span class="ak-spinner" aria-hidden="true"></span>{{t:جارٍ التحقق من التوفر…|Checking availability…}}</span></div>
  <div class="ak-card" aria-busy="true"><div class="ak-loading body-sm" role="status"><span class="ak-spinner" data-size="lg" aria-hidden="true"></span>{{t:جارٍ تحديث الأسعار — أقل من ثانيتين عادةً.|Updating prices — usually under 2 seconds.}}</div></div>
  <p class="caption ak-field__hint">{{t:للانتظار الأطول من ثانيتين أو لتحميل صفحة كاملة استخدم الهيكل التمهيدي، لا مؤشر الانتظار.|For waits longer than 2 seconds or a full page load, use a skeleton, not a spinner.}}</p>
</div>
<!--/PANEL-->
