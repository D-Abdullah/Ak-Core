<!-- @dsCard group="Templates" height=1800 subtitle="The session ran out: what is kept, and sign in again on the same page" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب انتهاء الجلسة|Session expired template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateSessionExpired" data-ak-variant="default">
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
    <div class="ak-txn-again">
      <div class="ak-txn-head">
        <p><span class="ak-status caption" data-tone="warning">{{t:انتهت الجلسة|Signed out}}</span></p>
        <h1 class="heading-xl">{{t:انتهت جلستك، ومسودتك محفوظة|You were signed out. Your draft is here.}}</h1>
        <p class="body-lg">{{t:مرّت 30 دقيقة دون نشاط فأغلقنا الجلسة لحماية حسابك. بعد الدخول تعود إلى المكان نفسه.|After 30 quiet minutes we close the session to protect your account. Sign in and you are back where you were.}}</p>
        <p class="ak-inline body-sm" data-tone="success">{{icon:check-circle}}<span>{{t:«مراجعة التقرير السنوي»، حُفظت 10:42 ص|“Annual report review”, saved 10:42 AM}}</span></p>
      </div>
      <form id="{{id:f}}" novalidate data-txn-signin aria-label="{{t:الدخول من جديد|Sign in again}}">
        <div class="ak-field"><label class="ak-field__label label" for="{{id:u}}">{{t:البريد الإلكتروني|Email}}</label><div class="ak-control"><input id="{{id:u}}" name="email" type="email" dir="ltr" autocomplete="username" required value="layla@example.com"></div><p class="ak-field__error caption" id="{{id:ue}}" hidden>{{icon:alert-octagon}}<span>{{t:العنوان غير مكتمل. مثال: name@example.com|This address is not complete. Example: name@example.com}}</span></p></div>
        <div class="ak-field"><label class="ak-field__label label" for="{{id:p}}">{{t:كلمة المرور|Password}}</label><div class="ak-control"><input id="{{id:p}}" name="password" type="password" dir="ltr" autocomplete="current-password" required></div><p class="ak-field__error caption" id="{{id:pe}}" hidden>{{icon:alert-octagon}}<span>{{t:كلمة المرور فارغة.|Enter your password.}}</span></p></div>
        <button class="ak-btn" data-variant="primary" data-full type="submit">{{t:الدخول والعودة إلى المسودة|Sign in and go back to the draft}}</button>
        <p class="ak-inline caption" data-tone="success" role="status" data-txn-ok hidden>{{icon:check-circle}}<span>{{t:تم الدخول. نفتح المسودة الآن.|Signed in. Opening your draft.}}</span></p>
        <a class="ak-link body-sm" data-standalone href="#">{{t:نسيت كلمة المرور؟|Forgot your password?}}</a>
      </form>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
/* Names an empty or unfinished field under it on submit; what was typed stays. It sends nothing. */
document.querySelectorAll('[data-txn-signin]').forEach(function (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var wrong = Array.prototype.filter.call(form.querySelectorAll('input[required]'), function (input) {
      var bad = !input.value || !input.validity.valid, error = input.closest('.ak-field').querySelector('.ak-field__error');
      if (bad) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', error.id); }
      else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
      input.closest('.ak-control').toggleAttribute('data-invalid', bad);
      error.hidden = !bad;
      return bad;
    });
    form.querySelector('[data-txn-ok]').hidden = wrong.length > 0;
    if (wrong.length) wrong[0].focus();
  });
});
</script>
