<!-- @dsCard group="Templates" height=2091 subtitle="APP home states: each state inside the APP shell (large title, tab bar): loading skeleton, first use with one action, offline with cached content and queued changes, load failed, sign-in required — touch density" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:حالات الرئيسية في التطبيق|APP home states}}</p>
<div class="pv-phones" data-ak-platform="app" data-ak-component="TemplateAppStates" data-ak-variant="all">
  <section class="pv-stack" aria-labelledby="{{id:h1}}">
    <p class="pv-title overline" id="{{id:h1}}">{{t:جارٍ التحميل|Loading}}</p>
    <div class="pv-phone"><div class="ak-scaffold"><div><header class="ak-apphead"><div class="ak-apphead__bar"><span></span></div><p class="ak-apphead__title heading-lg">{{t:الرئيسية|Home}}</p></header></div><main class="ak-scaffold__body body-sm">
    <p class="ak-sr-only" role="status">{{t:جارٍ تحميل طلباتك|Loading your requests}}</p>
    <div class="ak-card ak-skel" aria-hidden="true"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span></div>
    </main><nav class="ak-tabbar" aria-label="{{t:الأقسام|Sections}}"><button class="ak-tabbar__item" aria-current="page">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></button><button class="ak-tabbar__item">{{icon:search}}<span>{{t:بحث|Search}}</span></button><button class="ak-tabbar__item">{{icon:ticket}}<span>{{t:طلباتي|Requests}}</span></button><button class="ak-tabbar__item">{{icon:user}}<span>{{t:حسابي|Account}}</span></button></nav></div></div>
  </section>
  <section class="pv-stack" aria-labelledby="{{id:h2}}">
    <p class="pv-title overline" id="{{id:h2}}">{{t:أول استخدام|First use}}</p>
    <div class="pv-phone"><div class="ak-scaffold"><div><header class="ak-apphead"><div class="ak-apphead__bar"><span></span></div><p class="ak-apphead__title heading-lg">{{t:الرئيسية|Home}}</p></header></div><main class="ak-scaffold__body body-sm">
    <div class="ak-state"><span class="ak-state__art" aria-hidden="true">{{icon:ticket}}</span><h3 class="heading-md">{{t:لا توجد طلبات قادمة|No upcoming requests}}</h3><p class="body-sm">{{t:أرسل طلبًا وستجد هنا موعده وحالته والتذكيرات.|Send a request and its date, status and reminders appear here.}}</p><div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{icon:plus}}<span>{{t:إضافة طلب|Add a request}}</span></button></div></div>
    </main><nav class="ak-tabbar" aria-label="{{t:الأقسام|Sections}}"><button class="ak-tabbar__item" aria-current="page">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></button><button class="ak-tabbar__item">{{icon:search}}<span>{{t:بحث|Search}}</span></button><button class="ak-tabbar__item">{{icon:ticket}}<span>{{t:طلباتي|Requests}}</span></button><button class="ak-tabbar__item">{{icon:user}}<span>{{t:حسابي|Account}}</span></button></nav></div></div>
  </section>
  <section class="pv-stack" aria-labelledby="{{id:h3}}">
    <p class="pv-title overline" id="{{id:h3}}">{{t:بدون اتصال|Offline}}</p>
    <div class="pv-phone"><div class="ak-scaffold"><div><header class="ak-apphead"><div class="ak-apphead__bar"><span></span></div><p class="ak-apphead__title heading-lg">{{t:الرئيسية|Home}}</p></header></div><main class="ak-scaffold__body body-sm">
    <div class="ak-banner body-sm" data-tone="warning" role="status">{{icon:offline}}<p>{{t:أنت غير متصل. تعرض الشاشة آخر نسخة محفوظة من 10:42 ص، وسيُرسَل تعديل واحد معلّق عند عودة الاتصال.|You're offline. This screen shows the copy saved at 10:42 AM; 1 change will be sent when you're back online.}}</p></div>
    <article class="ak-card"><h3 class="heading-sm">{{t:تأكيد مخطط غرفة القراءة|Confirm the reading room floor plan}}</h3><p class="body-sm">{{t:الطلب 1042 · الرد قبل 3 مارس 2027|Request 1042 · Reply by 3 Mar 2027}}</p></article>
    </main><nav class="ak-tabbar" aria-label="{{t:الأقسام|Sections}}"><button class="ak-tabbar__item" aria-current="page">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></button><button class="ak-tabbar__item">{{icon:search}}<span>{{t:بحث|Search}}</span></button><button class="ak-tabbar__item">{{icon:ticket}}<span>{{t:طلباتي|Requests}}</span></button><button class="ak-tabbar__item">{{icon:user}}<span>{{t:حسابي|Account}}</span></button></nav></div></div>
  </section>
  <section class="pv-stack" aria-labelledby="{{id:h4}}">
    <p class="pv-title overline" id="{{id:h4}}">{{t:تعذّر التحميل|Load failed}}</p>
    <div class="pv-phone"><div class="ak-scaffold"><div><header class="ak-apphead"><div class="ak-apphead__bar"><span></span></div><p class="ak-apphead__title heading-lg">{{t:الرئيسية|Home}}</p></header></div><main class="ak-scaffold__body body-sm">
    <div class="ak-state" data-tone="danger" role="alert"><span class="ak-state__art" aria-hidden="true">{{icon:alert-octagon}}</span><h3 class="heading-md">{{t:تعذّر تحميل طلباتك|Couldn't load your requests}}</h3><p class="body-sm">{{t:الخادم لم يرد في الوقت المحدد. لم يتغير أي شيء في طلباتك.|The server didn't respond in time. Nothing in your requests changed.}}</p><div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{icon:refresh}}<span>{{t:إعادة التحميل|Reload}}</span></button></div><p class="ak-state__ref caption">{{t:رقم المرجع للدعم:|Support reference:}} <span class="ak-id">ERR-7F3A-22</span></p></div>
    </main><nav class="ak-tabbar" aria-label="{{t:الأقسام|Sections}}"><button class="ak-tabbar__item" aria-current="page">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></button><button class="ak-tabbar__item">{{icon:search}}<span>{{t:بحث|Search}}</span></button><button class="ak-tabbar__item">{{icon:ticket}}<span>{{t:طلباتي|Requests}}</span></button><button class="ak-tabbar__item">{{icon:user}}<span>{{t:حسابي|Account}}</span></button></nav></div></div>
  </section>
  <section class="pv-stack" aria-labelledby="{{id:h5}}">
    <p class="pv-title overline" id="{{id:h5}}">{{t:يلزم تسجيل الدخول|Sign-in required}}</p>
    <div class="pv-phone"><div class="ak-scaffold"><div><header class="ak-apphead"><div class="ak-apphead__bar"><span></span></div><p class="ak-apphead__title heading-lg">{{t:الرئيسية|Home}}</p></header></div><main class="ak-scaffold__body body-sm">
    <div class="ak-state" data-tone="warning"><span class="ak-state__art" aria-hidden="true">{{icon:lock}}</span><h3 class="heading-md">{{t:سجّل دخولك لرؤية طلباتك|Sign in to see your requests}}</h3><p class="body-sm">{{t:طلباتك مرتبطة بحسابك. بعد تسجيل الدخول تعود إلى هذه الشاشة.|Your requests belong to your account. After you sign in you come back to this screen.}}</p><div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{t:تسجيل الدخول|Sign in}}</button></div></div>
    </main><nav class="ak-tabbar" aria-label="{{t:الأقسام|Sections}}"><button class="ak-tabbar__item" aria-current="page">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></button><button class="ak-tabbar__item">{{icon:search}}<span>{{t:بحث|Search}}</span></button><button class="ak-tabbar__item">{{icon:ticket}}<span>{{t:طلباتي|Requests}}</span></button><button class="ak-tabbar__item">{{icon:user}}<span>{{t:حسابي|Account}}</span></button></nav></div></div>
  </section>
</div>
<!--/PANEL-->
