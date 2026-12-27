<!-- @dsCard group="Templates" height=1737 subtitle="The own profile: who you are, what the team sees with editing in place, and your open requests" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب الملف الشخصي|Profile template}}</p>
<div class="ak-shell ak-acc" data-ak-platform="web" data-ak-component="TemplateProfile" data-ak-variant="default">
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
      <nav class="ak-acc__nav body-md" aria-label="{{t:حسابي|My account}}"><ul class="ak-navlist"><li><a class="ak-navitem" href="#" aria-current="page">{{icon:user}}<span>{{t:الملف الشخصي|Profile}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:settings}}<span>{{t:الإعدادات|Settings}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:bell}}<span>{{t:الإشعارات|Notifications}}</span></a></li></ul></nav>
      <div class="ak-acc__body">
        <header class="ak-acc__id">
          <span class="ak-avatar heading-md" data-size="lg" aria-hidden="true">{{t:لح|LH}}</span>
          <div class="ak-acc__who"><h1 class="display-lg" data-ak-out="fullname">{{t:ليلى حسن|Layla Hassan}}</h1><p class="body-lg" data-ak-out="role">{{t:منسقة المستندات|Document coordinator}}</p></div>
          <button type="button" class="ak-btn" data-variant="secondary" data-ak-edit>{{icon:edit}}<span>{{t:تعديل الملف|Edit profile}}</span></button>
        </header>
        <p class="ak-inline body-sm" data-tone="success" role="status" data-ak-saved data-ak-text="{{t:تم حفظ الملف.|Profile saved.}}"></p>
        <div class="ak-acc__columns">
          <section class="ak-acc__block" aria-labelledby="{{id:f}}">
            <h2 class="heading-md" id="{{id:f}}">{{t:بيانات يراها الفريق|What your team sees}}</h2>
            <dl class="ak-dl body-md" data-ak-view><dt>{{t:البريد|Email}}</dt><dd><bdi dir="ltr" data-ak-out="email">layla@example.com</bdi></dd><dt>{{t:المشروع|Project}}</dt><dd>{{t:مشروع أطلس|Project Atlas}}</dd><dt>{{t:الوقت المحلي|Time zone}}</dt><dd><bdi dir="ltr">UTC+02:00</bdi></dd><dt>{{t:عضو منذ|Member since}}</dt><dd>{{date:2025-09-14}}</dd></dl>
            <form class="ak-form" data-ak-form novalidate hidden aria-labelledby="{{id:f}}">
              <div class="ak-field"><label class="ak-field__label label" for="{{id:nm}}">{{t:الاسم الكامل|Full name}}</label><div class="ak-control"><input id="{{id:nm}}" name="fullname" autocomplete="name" required value="{{t:ليلى حسن|Layla Hassan}}"></div><p class="ak-field__error caption" id="{{id:nme}}" hidden>{{icon:alert-octagon}}<span>{{t:الاسم مطلوب|Enter your name}}</span></p></div>
              <div class="ak-field"><label class="ak-field__label label" for="{{id:rl}}">{{t:الدور (اختياري)|Role (optional)}}</label><div class="ak-control"><input id="{{id:rl}}" name="role" autocomplete="organization-title" value="{{t:منسقة المستندات|Document coordinator}}"></div><p class="ak-field__error caption" id="{{id:rle}}" hidden>{{icon:alert-octagon}}<span>{{t:الدور أطول من اللازم.|That role is too long.}}</span></p></div>
              <div class="ak-field"><label class="ak-field__label label" for="{{id:em}}">{{t:البريد الإلكتروني|Email}}</label><div class="ak-control"><input id="{{id:em}}" type="email" name="email" autocomplete="email" dir="ltr" required value="layla@example.com"></div><p class="ak-field__error caption" id="{{id:eme}}" hidden>{{icon:alert-octagon}}<span>{{t:يلزم بريد مثل name@example.com|Enter an email like name@example.com}}</span></p></div>
              <div class="ak-form__actions"><button type="submit" class="ak-btn" data-variant="primary">{{t:حفظ الملف|Save profile}}</button><button type="button" class="ak-btn" data-variant="ghost" data-ak-cancel>{{t:إلغاء التعديل|Cancel}}</button></div>
            </form>
          </section>
          <section class="ak-acc__block" aria-labelledby="{{id:o}}">
            <h2 class="heading-md" id="{{id:o}}">{{t:طلباتك المفتوحة|Your open requests}}</h2>
            <ul class="ak-list">
              <li class="ak-list__item"><span class="ak-avatar caption" data-tone="neutral" aria-hidden="true">{{icon:list}}</span><a class="ak-list__text" href="#"><span class="body-md">{{t:تأكيد مخطط غرفة القراءة|Confirm the reading room floor plan}}</span><span class="caption">{{t:الطلب 1042 · الرد قبل 3 مارس|Request 1042 · Reply by 3 Mar}}</span><span><span class="ak-status caption" data-tone="warning" data-wrap>{{t:ينتظر معلومة|Waiting for a detail}}</span></span></a></li>
              <li class="ak-list__item"><span class="ak-avatar caption" data-tone="neutral" aria-hidden="true">{{icon:list}}</span><a class="ak-list__text" href="#"><span class="body-md">{{t:تحديث سياسة السجلات|Update the records policy}}</span><span class="caption">{{t:الطلب 1045 · الرد قبل 5 مارس|Request 1045 · Reply by 5 Mar}}</span><span><span class="ak-status caption" data-tone="neutral" data-wrap>{{t:وصل|Received}}</span></span></a></li>
            </ul>
            <a class="ak-link body-md" data-standalone href="#">{{t:عرض كل الطلبات|See all requests}}</a>
          </section>
        </div>
      </div>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
// Profile: the details are read, edited in place, and put back as they were on Cancel.
document.querySelectorAll('[data-ak-component="TemplateProfile"]:not([data-ready])').forEach(function (root) {
  root.setAttribute('data-ready', '');
  var one = function (selector) { return root.querySelector(selector); };
  var form = one('[data-ak-form]'), view = one('[data-ak-view]'), edit = one('[data-ak-edit]'), note = one('[data-ak-saved]');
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
  function editing(on) {
    form.hidden = !on; view.hidden = on; edit.hidden = on;
    if (on) { note.textContent = ''; form.elements.fullname.focus(); } else edit.focus();
  }
  edit.addEventListener('click', function () { editing(true); });
  one('[data-ak-cancel]').addEventListener('click', function () {
    form.reset();
    form.querySelectorAll('input').forEach(function (input) { mark(input, false); });
    editing(false);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.elements.fullname.value = form.elements.fullname.value.trim();
    if (!checkAll(form)) return;
    ['fullname', 'role', 'email'].forEach(function (key) {
      var input = form.elements[key];
      one('[data-ak-out="' + key + '"]').textContent = input.value;
      input.defaultValue = input.value;
    });
    editing(false);
    note.textContent = note.dataset.akText;
  });
});
</script>
