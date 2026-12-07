<!-- @dsCard group="Templates" height=3434 subtitle="APP home states: loading skeleton, first use with one action, offline with cached content and queued changes, load failed, sign-in required — touch density" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:حالات الرئيسية في التطبيق|APP home states}}</p>
<div class="pv-stack" data-ak-platform="app" data-ak-component="TemplateAppStates" data-ak-variant="all">
  <section class="ak-shell body-md" aria-labelledby="{{id:h1}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h1}}">{{t:جارٍ التحميل|Loading}}</p>
    <p class="ak-sr-only" role="status">{{t:جارٍ تحميل حجوزاتك|Loading your bookings}}</p>
    <div class="ak-card ak-skel" aria-hidden="true"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h2}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h2}}">{{t:أول استخدام|First use}}</p>
    <div class="ak-state"><span class="ak-state__art" aria-hidden="true">{{icon:ticket}}</span><h3 class="heading-md">{{t:لا توجد حجوزات قادمة|No upcoming bookings}}</h3><p class="body-sm">{{t:احجز قاعة وستجد هنا موعدك والدفعات والتذكيرات.|Book a venue and your date, payments and reminders appear here.}}</p><div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{icon:search}}<span>{{t:استكشاف القاعات|Explore venues}}</span></button></div></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h3}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h3}}">{{t:بدون اتصال|Offline}}</p>
    <div class="ak-banner body-sm" data-tone="warning" role="status">{{icon:offline}}<p>{{t:أنت غير متصل. تعرض الصفحة آخر نسخة محفوظة من 10:42 ص، وسيُرسَل تعديل واحد معلّق عند عودة الاتصال.|You're offline. This page shows the copy saved at 10:42 AM; 1 change will be sent when you're back online.}}</p></div>
    <article class="ak-card"><h3 class="heading-sm">{{t:قاعة النيل الكبرى|Grand Nile Hall}}</h3><p class="body-sm">{{t:الأحد 14 مارس 2027، 8:00 م · 180 ضيفًا|Sun 14 Mar 2027, 8:00 PM · 180 guests}}</p></article>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h4}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h4}}">{{t:تعذّر التحميل|Load failed}}</p>
    <div class="ak-state" data-tone="danger" role="alert"><span class="ak-state__art" aria-hidden="true">{{icon:alert-octagon}}</span><h3 class="heading-md">{{t:تعذّر تحميل حجوزاتك|Couldn't load your bookings}}</h3><p class="body-sm">{{t:الخادم لم يرد في الوقت المحدد. لم يتغير أي شيء في حجوزاتك.|The server didn't respond in time. Nothing in your bookings changed.}}</p><div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{icon:refresh}}<span>{{t:إعادة التحميل|Reload}}</span></button></div><p class="ak-state__ref caption">{{t:رقم المرجع للدعم:|Support reference:}} <span class="ak-id">ERR-7F3A-22</span></p></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:h5}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h5}}">{{t:يلزم تسجيل الدخول|Sign-in required}}</p>
    <div class="ak-state" data-tone="warning"><span class="ak-state__art" aria-hidden="true">{{icon:lock}}</span><h3 class="heading-md">{{t:سجّل دخولك لرؤية حجوزاتك|Sign in to see your bookings}}</h3><p class="body-sm">{{t:حجوزاتك مرتبطة بحسابك. بعد تسجيل الدخول تعود إلى هذه الصفحة.|Your bookings belong to your account. After you sign in you come back to this screen.}}</p><div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{t:تسجيل الدخول|Sign in}}</button></div></div>
  </div></section>
</div>
<!--/PANEL-->
