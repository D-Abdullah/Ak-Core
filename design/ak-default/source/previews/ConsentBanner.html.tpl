<!-- @dsCard group="Feedback" height=695 subtitle="Accept and reject equally prominent, nothing pre-ticked, granular settings, change any time from the footer; text is a template for legal review" -->
<!--PANEL-->
<p class="pv-title overline">{{t:موافقة ملفات تعريف الارتباط|Consent banner}}</p>
<section class="ak-consent body-sm" role="region" aria-labelledby="{{id:t}}" data-ak-component="ConsentBanner" data-ak-variant="first-visit">
  <h2 class="heading-sm" id="{{id:t}}">{{t:خصوصيتك|Your privacy}}</h2>
  <p>{{t:نستخدم ملفات تعريف ارتباط ضرورية لتشغيل الموقع. بموافقتك نستخدم أيضًا ملفات تعريف ارتباط لقياس الزيارات وتحسين الموقع. يمكنك تغيير اختيارك في أي وقت من «إعدادات الخصوصية» أسفل الصفحة.|We use necessary cookies to run the site. With your consent we also use cookies to measure visits and improve the site. You can change your choice any time from "Privacy settings" at the bottom of the page.}}</p>
  <div class="ak-consent__actions"><button class="ak-btn" data-variant="secondary">{{t:رفض غير الضروري|Reject non-essential}}</button><button class="ak-btn" data-variant="secondary">{{t:قبول الكل|Accept all}}</button><button class="ak-btn" data-variant="link" aria-expanded="true" aria-controls="{{id:p}}">{{t:إدارة الاختيارات|Manage choices}}</button></div>
</section>
<section class="ak-consent body-sm" role="dialog" aria-labelledby="{{id:t2}}" id="{{id:p}}" data-ak-component="ConsentBanner" data-ak-variant="settings">
  <h2 class="heading-sm" id="{{id:t2}}">{{t:إعدادات الخصوصية|Privacy settings}}</h2>
  <div class="ak-consent__prefs">
    <div class="ak-consent__pref"><div><strong>{{t:ضرورية|Necessary}}</strong><span class="caption">{{t:تسجيل الدخول، حفظ التفضيلات، الأمان. لا يمكن إيقافها.|Sign-in, saved preferences, security. Always on.}}</span></div><span class="ak-status caption">{{t:مفعّلة دائمًا|Always on}}</span></div>
    <div class="ak-consent__pref"><div><strong id="{{id:a}}">{{t:قياس الزيارات|Analytics}}</strong><span class="caption">{{t:عدد الزيارات والصفحات الأكثر استخدامًا، بدون إعلانات.|Visit counts and most-used pages, no advertising.}}</span></div><button class="ak-switch" role="switch" aria-checked="false" aria-labelledby="{{id:a}}"><span class="ak-switch__track"><span class="ak-switch__thumb"></span></span></button></div>
    <div class="ak-consent__pref"><div><strong id="{{id:m}}">{{t:التسويق|Marketing}}</strong><span class="caption">{{t:إعلانات مخصصة على مواقع أخرى.|Personalized ads on other sites.}}</span></div><button class="ak-switch" role="switch" aria-checked="false" aria-labelledby="{{id:m}}"><span class="ak-switch__track"><span class="ak-switch__thumb"></span></span></button></div>
  </div>
  <div class="ak-consent__actions"><button class="ak-btn" data-variant="secondary">{{t:رفض غير الضروري|Reject non-essential}}</button><button class="ak-btn" data-variant="primary">{{t:حفظ اختياراتي|Save my choices}}</button></div>
  <a class="ak-link caption" data-standalone href="#">{{t:سياسة الخصوصية|Privacy policy}}</a>
</section>
<!--/PANEL-->
