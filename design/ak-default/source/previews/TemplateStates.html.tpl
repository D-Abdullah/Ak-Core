<!-- @dsCard group="Templates" height=2600 subtitle="Loading, empty, failed, offline and no access of one data page, side by side" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب حالات الصفحة|Page states template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateStates" data-ak-variant="default">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#" aria-current="true">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" hreflang="{{t:en|ar}}" lang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="secondary" href="#">{{t:تواصل معنا|Contact us}}</a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}">
    <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div>
    <nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist">
      <li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
      <li><a class="ak-navitem" href="#" aria-current="true">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    </ul></nav>
    <div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#">{{t:تواصل معنا|Contact us}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
  </dialog>
  <main class="ak-shell__main ak-txn-main" id="{{id:main}}" tabindex="-1">
    <header class="ak-txn-head">
      <h1 class="heading-xl">{{t:صفحة الطلبات في خمس حالات|The requests page in five states}}</h1>
      <p class="body-lg ak-field__hint">{{t:لكل حالة كلامها: ماذا حدث، وهل ضاع شيء، وما الخطوة التالية.|Each one says what happened, whether anything is lost and what to do next.}}</p>
    </header>
    <div class="ak-txn-states">
      <section class="ak-txn-cell" aria-labelledby="{{id:a}}" aria-busy="true">
        <h2 class="overline" id="{{id:a}}">{{t:جارٍ التحميل|Loading}}</h2>
        <p class="ak-sr-only" role="status">{{t:جارٍ تحميل الطلبات|Loading the requests}}</p>
        <div class="ak-skel" aria-hidden="true"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span></div>
      </section>
      <section class="ak-txn-cell" aria-labelledby="{{id:b}}">
        <h2 class="overline" id="{{id:b}}">{{t:لا بيانات بعد|Nothing yet}}</h2>
        <div class="ak-state">
          {{illustration:empty-requests}}
          <h3 class="heading-md">{{t:لا توجد طلبات بعد|No requests yet}}</h3>
          <p class="body-sm">{{t:أول طلب يظهر هنا مع حالته وموعد الرد عليه.|Your first request shows here with its status and reply date.}}</p>
          <div class="ak-state__actions"><a class="ak-btn" data-variant="primary" href="#">{{icon:plus}}<span>{{t:بدء طلب|Start a request}}</span></a></div>
        </div>
      </section>
      <section class="ak-txn-cell" aria-labelledby="{{id:c}}">
        <h2 class="overline" id="{{id:c}}">{{t:خطأ|Failed}}</h2>
        <div class="ak-state" data-tone="danger">
          {{illustration:error-load}}
          <h3 class="heading-md">{{t:تعذّر تحميل الطلبات|The requests did not load}}</h3>
          <p class="body-sm">{{t:الخادم لم يرد في الوقت المحدد. طلباتك كما هي ولم يتغير شيء.|The server did not answer in time. Your requests are safe and nothing changed.}}</p>
          <div class="ak-state__actions"><button type="button" class="ak-btn" data-variant="primary">{{icon:refresh}}<span>{{t:إعادة المحاولة|Try again}}</span></button></div>
          <p class="ak-state__ref caption">{{t:رقم المرجع للدعم:|Support reference:}} <span class="ak-id">ERR-1042-07</span></p>
        </div>
      </section>
      <section class="ak-txn-cell" aria-labelledby="{{id:d}}">
        <h2 class="overline" id="{{id:d}}">{{t:بدون اتصال|Offline}}</h2>
        <div class="ak-state">
          {{illustration:offline}}
          <h3 class="heading-md">{{t:لا يوجد اتصال بالإنترنت|You are offline}}</h3>
          <p class="body-sm">{{t:المعروض آخر نسخة من 10:42 ص. تعديل واحد ينتظر ويُرسل عند عودة الاتصال.|This is the copy from 10:42 AM. One change waits and is sent when you are back.}}</p>
          <div class="ak-state__actions"><button type="button" class="ak-btn" data-variant="secondary">{{icon:refresh}}<span>{{t:إعادة المحاولة|Try again}}</span></button></div>
        </div>
      </section>
      <section class="ak-txn-cell" aria-labelledby="{{id:e}}">
        <h2 class="overline" id="{{id:e}}">{{t:لا صلاحية|No access}}</h2>
        <div class="ak-state" data-tone="warning">
          {{illustration:no-access}}
          <h3 class="heading-md">{{t:طلبات هذا المشروع ليست ضمن صلاحيتك|You cannot see this project’s requests}}</h3>
          <p class="body-sm">{{t:ليلى حسن تدير المشروع ويمكنها إضافتك.|Layla Hassan runs the project and can add you.}}</p>
          <div class="ak-state__actions"><button type="button" class="ak-btn" data-variant="primary">{{icon:send}}<span>{{t:طلب الصلاحية|Request access}}</span></button><a class="ak-btn" data-variant="ghost" href="#">{{t:العودة إلى المشاريع|Back to projects}}</a></div>
        </div>
      </section>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
