<!-- @dsCard group="Feedback" height=286 subtitle="Persistent, polite: what still works, what waits, automatic retry; back-online confirmation" -->
<!--PANEL-->
<p class="pv-title overline">{{t:شريط عدم الاتصال|Offline banner}}</p>
<div class="ak-banner body-sm" data-tone="warning" role="status" data-ak-component="OfflineBanner" data-ak-variant="offline">{{icon:offline}}<p>{{t:أنت غير متصل. يمكنك متابعة التعديل؛ سنرسل 3 تغييرات عند عودة الاتصال.|You're offline. Keep editing; we'll send 3 changes when you're back online.}}</p><button class="ak-btn" data-size="sm" data-variant="ghost">{{icon:refresh}}<span>{{t:إعادة المحاولة|Try again}}</span></button></div>
<div class="ak-banner body-sm" role="status" data-ak-component="OfflineBanner" data-ak-variant="back-online">{{icon:check-circle}}<p>{{t:عاد الاتصال. تم إرسال 3 تغييرات.|Back online. 3 changes sent.}}</p></div>
<section class="ak-state" data-ak-component="OfflineBanner" data-ak-variant="offline-page">
  {{illustration:offline}}
  <h3 class="heading-md">{{t:لم تُحمَّل هذه الصفحة بعد|This page is not on your device yet}}</h3>
  <p class="body-sm">{{t:ستظهر عند عودة الاتصال. ما كتبته محفوظ.|It opens when you are back online. What you wrote is kept.}}</p>
  <div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{icon:refresh}}<span>{{t:إعادة المحاولة|Try again}}</span></button></div>
</section>
<!--/PANEL-->
