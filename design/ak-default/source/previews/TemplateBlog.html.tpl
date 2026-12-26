<!-- @dsCard group="Templates" height=2600 subtitle="Blog index: one lead story with a scene, earlier stories as a dated list with a topic filter, a subscription" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب صفحة المدونة|Blog page template}}</p>
<div class="ak-shell ak-pub" data-ak-platform="web" data-ak-component="TemplateBlog" data-ak-variant="default">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="secondary" href="#">{{t:تواصل معنا|Contact us}}</a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}">
    <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div>
    <nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist">
      <li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    </ul></nav>
    <div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#">{{t:تواصل معنا|Contact us}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
  </dialog>
  <main class="ak-shell__main" id="{{id:main}}" tabindex="-1">
    <section class="ak-pub-band ak-pub-band--raised ak-pub-lead-story" aria-labelledby="{{id:h}}">
      <div class="ak-pub-lead-story__text">
        <h1 class="overline ak-field__hint" id="{{id:h}}">{{t:المدونة|Blog}}</h1>
        <h2 class="ak-pub-title display-lg"><a class="ak-link" data-standalone href="#">{{t:طلب يحصل على ردّه من أول مرة|A request that gets answered the first time}}</a></h2>
        <p class="ak-pub-lead body-lg">{{t:خمس عادات صغيرة تغني عن جولة كاملة من الأسئلة.|Five small habits that save a whole round of questions.}}</p>
        <p class="body-sm ak-field__hint">{{t:سارة علي · <time datetime="2027-03-10">10 مارس 2027</time> · 4 دقائق|Sara Ali · <time datetime="2027-03-10">10 Mar 2027</time> · 4 min}}</p>
      </div>
      <figure class="ak-pub-scene" aria-label="{{t:مشهد: طلب ينتظر معلومة|Scene: a request waiting for a detail}}">
        <p class="caption ak-field__hint">{{t:الطلب 1042 · مشروع أطلس|Request 1042 · Project Atlas}}</p>
        <p class="heading-sm">{{t:تأكيد مخطط غرفة القراءة|Confirm the reading room floor plan}}</p>
        <p><span class="ak-status caption" data-tone="warning">{{t:ينتظر معلومة|Waiting for a detail}}</span></p>
        <p class="body-md">{{t:«كم عرض مخرج الطوارئ؟ لا أجده في المخطط».|“How wide is the emergency exit? I cannot find it on the plan.”}}</p>
        <p class="caption ak-field__hint">{{t:عمر نبيل|Omar Nabil}}</p>
      </figure>
    </section>
    <section class="ak-pub-band ak-pub-posts" aria-labelledby="{{id:l}}">
      <h2 class="heading-xl ak-pub-h2" id="{{id:l}}">{{t:المقالات السابقة|Earlier stories}}</h2>
      <fieldset class="ak-fieldset"><legend class="ak-sr-only">{{t:الموضوع|Topic}}</legend><div class="ak-chips"><label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:t}}" value="all" checked>{{icon:check}}<span>{{t:الكل|All}}</span></label><label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:t}}" value="work">{{icon:check}}<span>{{t:طريقة العمل|How we work}}</span></label><label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:t}}" value="product">{{icon:check}}<span>{{t:المنتج|Product}}</span></label><label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:t}}" value="docs">{{icon:check}}<span>{{t:المستندات|Documents}}</span></label></div></fieldset>
      <ul class="ak-pub-posts__list"><li data-topic="work"><p class="caption ak-field__hint"><time datetime="2027-03-04">{{t:4 مارس 2027|4 Mar 2027}}</time> · {{t:طريقة العمل|How we work}}</p><div><h3 class="heading-lg"><a class="ak-link" data-standalone href="#">{{t:متى تُغلق الطلب، ومتى تتركه مفتوحًا|When to close a request and when to leave it open}}</a></h3><p class="body-md">{{t:سطر تأكيد واحد يوفّر سؤال «هل انتهى الأمر؟» بعد أسبوع.|One line of confirmation spares the “is this done?” a week later.}}</p></div></li><li data-topic="product"><p class="caption ak-field__hint"><time datetime="2027-02-22">{{t:22 فبراير 2027|22 Feb 2027}}</time> · {{t:المنتج|Product}}</p><div><h3 class="heading-lg"><a class="ak-link" data-standalone href="#">{{t:موعد الرد صار يظهر في القائمة|The reply date now shows in the list}}</a></h3><p class="body-md">{{t:ترى المتأخر أولًا دون أن تفتح أي طلب.|You see what is late first, without opening a single request.}}</p></div></li><li data-topic="docs"><p class="caption ak-field__hint"><time datetime="2027-02-11">{{t:11 فبراير 2027|11 Feb 2027}}</time> · {{t:المستندات|Documents}}</p><div><h3 class="heading-lg"><a class="ak-link" data-standalone href="#">{{t:ملف واحد بدل خمس نسخ|One file instead of five copies}}</a></h3><p class="body-md">{{t:اسم فيه المحتوى والتاريخ يكفي غالبًا.|A name that carries the content and the date is usually enough.}}</p></div></li><li data-topic="work"><p class="caption ak-field__hint"><time datetime="2027-01-28">{{t:28 يناير 2027|28 Jan 2027}}</time> · {{t:طريقة العمل|How we work}}</p><div><h3 class="heading-lg"><a class="ak-link" data-standalone href="#">{{t:من يستلم الطلب حين يغيب صاحبه|Who takes a request when its person is away}}</a></h3><p class="body-md">{{t:قاعدة بسيطة تمنع الطلبات من الانتظار أسبوعين.|A simple rule that stops requests from waiting two weeks.}}</p></div></li></ul>
    </section>
    <section class="ak-pub-band ak-pub-band--raised" aria-labelledby="{{id:s}}">
      <form class="ak-newsletter">
        <h2 class="heading-md" id="{{id:s}}">{{t:مقال جديد على بريدك، مرة في الشهر|A new story in your inbox, once a month}}</h2>
        <label class="ak-field__label label" for="{{id:e}}">{{t:البريد الإلكتروني|Email address}}</label>
        <div class="ak-newsletter__row"><div class="ak-control"><input id="{{id:e}}" type="email" autocomplete="email" dir="ltr" required></div><button class="ak-btn" data-variant="primary">{{t:اشتراك|Subscribe}}</button></div>
        <p class="caption ak-field__hint">{{t:يمكنك إلغاء الاشتراك من أي رسالة. لن نشارك بريدك.|Unsubscribe from any email. We never share your address.}}</p>
      </form>
    </section>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الأسعار|Pricing}}</a><a href="#">{{t:من نحن|About}}</a><a href="#" aria-current="page">{{t:المدونة|Blog}}</a><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
