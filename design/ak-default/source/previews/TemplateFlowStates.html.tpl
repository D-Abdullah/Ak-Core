<!-- @dsCard group="Templates" height=3374 subtitle="Web flow states: detail page loading, payment form with error summary, payment failed with input kept, date taken meanwhile — each with a way out" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:حالات الخطوات على الموقع|Web flow states}}</p>
<div class="pv-stack" data-ak-platform="web" data-ak-component="TemplateFlowStates" data-ak-variant="all">
  <section class="ak-shell body-md" aria-labelledby="{{id:h1}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h1}}">{{t:صفحة التفاصيل أثناء التحميل|Detail page loading}}</p>
    <p class="ak-sr-only" role="status">{{t:جارٍ تحميل المشروع|Loading project}}</p>
    <div class="ak-split" aria-hidden="true"><div class="pv-stack"><span class="ak-skeleton" data-shape="media"></span><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span></div><aside class="ak-summary"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span></aside></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h2}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h2}}">{{t:خطأ في النموذج|Form error}}</p>
    <div class="ak-errsum body-sm" role="alert" tabindex="-1"><strong>{{t:راجع حقلًا واحدًا قبل الدفع|Check 1 field before paying}}</strong><ul><li><a href="#{{id:tc}}">{{t:وافق على شروط الخدمة للمتابعة|Accept the terms of service to continue}}</a></li></ul></div>
    <div class="ak-field"><label class="ak-check"><input type="checkbox" id="{{id:tc}}" aria-invalid="true" aria-describedby="{{id:te}}"><span>{{t:أوافق على شروط الخدمة وسياسة الإلغاء|I accept the terms of service and cancellation policy}}</span></label><span class="ak-field__error caption" id="{{id:te}}">{{icon:alert-octagon}}<span>{{t:وافق على الشروط لنثبت موعدك. يمكنك قراءتها قبل الموافقة.|Accept the terms so we can hold your date. You can read them first.}}</span></span></div>
    <div class="ak-form__actions"><button class="ak-btn" data-variant="primary">{{t:دفع {{money:24300}} الآن|Pay {{money:24300}} now}}</button></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h3}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h3}}">{{t:فشل الدفع|Payment failed}}</p>
    <div class="ak-alert body-sm" data-tone="danger" role="alert">{{icon:alert-octagon}}<div class="ak-alert__body"><strong>{{t:لم يتم الدفع، ولم يُخصم أي مبلغ|Payment didn't go through and nothing was charged}}</strong><p>{{t:رفض البنك العملية. بياناتك ما زالت في النموذج، وطلبك محفوظ لمدة 15 دقيقة.|Your bank declined it. Your details are still in the form and your request is held for 15 minutes.}}</p><div class="ak-alert__actions"><button class="ak-btn" data-size="sm" data-variant="secondary">{{icon:refresh}}<span>{{t:إعادة المحاولة|Try again}}</span></button><button class="ak-btn" data-size="sm" data-variant="ghost">{{t:استخدام محفظة إلكترونية|Use a mobile wallet}}</button></div></div><span></span></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h4}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h4}}">{{t:الموعد لم يعد متاحًا|Date no longer free}}</p>
    <div class="ak-alert body-sm" data-tone="warning" role="status">{{icon:alert-triangle}}<div class="ak-alert__body"><strong>{{t:امتلأ يوم 14 مارس للتو|14 March just filled up}}</strong><p>{{t:اختياراتك الأخرى محفوظة. أقرب موعد متاح في مشروع أطلس هو 21 مارس.|Your other choices are kept. The nearest free date in Project Atlas is 21 March.}}</p><div class="ak-alert__actions"><button class="ak-btn" data-size="sm" data-variant="secondary">{{t:اختيار 21 مارس|Choose 21 March}}</button><button class="ak-btn" data-size="sm" data-variant="ghost">{{t:عرض التقويم|Show calendar}}</button></div></div><span></span></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h5}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h5}}">{{t:بدون اتصال|Offline}}</p>
    <div class="ak-banner body-sm" data-tone="warning" role="status">{{icon:offline}}<p>{{t:أنت غير متصل. اختياراتك محفوظة على هذا الجهاز، ويحتاج الدفع إلى اتصال. لم يُخصم أي مبلغ.|You're offline. Your choices are saved on this device; payment needs a connection. Nothing was charged.}}</p></div>
    <div class="ak-form__actions"><button class="ak-btn" data-variant="primary">{{icon:refresh}}<span>{{t:إعادة المحاولة|Try again}}</span></button></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h6}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h6}}">{{t:يلزم تسجيل الدخول|Sign-in required}}</p>
    <div class="ak-state" data-tone="warning"><span class="ak-state__art" aria-hidden="true">{{icon:lock}}</span><h3 class="heading-md">{{t:سجّل دخولك لإكمال الطلب|Sign in to finish your request}}</h3><p class="body-sm">{{t:انتهت جلستك بعد 30 دقيقة دون نشاط. اختياراتك محفوظة، لكن الموعد لم يعد محفوظًا لك؛ سنتحقق أنه ما زال متاحًا قبل الدفع.|Your session ended after 30 minutes without activity. Your choices are kept, but the date is no longer held for you; we'll check it's still free before you pay.}}</p><div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{t:تسجيل الدخول|Sign in}}</button></div></div>
  </div></section>
</div>
<!--/PANEL-->
