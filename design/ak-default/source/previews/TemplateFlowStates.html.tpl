<!-- @dsCard group="Templates" height=3860 subtitle="Web flow states: detail page loading, review form with error summary, submission not confirmed (input kept), document changed meanwhile, offline, sign-in required, submitted (confirmation) — each with a way out" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:حالات الخطوات على الموقع|Web flow states}}</p>
<div class="pv-stack" data-ak-platform="web" data-ak-component="TemplateFlowStates" data-ak-variant="all">
  <section class="ak-shell body-md" aria-labelledby="{{id:h1}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h1}}">{{t:صفحة التفاصيل أثناء التحميل|Detail page loading}}</p>
    <p class="ak-sr-only" role="status">{{t:جارٍ تحميل المستند|Loading document}}</p>
    <div class="ak-split" aria-hidden="true"><div class="pv-stack"><span class="ak-skeleton" data-shape="media"></span><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span></div><aside class="ak-summary"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span></aside></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h2}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h2}}">{{t:خطأ في النموذج|Form error}}</p>
    <div class="ak-errsum body-sm" role="alert" tabindex="-1"><strong>{{t:راجع حقلًا واحدًا قبل الإرسال|Check 1 field before submitting}}</strong><ul><li><a href="#{{id:tc}}">{{t:أكّد أن البيانات صحيحة للمتابعة|Confirm the details are correct to continue}}</a></li></ul></div>
    <div class="ak-field"><label class="ak-check"><input type="checkbox" id="{{id:tc}}" aria-invalid="true" aria-describedby="{{id:te}}"><span>{{t:أؤكد أن البيانات صحيحة وأوافق على شروط الخدمة|I confirm the details are correct and accept the terms of service}}</span></label><span class="ak-field__error caption" id="{{id:te}}">{{icon:alert-octagon}}<span>{{t:أكّد البيانات لنرسل طلبك. يمكنك الرجوع وتعديلها أولًا.|Confirm the details so we can send your request. You can go back and edit them first.}}</span></span></div>
    <div class="ak-form__actions"><button class="ak-btn" data-variant="primary">{{icon:send}}<span>{{t:إرسال الطلب|Submit request}}</span></button></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h3}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h3}}">{{t:الإرسال غير مؤكَّد|Submission not confirmed}}</p>
    <div class="ak-alert body-sm" data-tone="danger" role="alert">{{icon:alert-octagon}}<div class="ak-alert__body"><strong>{{t:تعذّر التأكد من إرسال طلبك|We couldn't confirm your request was sent}}</strong><p>{{t:لم يرد الخادم في الوقت المحدد. إجاباتك ما زالت في النموذج. راجع صفحة الطلبات قبل إعادة المحاولة.|The server didn't respond in time. Your answers are still in the form. Check the Requests page before you try again.}}</p><div class="ak-alert__actions"><a class="ak-link" data-standalone href="#" target="_blank" rel="noopener"><span>{{t:مراجعة الطلبات|Check requests}} <span class="ak-link__hint">{{t:(يفتح في علامة تبويب جديدة)|(opens in a new tab)}}</span></span>{{icon:external}}</a><button class="ak-btn" data-size="sm" data-variant="ghost">{{icon:refresh}}<span>{{t:إعادة المحاولة|Try again}}</span></button><button class="ak-btn" data-size="sm" data-variant="ghost">{{t:حفظ كمسودة|Save as draft}}</button></div></div><span></span></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h4}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h4}}">{{t:تغيّر المستند|Document changed}}</p>
    <div class="ak-alert body-sm" data-tone="warning" role="status">{{icon:alert-triangle}}<div class="ak-alert__body"><strong>{{t:تغيّر التقرير السنوي 2026 بعد أن بدأت|Annual report 2026 changed after you started}}</strong><p>{{t:إجاباتك محفوظة. راجع التغيير، ثم أرسل الطلب.|Your answers are kept. Review the change, then submit the request.}}</p><div class="ak-alert__actions"><button class="ak-btn" data-size="sm" data-variant="secondary">{{t:مراجعة التغيير|Review the change}}</button><button class="ak-btn" data-size="sm" data-variant="ghost">{{t:الرجوع إلى البيانات|Back to details}}</button></div></div><span></span></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h5}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h5}}">{{t:بدون اتصال|Offline}}</p>
    <div class="ak-banner body-sm" data-tone="warning" role="status">{{icon:offline}}<p>{{t:أنت غير متصل. إجاباتك محفوظة على هذا الجهاز، ويحتاج الإرسال إلى اتصال. لم يُرسل أي شيء.|You're offline. Your answers are saved on this device; sending needs a connection. Nothing was sent.}}</p></div>
    <div class="ak-form__actions"><button class="ak-btn" data-variant="primary">{{icon:refresh}}<span>{{t:إعادة المحاولة|Try again}}</span></button></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h6}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h6}}">{{t:يلزم تسجيل الدخول|Sign-in required}}</p>
    <div class="ak-state" data-tone="warning"><span class="ak-state__art" aria-hidden="true">{{icon:lock}}</span><h3 class="heading-md">{{t:سجّل دخولك لإكمال الطلب|Sign in to finish your request}}</h3><p class="body-sm">{{t:انتهت جلستك بعد 30 دقيقة دون نشاط. إجاباتك محفوظة، وبعد تسجيل الدخول تعود إلى هذه الخطوة.|Your session ended after 30 minutes without activity. Your answers are kept; after you sign in you come back to this step.}}</p><div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{t:تسجيل الدخول|Sign in}}</button></div></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h7}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h7}}">{{t:تم الإرسال|Submitted}}</p>
    <div class="ak-state" data-tone="success" role="status"><span class="ak-state__art" aria-hidden="true">{{icon:check-circle}}</span><h3 class="heading-md">{{t:أُرسل طلبك|Your request was sent}}</h3><p class="body-sm">{{t:رقم الطلب <span class="ak-id">REQ-2026-004830</span>. سنرد خلال يومَي عمل، ويمكنك متابعة حالته في صفحة الطلبات.|Request number <span class="ak-id">REQ-2026-004830</span>. We'll reply within 2 working days; you can follow its status on the Requests page.}}</p><div class="ak-state__actions"><a class="ak-btn" data-variant="primary" href="#">{{t:عرض الطلب|View request}}</a><a class="ak-btn" data-variant="ghost" href="#">{{t:العودة إلى الرئيسية|Back to home}}</a></div></div>
  </div></section>
</div>
<!--/PANEL-->
