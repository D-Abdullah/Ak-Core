<!-- @dsCard group="Templates" height=1632 subtitle="Sign-in: email and password, one-time code, and a new-password link that does not tell whether the account exists" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب تسجيل الدخول|Sign-in template}}</p>
<div class="ak-shell ak-acc" data-ak-platform="web" data-ak-component="TemplateSignIn" data-ak-variant="default">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="secondary" href="#" aria-current="page">{{t:تسجيل الدخول|Sign in}}</a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}">
    <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div>
    <nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist">
      <li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    </ul></nav>
    <div class="ak-drawer__footer"><a class="ak-btn" data-variant="secondary" data-full href="#" aria-current="page">{{t:تسجيل الدخول|Sign in}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
  </dialog>
  <main class="ak-shell__main" id="{{id:main}}" tabindex="-1">
    <div class="ak-acc__sign">
      <div class="ak-acc__signform">
        <h1 class="heading-xl">{{t:تسجيل الدخول|Sign in}}</h1>
        <div class="ak-acc__step" data-ak-step="password">
          <p class="ak-acc__lead body-md">{{t:لمتابعة طلباتك والردود عليها.|To follow your requests and their replies.}}</p>
          <div class="ak-alert body-sm" data-tone="danger" role="alert" data-ak-wrong hidden tabindex="-1">{{icon:alert-octagon}}<div class="ak-alert__body"><strong>{{t:البريد وكلمة المرور غير متطابقين|The email and password do not match}}</strong><p>{{t:يمكن المحاولة من جديد، أو طلب رابط لتعيين كلمة مرور جديدة.|Try again, or get a link to set a new password.}}</p></div><span></span></div>
          <form class="ak-form" data-ak-signin novalidate>
            <div class="ak-field"><label class="ak-field__label label" for="{{id:em}}">{{t:البريد الإلكتروني|Email}}</label><div class="ak-control"><input id="{{id:em}}" type="email" name="email" autocomplete="username" dir="ltr" required></div><p class="ak-field__error caption" id="{{id:eme}}" hidden>{{icon:alert-octagon}}<span>{{t:يلزم بريد مثل name@example.com|Enter an email like name@example.com}}</span></p></div>
            <div class="ak-field"><label class="ak-field__label label" for="{{id:pw}}">{{t:كلمة المرور|Password}}</label><div class="ak-control"><input id="{{id:pw}}" type="password" name="password" autocomplete="current-password" dir="ltr" required><button class="ak-control__action" type="button" data-ak-reveal aria-pressed="false" aria-label="{{t:إظهار كلمة المرور|Show password}}">{{icon:eye}}</button></div><p class="ak-field__error caption" id="{{id:pwe}}" hidden>{{icon:alert-octagon}}<span>{{t:كلمة المرور مطلوبة|Enter your password}}</span></p></div>
            <button type="button" class="ak-btn ak-acc__start" data-variant="link" data-ak-go="reset">{{t:نسيت كلمة المرور؟|Forgot your password?}}</button>
            <button type="submit" class="ak-btn" data-variant="primary" data-size="lg" data-full>{{t:تسجيل الدخول|Sign in}}</button>
          </form>
          <p class="ak-acc__sample caption">{{t:للتجربة: كلمة مرور من 8 أحرف أو أكثر تنقل إلى خطوة الرمز، والأقصر تُظهر الخطأ.|Sample: a password of 8 or more characters goes on to the code step; a shorter one shows the error.}}</p>
        </div>
        <div class="ak-acc__step" data-ak-step="code" hidden>
          <h2 class="heading-md" tabindex="-1" data-ak-focus>{{t:رمز التحقق|Enter the code}}</h2>
          <p class="body-md">{{t:أُرسل رمز من 6 أرقام إلى الجوال المسجّل في هذا الحساب.|We sent a 6-digit code to the phone on this account.}}</p>
          <form class="ak-form" data-ak-code novalidate>
            <div class="ak-field"><label class="ak-field__label label" for="{{id:cd}}">{{t:الرمز المكوّن من 6 أرقام|6-digit code}}</label><div class="ak-control"><input id="{{id:cd}}" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" dir="ltr" required></div><p class="ak-field__error caption" id="{{id:cde}}" hidden>{{icon:alert-octagon}}<span>{{t:الرمز غير صحيح أو انتهت مدته. يمكن طلب رمز جديد.|That code is wrong or has expired. You can ask for a new one.}}</span></p></div>
            <button type="submit" class="ak-btn" data-variant="primary" data-size="lg" data-full>{{t:تأكيد الرمز|Confirm code}}</button>
          </form>
          <div class="ak-cluster"><button type="button" class="ak-btn" data-variant="link" data-ak-resend>{{t:إرسال رمز جديد|Send a new code}}</button><button type="button" class="ak-btn ak-acc__start" data-variant="link" data-ak-go="password">{{t:العودة إلى تسجيل الدخول|Back to sign in}}</button></div>
          <p class="ak-inline caption" data-tone="success" role="status" data-ak-resent data-ak-text="{{t:أُرسل رمز جديد. الرمز السابق لم يعد صالحًا.|A new code is sent. The old one no longer works.}}"></p>
          <p class="ak-acc__sample caption">{{t:للتجربة: الرمز 000000 يُظهر الخطأ.|Sample: the code 000000 shows the error.}}</p>
        </div>
        <div class="ak-acc__step" data-ak-step="reset" hidden>
          <h2 class="heading-md" tabindex="-1" data-ak-focus>{{t:كلمة مرور جديدة|Set a new password}}</h2>
          <p class="body-md">{{t:يصل إلى البريد رابط لتعيين كلمة مرور جديدة.|We email you a link to set a new password.}}</p>
          <form class="ak-form" data-ak-reset novalidate>
            <div class="ak-field"><label class="ak-field__label label" for="{{id:re}}">{{t:البريد الإلكتروني|Email}}</label><div class="ak-control"><input id="{{id:re}}" type="email" name="email" autocomplete="username" dir="ltr" required></div><p class="ak-field__error caption" id="{{id:ree}}" hidden>{{icon:alert-octagon}}<span>{{t:يلزم بريد مثل name@example.com|Enter an email like name@example.com}}</span></p></div>
            <button type="submit" class="ak-btn" data-variant="primary" data-size="lg" data-full>{{t:إرسال الرابط|Send the link}}</button>
          </form>
          <button type="button" class="ak-btn ak-acc__start" data-variant="link" data-ak-go="password">{{t:العودة إلى تسجيل الدخول|Back to sign in}}</button>
        </div>
        <div class="ak-acc__step" data-ak-step="sent" hidden>
          <h2 class="heading-md" tabindex="-1" data-ak-focus>{{t:مراجعة صندوق البريد|Check your email}}</h2>
          <p class="body-md">{{t:إذا كان هذا البريد مسجّلًا لدينا، فسيصل إليه رابط خلال دقائق.|If an account uses this address, a link arrives within a few minutes.}}</p>
          <button type="button" class="ak-btn ak-acc__start" data-variant="link" data-ak-go="password">{{t:العودة إلى تسجيل الدخول|Back to sign in}}</button>
        </div>
        <div class="ak-acc__step" data-ak-step="done" hidden>
          <h2 class="heading-md" tabindex="-1" data-ak-focus>{{t:تم تسجيل الدخول|You are signed in}}</h2>
          <a class="ak-btn ak-acc__start" data-variant="primary" href="#">{{t:فتح طلباتي|Open my requests}}</a>
        </div>
      </div>
      <aside class="ak-acc__signside ak-night" data-theme="dark">
        <p class="ak-acc__claim display-lg">{{t:كل طلب في مكانه،|Each request in its place,}} <strong>{{t:وردّه معه.|with its reply.}}</strong></p>
        {{illustration:onboarding-follow}}
      </aside>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
// Sign-in: password, then a code, with a way to ask for a new password that never tells whether an account exists.
document.querySelectorAll('[data-ak-component="TemplateSignIn"]:not([data-ready])').forEach(function (root) {
  root.setAttribute('data-ready', '');
  var one = function (selector) { return root.querySelector(selector); };
  function mark(input, bad) {
    var box = input.closest('.ak-field'), error = box.querySelector('.ak-field__error'), hint = box.querySelector('.ak-field__hint');
    if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    input.parentElement.toggleAttribute('data-invalid', bad);
    error.hidden = !bad;
    var ids = [bad ? error.id : '', hint ? hint.id : ''].join(' ').trim();
    if (ids) input.setAttribute('aria-describedby', ids); else input.removeAttribute('aria-describedby');
    return !bad;
  }
  function checkAll(form) {
    var wrong = [].slice.call(form.querySelectorAll('input[required]')).filter(function (input) { return !mark(input, !input.validity.valid); });
    if (wrong.length) wrong[0].focus();
    return !wrong.length;
  }
  function step(name) {
    root.querySelectorAll('[data-ak-step]').forEach(function (part) { part.hidden = part.dataset.akStep !== name; });
    one('[data-ak-wrong]').hidden = true;
    var part = one('[data-ak-step="' + name + '"]');
    (part.querySelector('[data-ak-focus]') || part.querySelector('input')).focus();
  }
  root.addEventListener('click', function (e) {
    var go = e.target.closest('[data-ak-go]'), reveal = e.target.closest('[data-ak-reveal]');
    if (go) step(go.dataset.akGo);
    if (reveal) {
      var shown = reveal.getAttribute('aria-pressed') !== 'true';
      reveal.setAttribute('aria-pressed', String(shown)); reveal.parentElement.querySelector('input').type = shown ? 'text' : 'password';
    }
    if (e.target.closest('[data-ak-resend]')) {
      // The message about the old code no longer applies.
      var code = one('[data-ak-code] input'), note = one('[data-ak-resent]');
      code.value = ''; mark(code, false); note.textContent = note.dataset.akText;
    }
  });
  one('[data-ak-signin]').addEventListener('submit', function (e) {
    e.preventDefault();
    one('[data-ak-wrong]').hidden = true;
    if (!checkAll(e.target)) return;
    var password = e.target.elements.password;
    /* the same words for an unknown address and a wrong password; the email stays, the password is emptied */
    if (password.value.length < 8) { password.value = ''; one('[data-ak-wrong]').hidden = false; one('[data-ak-wrong]').focus(); return; }
    step('code');
  });
  one('[data-ak-code]').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = e.target.querySelector('input');
    if (!mark(input, !input.validity.valid || input.value === '000000')) { input.focus(); return; }
    step('done');
  });
  one('[data-ak-reset]').addEventListener('submit', function (e) { e.preventDefault(); if (checkAll(e.target)) step('sent'); });
});
</script>
