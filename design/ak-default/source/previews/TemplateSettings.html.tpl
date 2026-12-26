<!-- @dsCard group="Templates" height=2843 subtitle="Account settings in groups that are saved one by one with a clear result, and sign-out and account deletion that ask first" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب الإعدادات|Settings template}}</p>
<div class="ak-shell ak-acc" data-ak-platform="web" data-ak-component="TemplateSettings" data-ak-variant="default">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-iconbtn ak-topnav__keep" data-variant="ghost" href="#" aria-label="{{t:حسابي: ليلى حسن|My account: Layla Hassan}}"><span class="ak-avatar" data-size="sm" aria-hidden="true">{{t:لح|LH}}</span></a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}">
    <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div>
    <nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist">
      <li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    </ul></nav>
    <div class="ak-drawer__footer"><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
  </dialog>
  <main class="ak-shell__main" id="{{id:main}}" tabindex="-1">
    <div class="ak-acc__page">
      <nav class="ak-acc__nav body-md" aria-label="{{t:حسابي|My account}}"><ul class="ak-navlist"><li><a class="ak-navitem" href="#">{{icon:user}}<span>{{t:الملف الشخصي|Profile}}</span></a></li><li><a class="ak-navitem" href="#" aria-current="page">{{icon:settings}}<span>{{t:الإعدادات|Settings}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:bell}}<span>{{t:الإشعارات|Notifications}}</span></a></li></ul></nav>
      <div class="ak-acc__body">
        <h1 class="heading-xl">{{t:الإعدادات|Settings}}</h1>
        <section class="ak-acc__group" aria-labelledby="{{id:g1}}">
          <div class="ak-acc__about"><h2 class="heading-md" id="{{id:g1}}">{{t:بيانات التواصل|Contact details}}</h2><p class="body-sm">{{t:عليها تصل الردود على طلباتك.|Replies to your requests arrive here.}}</p></div>
          <form class="ak-form" data-ak-save novalidate>
            <div class="ak-field"><label class="ak-field__label label" for="{{id:em}}">{{t:البريد الإلكتروني|Email}}</label><div class="ak-control"><input id="{{id:em}}" type="email" name="email" autocomplete="email" dir="ltr" required value="layla@example.com"></div><p class="ak-field__error caption" id="{{id:eme}}" hidden>{{icon:alert-octagon}}<span>{{t:يلزم بريد مثل name@example.com|Enter an email like name@example.com}}</span></p></div>
            <div class="ak-field"><label class="ak-field__label label" for="{{id:ph}}">{{t:الجوال (اختياري)|Mobile (optional)}}</label><div class="ak-control"><input id="{{id:ph}}" type="tel" name="phone" autocomplete="tel" dir="ltr" value="+00 000 000 0000" pattern="\+?( *[0-9]){8,} *"></div><p class="ak-field__error caption" id="{{id:phe}}" hidden>{{icon:alert-octagon}}<span>{{t:يلزم 8 أرقام على الأقل، مع رمز البلد|Enter at least 8 digits, with the country code}}</span></p></div>
            <p class="ak-acc__sample caption">{{t:للتجربة: البريد fail@example.com يُظهر تعذّر الحفظ.|Sample: the email fail@example.com shows a failed save.}}</p>
            <div class="ak-alert body-sm" data-tone="danger" role="alert" data-ak-failed hidden>{{icon:alert-octagon}}<div class="ak-alert__body"><strong>{{t:تعذّر حفظ التغييرات|Changes not saved}}</strong><p>{{t:انقطع الاتصال. القيم المكتوبة ما زالت هنا، ويمكن الحفظ من جديد.|The connection dropped. Your values are still here; save again.}}</p></div><span></span></div>
            <div class="ak-form__actions"><button type="submit" class="ak-btn" data-variant="secondary">{{t:حفظ التغييرات|Save changes}}</button><p class="ak-inline caption" data-tone="neutral" role="status" data-ak-state-line></p></div>
          </form>
        </section>
        <section class="ak-acc__group" aria-labelledby="{{id:g2}}">
          <div class="ak-acc__about"><h2 class="heading-md" id="{{id:g2}}">{{t:اللغة والوقت|Language and time}}</h2><p class="body-sm">{{t:تظهر بها المواعيد والتواريخ.|Dates and times are shown this way.}}</p></div>
          <form class="ak-form" data-ak-save novalidate>
            <div class="ak-field"><label class="ak-field__label label" for="{{id:lg}}">{{t:لغة الواجهة|Interface language}}</label><div class="ak-control" data-select><select id="{{id:lg}}" name="language" autocomplete="off"><option>{{t:العربية|English}}</option><option>{{t:English|العربية}}</option></select>{{icon:chevron-down}}</div></div>
            <div class="ak-field"><label class="ak-field__label label" for="{{id:tz}}">{{t:المنطقة الزمنية|Time zone}}</label><div class="ak-control" data-select><select id="{{id:tz}}" name="zone" autocomplete="off"><option>UTC+02:00</option><option>UTC+00:00</option><option>UTC+04:00</option></select>{{icon:chevron-down}}</div></div>
            <div class="ak-alert body-sm" data-tone="danger" role="alert" data-ak-failed hidden>{{icon:alert-octagon}}<div class="ak-alert__body"><strong>{{t:تعذّر حفظ التغييرات|Changes not saved}}</strong><p>{{t:انقطع الاتصال. القيم المكتوبة ما زالت هنا، ويمكن الحفظ من جديد.|The connection dropped. Your values are still here; save again.}}</p></div><span></span></div>
            <div class="ak-form__actions"><button type="submit" class="ak-btn" data-variant="secondary">{{t:حفظ التغييرات|Save changes}}</button><p class="ak-inline caption" data-tone="neutral" role="status" data-ak-state-line></p></div>
          </form>
        </section>
        <section class="ak-acc__group" aria-labelledby="{{id:g3}}">
          <div class="ak-acc__about"><h2 class="heading-md" id="{{id:g3}}">{{t:الإشعارات|Notifications}}</h2><p class="body-sm">{{t:ما يصل إلى البريد.|What reaches your inbox.}}</p></div>
          <form class="ak-form" data-ak-save novalidate>
            <div class="ak-acc__switches"><button type="button" class="ak-switch body-md" role="switch" aria-checked="true"><span class="ak-switch__track"><span class="ak-switch__thumb"></span></span><span class="ak-check__text"><span>{{t:بريد مع كل رد|An email for each reply}}</span><span class="ak-check__hint caption">{{t:يصل فور وصول الرد|Sent as soon as a reply arrives}}</span></span></button><button type="button" class="ak-switch body-md" role="switch" aria-checked="false"><span class="ak-switch__track"><span class="ak-switch__thumb"></span></span><span class="ak-check__text"><span>{{t:ملخص يومي|A daily summary}}</span><span class="ak-check__hint caption">{{t:رسالة واحدة كل صباح|One message each morning}}</span></span></button></div>
            <div class="ak-alert body-sm" data-tone="danger" role="alert" data-ak-failed hidden>{{icon:alert-octagon}}<div class="ak-alert__body"><strong>{{t:تعذّر حفظ التغييرات|Changes not saved}}</strong><p>{{t:انقطع الاتصال. القيم المكتوبة ما زالت هنا، ويمكن الحفظ من جديد.|The connection dropped. Your values are still here; save again.}}</p></div><span></span></div>
            <div class="ak-form__actions"><button type="submit" class="ak-btn" data-variant="secondary">{{t:حفظ التغييرات|Save changes}}</button><p class="ak-inline caption" data-tone="neutral" role="status" data-ak-state-line></p></div>
          </form>
        </section>
        <section class="ak-acc__group" aria-labelledby="{{id:g4}}">
          <div class="ak-acc__about"><h2 class="heading-md" id="{{id:g4}}">{{t:الخروج والحذف|Signing out and deleting}}</h2><p class="body-sm">{{t:لكل منهما تأكيد قبل التنفيذ.|Both ask you first.}}</p></div>
          <div class="ak-acc__leave">
            <div class="ak-acc__row"><p class="body-md">{{t:الخروج من هذا الجهاز. يبقى الحساب كما هو.|Leave this device. Your account stays as it is.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-ask="{{id:so}}">{{t:تسجيل الخروج|Sign out}}</button></div>
            <div class="ak-acc__row"><p class="body-md">{{t:حذف الملف والمسودات والإعدادات نهائيًا.|Delete your profile, drafts and settings for good.}}</p><button type="button" class="ak-btn" data-variant="destructive" data-ak-ask="{{id:del}}">{{t:حذف الحساب|Delete account}}</button></div>
            <p class="ak-inline body-sm" data-tone="neutral" role="status" data-ak-left></p>
          </div>
        </section>
      </div>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
  <dialog class="ak-dialog" data-size="sm" role="alertdialog" id="{{id:so}}" aria-labelledby="{{id:sot}}" aria-describedby="{{id:sod}}" data-ak-done="{{t:تم تسجيل الخروج من هذا الجهاز.|You are signed out on this device.}}">
    <div class="ak-dialog__header"><h2 class="heading-md" id="{{id:sot}}">{{t:تسجيل الخروج؟|Sign out?}}</h2></div>
    <div class="ak-dialog__body"><p class="body-md" id="{{id:sod}}">{{t:تغييرات هذه الصفحة غير المحفوظة تُفقد. يبقى الحساب كما هو.|Unsaved changes on this page are lost. Your account stays as it is.}}</p></div>
    <div class="ak-dialog__footer"><button type="button" class="ak-btn" data-variant="destructive" data-ak-close="yes">{{t:تسجيل الخروج|Sign out}}</button><button type="button" class="ak-btn" data-variant="secondary" data-ak-close="no" autofocus>{{t:البقاء|Stay signed in}}</button></div>
  </dialog>
  <dialog class="ak-dialog" data-size="sm" role="alertdialog" id="{{id:del}}" aria-labelledby="{{id:delt}}" aria-describedby="{{id:deld}}" data-ak-done="{{t:حُذف الحساب. هذا عرض تجريبي ولم يُحذف شيء.|Account deleted. This is a sample, so nothing was removed.}}">
    <div class="ak-dialog__header"><h2 class="heading-md" id="{{id:delt}}">{{t:حذف الحساب؟|Delete your account?}}</h2></div>
    <div class="ak-dialog__body"><p class="body-md" id="{{id:deld}}">{{t:يُحذف الملف الشخصي ومسودتان وإعدادات الإشعارات. تبقى الطلبات المرسلة لدى الفريق دون اسمك. لا يمكن التراجع.|Your profile, 2 drafts and your notification settings are deleted. Requests you sent stay with the team without your name. This cannot be undone.}}</p></div>
    <div class="ak-dialog__footer"><button type="button" class="ak-btn" data-variant="destructive" data-ak-close="yes">{{t:حذف الحساب|Delete account}}</button><button type="button" class="ak-btn" data-variant="secondary" data-ak-close="no" autofocus>{{t:الاحتفاظ بالحساب|Keep account}}</button></div>
  </dialog>
<span hidden data-ak-words="{'dirty':'{{t:تغييرات غير محفوظة|Not saved yet}}','saving':'{{t:جارٍ الحفظ…|Saving…}}','saved':'{{t:تم الحفظ|Saved}}'}"></span>
</div>
<!--/PANEL-->
<script>
// Settings: each group is saved on its own and says whether it holds changes, was saved or failed; signing out and deleting ask first.
document.querySelectorAll('[data-ak-component="TemplateSettings"]:not([data-ready])').forEach(function (root) {
  root.setAttribute('data-ready', '');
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
  var words = JSON.parse(root.querySelector('[data-ak-words]').getAttribute('data-ak-words').replace(/'/g, '"'));
  function say(form, tone, text) { var line = form.querySelector('[data-ak-state-line]'); line.dataset.tone = tone; line.textContent = text; }
  root.querySelectorAll('form[data-ak-save]').forEach(function (form) {
    var values = function () { return [].slice.call(form.querySelectorAll('input, select, [role="switch"]')).map(function (c) { return c.matches('[role="switch"]') ? c.getAttribute('aria-checked') : c.value; }).join('|'); };
    var saved = values(), timer;
    var changed = function () {
      clearTimeout(timer); form.querySelector('[data-ak-failed]').hidden = true;
      say(form, 'warning', values() === saved ? '' : words.dirty);
    };
    form.addEventListener('input', changed);
    form.addEventListener('change', changed);
    form.addEventListener('click', function (e) {
      var toggle = e.target.closest('[role="switch"]');
      if (!toggle) return;
      toggle.setAttribute('aria-checked', toggle.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); changed();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var wrong = [].slice.call(form.querySelectorAll('.ak-field__error')).map(function (error) { return error.closest('.ak-field').querySelector('input'); }).filter(function (input) { return !mark(input, !input.validity.valid); });
      if (wrong.length) { wrong[0].focus(); return; }
      var sent = values(), fails = form.elements.email && form.elements.email.value === 'fail@example.com';
      form.querySelector('[data-ak-failed]').hidden = true;
      say(form, 'neutral', words.saving);
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (fails) { say(form, 'neutral', ''); form.querySelector('[data-ak-failed]').hidden = false; return; }
        saved = sent; say(form, 'success', words.saved);
      }, 400);
    });
  });
  root.addEventListener('click', function (e) {
    var ask = e.target.closest('[data-ak-ask]'), close = e.target.closest('[data-ak-close]');
    if (ask) document.getElementById(ask.dataset.akAsk).showModal();
    if (close) {
      var box = close.closest('dialog');
      box.close();
      if (close.dataset.akClose === 'yes') root.querySelector('[data-ak-left]').textContent = box.dataset.akDone;
    }
  });
});
</script>
