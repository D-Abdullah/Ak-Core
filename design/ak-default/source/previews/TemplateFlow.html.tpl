<!-- @dsCard group="Templates" height=1300 subtitle="A request in four steps that works: what you need, files, a review with a way to change each answer, and the confirmation with the request number; back keeps what was typed" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب الخطوات|Step flow template}}</p>
<div class="ak-shell ak-wrk" data-ak-platform="web" data-ak-component="TemplateFlow" data-ak-variant="review">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#" aria-current="page">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" hreflang="{{t:en|ar}}" lang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="secondary" href="#">{{t:تواصل معنا|Contact us}}</a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}"><div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div><nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist"><li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li><li><a class="ak-navitem" href="#" aria-current="page">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li></ul></nav><div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#">{{t:تواصل معنا|Contact us}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div></dialog>
  <main class="ak-shell__main" id="{{id:main}}" tabindex="-1">
    <nav class="ak-breadcrumbs caption" aria-label="{{t:مسار التنقل|Breadcrumb}}"><ol><li><a href="#">{{t:المشاريع|Projects}}</a></li><li><a href="#">{{t:مشروع أطلس|Project Atlas}}</a></li><li><span aria-current="page">{{t:ابدأ طلبًا|Start a request}}</span></li></ol></nav>
    <div class="ak-wrk-head"><h1 class="heading-lg">{{t:ابدأ طلبًا|Start a request}}</h1><p class="caption ak-wrk-head__sub" data-count data-text="{{t:الخطوة # من 4|Step # of 4}}">{{t:الخطوة 3 من 4|Step 3 of 4}}</p><ol class="ak-steps caption" aria-label="{{t:خطوات الطلب|Request steps}}"><li class="ak-step" data-state="complete"><span class="ak-step__label"><span data-done>{{icon:check-circle}}</span><span data-todo hidden>{{icon:file}}</span><span>{{t:الطلب|Request}}</span></span></li><li class="ak-step" data-state="complete"><span class="ak-step__label"><span data-done>{{icon:check-circle}}</span><span data-todo hidden>{{icon:upload}}</span><span>{{t:الملفات|Files}}</span></span></li><li class="ak-step" aria-current="step"><span class="ak-step__label"><span data-done hidden>{{icon:check-circle}}</span><span data-todo>{{icon:eye}}</span><span>{{t:المراجعة|Review}}</span></span></li><li class="ak-step" data-state="upcoming"><span class="ak-step__label"><span data-done hidden>{{icon:check-circle}}</span><span data-todo>{{icon:send}}</span><span>{{t:الإرسال|Sent}}</span></span></li></ol></div>
    <div class="ak-split">
      <form class="ak-wrk-col" novalidate>
        <div class="ak-errsum body-sm" role="alert" tabindex="-1" hidden><strong>{{t:بقي شيء واحد قبل المتابعة|One thing is left before you go on}}</strong><ul><li><a href="#{{id:what}}"></a></li></ul></div>
        <div class="ak-wrk-step" data-step="1" hidden><h2 class="heading-md" tabindex="-1">{{t:ما الذي تحتاجه؟|What do you need?}}</h2><div class="ak-field"><label class="ak-field__label label" for="{{id:what}}">{{t:الطلب في سطر واحد|Your request in one line}}</label><div class="ak-control"><input id="{{id:what}}" name="what" autocomplete="off" required value="{{t:إضافة مقبسَي كهرباء قرب طاولات القراءة|Add two power sockets by the reading tables}}"></div><p class="ak-field__error caption" id="{{id:whate}}" hidden>{{icon:alert-octagon}}<span>{{t:اكتب ما تحتاجه، ولو في بضع كلمات.|Write what you need, even in a few words.}}</span></p></div><div class="ak-field"><label class="ak-field__label label" for="{{id:more}}">{{t:تفاصيل أخرى (اختياري)|Anything else? (optional)}}</label><div class="ak-control" data-multiline><textarea id="{{id:more}}" name="more" rows="3">{{t:الطلاب يعملون على الحواسيب عند النافذة.|Students work on laptops by the window.}}</textarea></div></div><div class="ak-form__actions"><button type="submit" class="ak-btn" data-variant="primary">{{t:تابع إلى الملفات|Continue to files}}</button></div></div>
        <div class="ak-wrk-step" data-step="2" hidden><h2 class="heading-md" tabindex="-1">{{t:أرفق ما يساعدنا|Add what helps us}}</h2><div class="ak-field"><span class="ak-field__label label" id="{{id:fl}}">{{t:الملفات (اختياري)|Files (optional)}}</span><div class="ak-dropzone body-sm">{{icon:upload}}<p><label class="ak-link" for="{{id:f}}">{{t:اختر ملفات من جهازك|Choose files from your device}}</label></p><p class="caption">{{t:صور أو PDF، حتى 10 ميجابايت للملف|Pictures or PDF, up to 10 MB each}}</p><input id="{{id:f}}" class="ak-sr-only" type="file" accept="image/*,application/pdf" multiple aria-labelledby="{{id:fl}}"></div><ul class="ak-files body-sm" aria-label="{{t:الملفات المختارة|Selected files}}"><li class="ak-file" data-state="done">{{icon:check-circle}}<div class="ak-file__name"><p dir="auto" data-file>{{t:رسم-طاولات-القراءة.jpg|reading-tables-sketch.jpg}}</p><p class="caption">{{t:1.2 ميجابايت|1.2 MB}}</p></div><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-remove aria-label="{{t:احذف|Remove}} {{t:رسم-طاولات-القراءة.jpg|reading-tables-sketch.jpg}}">{{icon:trash}}</button></li><li class="ak-file" data-state="done">{{icon:check-circle}}<div class="ak-file__name"><p dir="auto" data-file>{{t:مواضع-المقابس.pdf|socket-positions.pdf}}</p><p class="caption">{{t:240 كيلوبايت|240 KB}}</p></div><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-remove aria-label="{{t:احذف|Remove}} {{t:مواضع-المقابس.pdf|socket-positions.pdf}}">{{icon:trash}}</button></li></ul><div role="alert" data-refused data-kind="{{t:لم يُضف #: نقبل الصور وملفات PDF فقط.|# was not added: only pictures and PDF files are accepted.}}" data-big="{{t:لم يُضف #: حجمه أكبر من 10 ميجابايت.|# was not added: it is larger than 10 MB.}}"></div></div><div class="ak-form__actions"><button type="button" class="ak-btn" data-variant="ghost" data-go="1">{{icon:arrow-left}}<span>{{t:رجوع|Back}}</span></button><button type="submit" class="ak-btn" data-variant="primary">{{t:تابع إلى المراجعة|Continue to review}}</button></div></div>
        <div class="ak-wrk-step" data-step="3"><h2 class="heading-md" tabindex="-1">{{t:راجع ثم أرسل|Check it, then send}}</h2><dl class="ak-dl body-sm"><dt>{{t:الطلب|Request}}</dt><dd class="ak-wrk-answer"><span data-out="what">{{t:إضافة مقبسَي كهرباء قرب طاولات القراءة|Add two power sockets by the reading tables}}</span><button type="button" class="ak-btn" data-variant="ghost" data-size="sm" data-go="1" aria-label="{{t:عدّل الطلب|Change the request}}">{{t:عدّل|Change}}</button></dd><dt>{{t:تفاصيل أخرى|Details}}</dt><dd class="ak-wrk-answer"><span data-out="more" data-none="{{t:لم تُضف تفاصيل|No details added}}">{{t:الطلاب يعملون على الحواسيب عند النافذة.|Students work on laptops by the window.}}</span><button type="button" class="ak-btn" data-variant="ghost" data-size="sm" data-go="1" aria-label="{{t:عدّل التفاصيل|Change the details}}">{{t:عدّل|Change}}</button></dd><dt>{{t:الملفات|Files}}</dt><dd class="ak-wrk-answer"><span data-out="files" data-none="{{t:لا ملفات|No files}}" data-join="{{t:، |, }}">{{t:رسم-طاولات-القراءة.jpg|reading-tables-sketch.jpg}}{{t:، |, }}{{t:مواضع-المقابس.pdf|socket-positions.pdf}}</span><button type="button" class="ak-btn" data-variant="ghost" data-size="sm" data-go="2" aria-label="{{t:عدّل الملفات|Change the files}}">{{t:عدّل|Change}}</button></dd></dl><fieldset class="ak-fieldset"><legend class="label">{{t:أين يصلك الرد؟|Where should the answer reach you?}}</legend><label class="ak-check body-md"><input type="radio" name="{{id:p}}" checked><span>{{t:في بريدك الإلكتروني|By email}}</span></label><label class="ak-check body-md"><input type="radio" name="{{id:p}}"><span>{{t:في محادثة الطلب|In the request’s conversation}}</span></label></fieldset><div class="ak-field"><label class="ak-check body-sm"><input type="checkbox" id="{{id:ok}}" required><span>{{t:راجعت ما كتبت، وهو صحيح|I have checked this and it is right}}</span></label><p class="ak-field__error caption" id="{{id:oke}}" hidden>{{icon:alert-octagon}}<span>{{t:ضع العلامة بعد أن تراجع ما كتبت.|Tick the box once you have checked it.}}</span></p></div><div class="ak-form__actions"><button type="button" class="ak-btn" data-variant="ghost" data-go="2">{{icon:arrow-left}}<span>{{t:رجوع|Back}}</span></button><button type="submit" class="ak-btn" data-variant="primary">{{icon:send}}<span>{{t:أرسل الطلب|Send request}}</span></button></div></div>
        <template data-refused-model><p class="ak-field__error caption">{{icon:alert-octagon}}<span></span></p></template><template data-file-model>{{icon:check-circle}}<button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-remove data-label="{{t:احذف|Remove}}">{{icon:trash}}</button></template>
      </form>
      <section class="ak-summary body-sm" aria-labelledby="{{id:s}}"><h2 class="heading-sm" id="{{id:s}}">{{t:بعد الإرسال|After you send it}}</h2><div class="ak-summary__row"><span>{{t:يستلمه|Goes to}}</span><span>{{t:عمر نبيل|Omar Nabil}}</span></div><div class="ak-summary__row"><span>{{t:المشروع|Project}}</span><span>{{t:مشروع أطلس|Project Atlas}}</span></div><div class="ak-summary__total"><span>{{t:الرد خلال|Answer within}}</span><span>{{t:يومَي عمل|2 working days}}</span></div><p class="caption ak-field__hint">{{t:لا يُرسل شيء قبل أن تضغط «أرسل الطلب».|Nothing is sent until you press “Send request”.}}</p></section>
    </div>
    <div class="ak-state" data-tone="success" data-sent hidden><span class="ak-state__art" aria-hidden="true">{{icon:check-circle}}</span><h2 class="heading-md" tabindex="-1">{{t:وصل طلبك إلى عمر|Omar has your request}}</h2><p class="body-sm">{{t:رقمه <span class="ak-id">1046</span>. تجد الرد خلال يومَي عمل.|It is request <span class="ak-id">1046</span>. Expect an answer within 2 working days.}}</p><div class="ak-state__actions"><a class="ak-btn" data-variant="primary" href="#">{{t:افتح الطلب 1046|Open request 1046}}</a><a class="ak-btn" data-variant="secondary" href="#">{{t:العودة إلى المشاريع|Back to Projects}}</a></div></div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
/* Step flow: shows one step at a time, keeps what was typed, checks files and sends only after the review is ticked. It sends nothing. */
document.querySelectorAll('[data-ak-component="TemplateFlow"]').forEach(function (page) {
  var form = page.querySelector('form'), summary = form.querySelector('.ak-errsum'), link = summary.querySelector('a');
  var count = page.querySelector('[data-count]'), marks = page.querySelectorAll('.ak-step'), current = 3;
  var files = form.querySelector('.ak-files'), pick = form.querySelector('input[type="file"]'), model = form.querySelector('[data-file-model]');
  var box = form.querySelector('input[type="checkbox"]');
  function mark(field, bad) {
    var error = field.closest('.ak-field').querySelector('.ak-field__error');
    error.hidden = !bad;
    if (bad) { field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', error.id); }
    else { field.removeAttribute('aria-invalid'); field.removeAttribute('aria-describedby'); summary.hidden = true; }
  }
  function marker(n) {
    marks.forEach(function (li, i) {
      var done = i + 1 < n;
      if (i + 1 === n) { li.setAttribute('aria-current', 'step'); li.removeAttribute('data-state'); }
      else { li.removeAttribute('aria-current'); li.dataset.state = done ? 'complete' : 'upcoming'; }
      li.querySelector('[data-done]').hidden = !done; li.querySelector('[data-todo]').hidden = done;
    });
    count.textContent = count.dataset.text.replace('#', n);
  }
  // The review shows what is in the fields now, so a change made in an earlier step is never stale.
  function review() {
    var more = form.querySelector('[data-out="more"]');
    form.querySelector('[data-out="what"]').textContent = form.elements.what.value.trim();
    more.textContent = form.elements.more.value.trim() || more.dataset.none;
    var names = Array.from(files.querySelectorAll('[data-file]'), function (p) { return p.textContent; });
    var out = form.querySelector('[data-out="files"]');
    out.textContent = names.join(out.dataset.join) || out.dataset.none;
  }
  function show(n) {
    current = n; summary.hidden = true;
    form.querySelectorAll('[data-step]').forEach(function (s) { s.hidden = +s.dataset.step !== n; });
    marker(n);
    if (n === 3) review();
    form.querySelector('[data-step="' + n + '"] h2').focus();
  }
  form.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]'), remove = e.target.closest('[data-remove]');
    if (go) show(+go.dataset.go);
    if (remove) { remove.closest('li').remove(); box.checked = false; (files.querySelector('[data-remove]') || pick).focus(); }
  });
  // The kind must be right by name and by type, so a renamed file does not pass.
  function refusal(file) {
    var picture = /\.(jpe?g|png|gif|webp|heic)$/i.test(file.name) && file.type.indexOf('image/') === 0;
    var pdf = /\.pdf$/i.test(file.name) && file.type === 'application/pdf';
    if (!picture && !pdf) return 'kind';
    return file.size > 10 * 1024 * 1024 ? 'big' : '';
  }
  function refuse(list, file, why) {
    var line = form.querySelector('[data-refused-model]').content.firstElementChild.cloneNode(true);
    var parts = list.dataset[why].split('#'), name = document.createElement('bdi');
    name.textContent = file.name;
    line.querySelector('span').append(parts[0], name, parts[1]);
    list.appendChild(line);
  }
  pick.addEventListener('change', function () {
    var refused = form.querySelector('[data-refused]');
    refused.textContent = '';
    Array.from(pick.files).forEach(function (file) {
      var why = refusal(file);
      if (why) { refuse(refused, file, why); return; }
      box.checked = false;
      var row = document.createElement('li'), holder = document.createElement('div'), name = document.createElement('p');
      var button = model.content.querySelector('button').cloneNode(true);
      row.className = 'ak-file'; holder.className = 'ak-file__name'; name.dir = 'auto'; name.dataset.file = ''; name.textContent = file.name;
      button.setAttribute('aria-label', button.dataset.label + ' ' + file.name);
      holder.appendChild(name); row.appendChild(model.content.querySelector('.ak-icon').cloneNode(true)); row.appendChild(holder); row.appendChild(button);
      files.appendChild(row);
    });
    pick.value = '';
  });
  form.addEventListener('input', function (e) {
    if (e.target !== box) box.checked = false; // the tick belongs to what was on screen when it was set
    if (e.target.getAttribute('aria-invalid') && (e.target === box ? box.checked : e.target.value.trim())) mark(e.target, false);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var field = current === 1 ? form.elements.what : current === 3 ? box : null;
    if (field) {
      var bad = field === box ? !box.checked : !field.value.trim();
      mark(field, bad);
      if (bad) {
        link.textContent = field.closest('.ak-field').querySelector('.ak-field__error span').textContent;
        link.setAttribute('href', '#' + field.id); summary.hidden = false; summary.focus(); return;
      }
    }
    if (current < 3) { show(current + 1); return; }
    marker(4);
    page.querySelector('.ak-split').hidden = true;
    var sent = page.querySelector('[data-sent]'); sent.hidden = false; sent.querySelector('h2').focus();
  });
  link.addEventListener('click', function (e) { e.preventDefault(); document.getElementById(link.getAttribute('href').slice(1)).focus(); });
});
</script>
