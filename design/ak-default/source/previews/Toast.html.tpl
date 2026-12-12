<!-- @dsCard group="Feedback" height=688 subtitle="Toasts in a polite live region: success with undo, info, warning with action, error that does not auto-dismiss" -->
<!--PANEL-->
<p class="pv-title overline">{{t:إشعار عابر|Toast}}</p>
<div class="ak-toast-region" role="region" aria-label="{{t:الإشعارات|Notifications}}">
  <div class="ak-toast" data-tone="success" role="status" data-ak-component="Toast" data-ak-variant="success">{{icon:check-circle}}<div class="ak-toast__body body-sm"><p>{{t:تم نقل الحجز إلى 14 مارس 2027|Booking moved to 14 March 2027}}</p></div><div class="ak-toast__actions"><button class="ak-btn" data-size="sm" data-variant="ghost">{{t:تراجع|Undo}}</button><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:إغلاق الإشعار|Dismiss notification}}">{{icon:close}}</button></div></div>
  <div class="ak-toast" data-tone="info" role="status" data-ak-component="Toast" data-ak-variant="info">{{icon:info}}<div class="ak-toast__body body-sm"><p>{{t:تم إرسال الفاتورة إلى <bdi>billing@example.com</bdi>|Invoice sent to <bdi>billing@example.com</bdi>}}</p></div><div class="ak-toast__actions"><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:إغلاق الإشعار|Dismiss notification}}">{{icon:close}}</button></div></div>
  <div class="ak-toast" data-tone="warning" role="status" data-ak-component="Toast" data-ak-variant="warning">{{icon:alert-triangle}}<div class="ak-toast__body body-sm"><p>{{t:أنت غير متصل بالإنترنت|You're offline}}</p><p>{{t:التعديلات محفوظة على هذا الجهاز وستُرسل عند عودة الاتصال.|Changes are saved on this device and will sync when you're back online.}}</p></div><div class="ak-toast__actions"><button class="ak-btn" data-size="sm" data-variant="ghost">{{t:إعادة المحاولة|Try again}}</button></div></div>
  <div class="ak-toast" data-tone="danger" role="alert" data-ak-component="Toast" data-ak-variant="danger">{{icon:alert-octagon}}<div class="ak-toast__body body-sm"><p>{{t:تعذّر رفع العقد|Couldn't upload the contract}}</p><p>{{t:الحد الأقصى لحجم الملف 10 ميجابايت.|Files can be up to 10 MB.}}</p></div><div class="ak-toast__actions"><button class="ak-btn" data-size="sm" data-variant="ghost">{{t:اختيار ملف آخر|Choose another file}}</button><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:إغلاق الإشعار|Dismiss notification}}">{{icon:close}}</button></div></div>
</div>
<!--/PANEL-->
<!--MODES-->
<div class="ak-toast" data-tone="success" role="status">{{icon:check-circle}}<div class="ak-toast__body body-sm"><p>Saved</p></div><div class="ak-toast__actions"></div></div>
<div class="ak-toast" data-tone="danger" role="alert">{{icon:alert-octagon}}<div class="ak-toast__body body-sm"><p>Upload failed</p></div><div class="ak-toast__actions"></div></div>
<!--/MODES-->
