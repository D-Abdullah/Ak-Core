<!-- @dsCard group="Templates" height=1623 subtitle="First setup in three steps that can each be left out, a profile that fills as you go, and a finished state with the next action" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب التجهيز الأول|Onboarding template}}</p>
<div class="ak-shell ak-acc" data-ak-platform="web" data-ak-component="TemplateOnboarding" data-ak-variant="default">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-iconbtn ak-topnav__keep" data-variant="ghost" href="#" aria-label="{{t:حسابي|My account}}" data-ak-account data-ak-named="{{t:حسابي: #name|My account: #name}}"><span class="ak-avatar" data-size="sm" data-tone="neutral" aria-hidden="true">{{icon:user}}</span></a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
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
    <div class="ak-acc__flow">
      <section class="ak-acc__task" aria-labelledby="{{id:h}}">
        <h1 class="heading-xl" id="{{id:h}}">{{t:تجهيز حسابك|Set up your account}}</h1>
        <div class="ak-progress" data-ak-bar><div class="ak-progress__head"><label class="label" for="{{id:pg}}" data-ak-count data-ak-1="{{t:الخطوة 1 من 3|Step 1 of 3}}" data-ak-2="{{t:الخطوة 2 من 3|Step 2 of 3}}" data-ak-3="{{t:الخطوة 3 من 3|Step 3 of 3}}">{{t:الخطوة 1 من 3|Step 1 of 3}}</label></div><progress id="{{id:pg}}" max="3" value="1">1/3</progress></div>
        <form class="ak-form" data-ak-step="1" novalidate>
          <h2 class="heading-md" tabindex="-1">{{t:الاسم والدور|Your name and role}}</h2>
          <p class="ak-acc__lead body-md">{{t:يظهر الاسم مع كل طلب، فيعرف الفريق من أرسله.|Your name goes on each request, so the team knows who sent it.}}</p>
          <div class="ak-field"><label class="ak-field__label label" for="{{id:nm}}">{{t:الاسم الكامل|Full name}}</label><div class="ak-control"><input id="{{id:nm}}" name="fullname" autocomplete="name" required></div><p class="ak-field__error caption" id="{{id:nme}}" hidden>{{icon:alert-octagon}}<span>{{t:يلزم اسم لحفظ الخطوة، ويمكن تخطيها.|Enter your name, or skip this step.}}</span></p></div>
          <div class="ak-field"><label class="ak-field__label label" for="{{id:rl}}">{{t:الدور (اختياري)|Role (optional)}}</label><div class="ak-control"><input id="{{id:rl}}" name="role" autocomplete="organization-title"></div><p class="ak-field__error caption" id="{{id:rle}}" hidden>{{icon:alert-octagon}}<span>{{t:الدور أطول من اللازم.|That role is too long.}}</span></p></div>
          <div class="ak-form__actions"><button type="submit" class="ak-btn" data-variant="primary">{{t:حفظ ومتابعة|Save and continue}}</button><button type="button" class="ak-btn" data-variant="ghost" data-ak-skip>{{t:تخطي الخطوة|Skip this step}}</button></div>
        </form>
        <form class="ak-form" data-ak-step="2" novalidate hidden>
          <h2 class="heading-md" tabindex="-1">{{t:المشروع الأقرب إليك|Your main project}}</h2>
          <p class="ak-acc__lead body-md">{{t:تظهر طلبات هذا المشروع أولًا.|Requests from this project show first.}}</p>
          <fieldset class="ak-fieldset" data-ak-pick><legend class="ak-sr-only">{{t:المشروع|Project}}</legend><div class="ak-choices__list">
            <div class="ak-choice"><label class="ak-check ak-choice__card"><input type="radio" name="{{id:pr}}" value="atlas" data-ak-label="{{t:مشروع أطلس|Project Atlas}}"><span class="ak-choice__body"><span class="ak-choice__title">{{t:مشروع أطلس|Project Atlas}}</span><span class="ak-check__hint caption">{{t:3 طلبات مفتوحة|3 open requests}}</span></span></label></div>
            <div class="ak-choice"><label class="ak-check ak-choice__card"><input type="radio" name="{{id:pr}}" value="cedar" data-ak-label="{{t:مشروع الأرز|Project Cedar}}"><span class="ak-choice__body"><span class="ak-choice__title">{{t:مشروع الأرز|Project Cedar}}</span><span class="ak-check__hint caption">{{t:طلب واحد مفتوح|1 open request}}</span></span></label></div>
          </div><p class="ak-field__error caption" id="{{id:pre}}" hidden>{{icon:alert-octagon}}<span>{{t:يلزم اختيار مشروع، أو تخطي الخطوة.|Choose a project, or skip this step.}}</span></p></fieldset>
          <div class="ak-form__actions"><button type="submit" class="ak-btn" data-variant="primary">{{t:حفظ ومتابعة|Save and continue}}</button><button type="button" class="ak-btn" data-variant="ghost" data-ak-skip>{{t:تخطي الخطوة|Skip this step}}</button><button type="button" class="ak-btn" data-variant="ghost" data-ak-back>{{icon:arrow-left}}<span>{{t:رجوع|Back}}</span></button></div>
        </form>
        <form class="ak-form" data-ak-step="3" novalidate hidden>
          <h2 class="heading-md" tabindex="-1">{{t:كيف يصلك خبر الرد؟|How should we tell you about replies?}}</h2>
          <p class="ak-acc__lead body-md">{{t:يمكن تغيير ذلك في أي وقت.|You can change this at any time.}}</p>
          <fieldset class="ak-fieldset" data-ak-pick><legend class="ak-sr-only">{{t:الإشعارات|Notifications}}</legend><div class="ak-choices__list">
            <div class="ak-choice"><label class="ak-check ak-choice__card"><input type="radio" name="{{id:nt}}" value="each" data-ak-label="{{t:بريد مع كل رد|An email for each reply}}" checked><span class="ak-choice__body"><span class="ak-choice__title">{{t:بريد مع كل رد|An email for each reply}}</span><span class="ak-check__hint caption">{{t:يصل الخبر في وقته|You hear at once}}</span></span></label></div>
            <div class="ak-choice"><label class="ak-check ak-choice__card"><input type="radio" name="{{id:nt}}" value="daily" data-ak-label="{{t:ملخص يومي|A daily summary}}"><span class="ak-choice__body"><span class="ak-choice__title">{{t:ملخص يومي|A daily summary}}</span><span class="ak-check__hint caption">{{t:رسالة واحدة كل صباح|One message each morning}}</span></span></label></div>
            <div class="ak-choice"><label class="ak-check ak-choice__card"><input type="radio" name="{{id:nt}}" value="app" data-ak-label="{{t:داخل المنتج فقط|Only in the product}}"><span class="ak-choice__body"><span class="ak-choice__title">{{t:داخل المنتج فقط|Only in the product}}</span><span class="ak-check__hint caption">{{t:لا رسائل بريد|No email}}</span></span></label></div>
          </div><p class="ak-field__error caption" id="{{id:nte}}" hidden>{{icon:alert-octagon}}<span>{{t:يلزم اختيار طريقة، أو تخطي الخطوة.|Choose one, or skip this step.}}</span></p></fieldset>
          <div class="ak-form__actions"><button type="submit" class="ak-btn" data-variant="primary">{{t:حفظ وإنهاء|Save and finish}}</button><button type="button" class="ak-btn" data-variant="ghost" data-ak-skip>{{t:تخطي الخطوة|Skip this step}}</button><button type="button" class="ak-btn" data-variant="ghost" data-ak-back>{{icon:arrow-left}}<span>{{t:رجوع|Back}}</span></button></div>
        </form>
        <div class="ak-acc__finish" data-ak-step="4" data-ak-signature="onboarding-complete" hidden>
          {{illustration:onboarding-answer}}
          <h2 class="heading-xl" tabindex="-1">{{t:حسابك جاهز|Your account is ready}}</h2>
          <p class="body-lg">{{t:يمكنك الآن إرسال أول طلب ومتابعة الرد عليه.|You can now send your first request and follow its reply.}}</p>
          <div class="ak-cluster"><a class="ak-btn" data-variant="primary" data-size="lg" href="#">{{t:بدء أول طلب|Start your first request}}</a><a class="ak-link body-md" data-standalone href="#">{{t:الانتقال إلى الرئيسية|Go to home}}</a></div>
        </div>
      </section>
      <aside class="ak-summary body-sm" aria-labelledby="{{id:s}}">
        <h2 class="heading-sm" id="{{id:s}}">{{t:ملفك حتى الآن|Your profile so far}}</h2>
        <dl class="ak-dl" data-ak-summary data-ak-later="{{t:لاحقًا من الإعدادات|Later, in Settings}}"><dt>{{t:الاسم|Name}}</dt><dd data-ak-out="fullname">{{t:لم يُحدد|Not set}}</dd><dt>{{t:الدور|Role}}</dt><dd data-ak-out="role">{{t:لم يُحدد|Not set}}</dd><dt>{{t:المشروع|Project}}</dt><dd data-ak-out="project">{{t:لم يُحدد|Not set}}</dd><dt>{{t:خبر الرد|Replies}}</dt><dd data-ak-out="notice">{{t:لم يُحدد|Not set}}</dd></dl>
      </aside>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
// Account setup: three steps that can each be left out, with a summary of what was saved beside them.
document.querySelectorAll('[data-ak-component="TemplateOnboarding"]:not([data-ready])').forEach(function (root) {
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
    var wrong = [].slice.call(form.querySelectorAll('input[required]')).filter(function (input) { input.value = input.value.trim(); return !mark(input, !input.validity.valid); });
    if (wrong.length) wrong[0].focus();
    return !wrong.length;
  }
  var at = 1;
  var notSet = one('[data-ak-out]').textContent;
  // Until a name is saved the avatar is a neutral figure. A saved name gives its initials: two in Latin script, one in Arabic,
  // because Arabic letters join and two initials would read as a word.
  function showName(name) {
    var link = one('[data-ak-account]'), avatar = link.querySelector('.ak-avatar');
    var words = name.split(/\s+/), first = Array.from(words[0])[0], last = words.length > 1 ? Array.from(words[words.length - 1])[0] : '';
    avatar.textContent = /\p{Script=Arabic}/u.test(first) ? first : (first + last).toUpperCase();
    avatar.removeAttribute('data-tone');
    link.setAttribute('aria-label', link.dataset.akNamed.replace('#name', function () { return name; }));
  }
  function step(next) {
    at = next;
    root.querySelectorAll('[data-ak-step]').forEach(function (part) { part.hidden = +part.dataset.akStep !== next; });
    one('[data-ak-bar]').hidden = next > 3;
    if (next <= 3) { var count = one('[data-ak-count]'); count.textContent = count.getAttribute('data-ak-' + next); one('progress').value = next; }
    else {
      var later = one('[data-ak-summary]').dataset.akLater;
      root.querySelectorAll('[data-ak-out]').forEach(function (cell) { if (!cell.hasAttribute('data-ak-set')) cell.textContent = later; });
    }
    one('[data-ak-step="' + next + '"] h2').focus();
  }
  function keep(key, value) {
    var cell = one('[data-ak-out="' + key + '"]');
    cell.textContent = value || notSet;
    cell.toggleAttribute('data-ak-set', !!value);
  }
  function save(form) {
    if (at === 1) {
      if (!checkAll(form)) return;
      var name = form.elements.fullname.value.trim();
      keep('fullname', name); keep('role', form.elements.role.value.trim()); showName(name);
    } else {
      var group = form.querySelector('[data-ak-pick]'), picked = group.querySelector('input:checked'), error = group.querySelector('.ak-field__error');
      error.hidden = !!picked;
      if (picked) { group.removeAttribute('aria-invalid'); group.removeAttribute('aria-describedby'); }
      else { group.setAttribute('aria-invalid', 'true'); group.setAttribute('aria-describedby', error.id); group.querySelector('input').focus(); return; }
      keep(at === 2 ? 'project' : 'notice', picked.dataset.akLabel);
    }
    step(at + 1);
  }
  root.querySelectorAll('form[data-ak-step]').forEach(function (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); save(form); });
  });
  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-ak-skip]')) step(at + 1);
    if (e.target.closest('[data-ak-back]')) step(at - 1);
  });
});
</script>
