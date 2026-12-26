<!-- @dsCard group="Templates" height=1700 subtitle="A failure on our side: what was kept and what was not charged, what to do now and the support reference" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب خطأ الخادم|Server error template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateServerError" data-ak-variant="default">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" hreflang="{{t:en|ar}}" lang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="secondary" href="#">{{t:تواصل معنا|Contact us}}</a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}">
    <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div>
    <nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist">
      <li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    </ul></nav>
    <div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#">{{t:تواصل معنا|Contact us}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
  </dialog>
  <main class="ak-shell__main ak-txn-main" id="{{id:main}}" tabindex="-1">
    <div class="ak-txn-fault">
      <div class="ak-txn-head">
        <p><span class="ak-status caption" data-tone="danger">{{t:خلل عندنا|A fault on our side}}</span></p>
        <h1 class="heading-xl">{{t:تعذّر فتح الصفحة الآن|We could not open this page}}</h1>
        <p class="body-lg">{{t:الخلل في خادمنا، وليس في جهازك أو اتصالك.|Our server failed. Your device and connection are fine.}}</p>
      </div>
      <div class="ak-txn-row">
        <a class="ak-btn" data-size="lg" data-variant="primary" href="">{{icon:refresh}}<span>{{t:إعادة المحاولة|Try again}}</span></a>
        <a class="ak-btn" data-variant="ghost" href="#">{{t:العودة إلى الصفحة الرئيسية|Go to the home page}}</a>
      </div>
      <dl class="ak-dl body-md">
        <dt>{{t:ما كتبته|What you wrote}}</dt><dd>{{t:المسودة محفوظة حتى آخر حقل|Your draft is saved up to the last field}}</dd>
        <dt>{{t:الدفع|Payment}}</dt><dd>{{t:لم يُخصم أي مبلغ|Nothing was charged}}</dd>
        <dt>{{t:الملفات|Files}}</dt><dd>{{t:الملف الذي لم يكتمل رفعه يحتاج إلى رفع جديد|A file that was still uploading needs to be sent again}}</dd>
        <dt>{{t:رقم المرجع|Reference}}</dt><dd><span class="ak-id">ERR-7F3A-21</span></dd>
      </dl>
      <p class="body-sm ak-field__hint">{{t:إذا تكرر الخلل،|If it keeps happening,}} <a class="ak-link" href="#">{{t:أرسل لنا رقم المرجع|send us the reference}}</a></p>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
