<!-- @dsCard group="Templates" height=1900 subtitle="Search across the product: a large field, result kinds as filters, matched words marked, a typing state and a no-result state with a way out" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب صفحة البحث|Search page template}}</p>
<div class="ak-shell ak-pub" data-ak-platform="web" data-ak-component="TemplateSearch" data-ak-variant="default">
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
    <div class="ak-pub-search" data-pub-search data-state="results">
      <section class="ak-pub-band ak-pub-band--raised" aria-labelledby="{{id:h}}">
        <h1 class="ak-pub-title display-lg" id="{{id:h}}">{{t:ما الذي تبحث عنه؟|What are you looking for?}}</h1>
        <search class="ak-pub-search__field">
          <form class="ak-pub-search__row" action="#">
            <div class="ak-combobox"><div class="ak-control ak-search"><label class="ak-sr-only" for="{{id:q}}">{{t:البحث في المساعدة والمقالات والمشاريع|Search help, articles and projects}}</label>{{icon:search}}<input id="{{id:q}}" name="q" type="search" enterkeyhint="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="{{id:l}}" value="{{t:مخطط|plan}}"><button class="ak-control__action" type="button" data-clear aria-label="{{t:مسح البحث|Clear search}}">{{icon:close}}</button></div><ul class="ak-listbox body-sm" role="listbox" id="{{id:l}}" aria-label="{{t:يبحث الناس كثيرًا عن|People often search for}}" hidden><li class="ak-listbox__status caption" role="presentation">{{t:يبحث الناس كثيرًا عن|People often search for}}</li><li class="ak-option" role="option" id="{{id:s1}}" aria-selected="false">{{icon:search}}<span>{{t:مخطط|plan}}</span></li><li class="ak-option" role="option" id="{{id:s2}}" aria-selected="false">{{icon:search}}<span>{{t:موعد الرد|reply date}}</span></li><li class="ak-option" role="option" id="{{id:s3}}" aria-selected="false">{{icon:search}}<span>{{t:مرفق|attach}}</span></li></ul></div>
            <button class="ak-btn" data-variant="primary">{{t:بحث|Search}}</button>
          </form>
        </search>
        <fieldset class="ak-fieldset"><legend class="ak-sr-only">{{t:نوع النتائج|Kind of result}}</legend><div class="ak-chips"><label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:k}}" value="all" checked>{{icon:check}}<span>{{t:الكل|All}}</span></label><label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:k}}" value="help">{{icon:check}}<span>{{t:المساعدة|Help}}</span></label><label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:k}}" value="blog">{{icon:check}}<span>{{t:المقالات|Articles}}</span></label><label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:k}}" value="project">{{icon:check}}<span>{{t:المشاريع|Projects}}</span></label></div></fieldset>
      </section>
      <section class="ak-pub-band" aria-labelledby="{{id:r}}">
        <h2 class="ak-sr-only" id="{{id:r}}">{{t:النتائج|Results}}</h2>
        <p class="caption ak-field__hint" role="status" data-count data-busy="{{t:جارٍ البحث…|Searching…}}" data-zero="{{t:لا توجد نتائج|No results}}" data-one="{{t:نتيجة واحدة|1 result}}" data-two="{{t:نتيجتان|#n results}}" data-few="{{t:#n نتائج|#n results}}" data-many="{{t:#n نتيجة|#n results}}" data-other="{{t:#n نتيجة|#n results}}">{{t:4 نتائج|4 results}}</p>
        <div class="ak-pub-search__typing">
          <p class="ak-loading body-sm"><span class="ak-spinner" aria-hidden="true"></span>{{t:جارٍ البحث…|Searching…}}</p>
        </div>
        <ul class="ak-pub-results"><li class="ak-pub-result" data-kind="help"><p class="caption ak-field__hint">{{t:المساعدة|Help}}</p><h3 class="heading-md"><a class="ak-link" data-standalone href="#"><span data-mark>{{t:كيف أرفق <mark>مخططًا</mark> بطلب|How to attach a <mark>plan</mark> to a request}}</span></a></h3><p class="body-sm" data-mark>{{t:يقبل الطلب ملفات <bdi>PDF</bdi> والصور حتى 10 ميجابايت للملف.|A request takes PDF files and pictures, up to 10 MB each. A <mark>plan</mark> can be added before or after sending.}}</p></li><li class="ak-pub-result" data-kind="help"><p class="caption ak-field__hint">{{t:المساعدة|Help}}</p><h3 class="heading-md"><a class="ak-link" data-standalone href="#"><span data-mark>{{t:تأكيد <mark>مخطط</mark> قبل الطباعة|Confirming a <mark>plan</mark> before printing}}</span></a></h3><p class="body-sm" data-mark>{{t:يطلب صاحب <mark>المخطط</mark> التأكيد، ويظهر موعد الرد بجانب الطلب.|The owner of the <mark>plan</mark> asks for a confirmation, and the reply date shows beside the request.}}</p></li><li class="ak-pub-result" data-kind="blog"><p class="caption ak-field__hint">{{t:المقالات|Articles}}</p><h3 class="heading-md"><a class="ak-link" data-standalone href="#"><span data-mark>{{t:طلب يحصل على ردّه من أول مرة|A request that gets answered the first time}}</span></a></h3><p class="body-sm" data-mark>{{t:مثال من <mark>مخطط</mark> غرفة القراءة، وخمس عادات تغني عن جولة أسئلة.|An example from the reading room <mark>plan</mark>, and five habits that save a round of questions.}}</p></li><li class="ak-pub-result" data-kind="project"><p class="caption ak-field__hint">{{t:المشاريع|Projects}}</p><h3 class="heading-md"><a class="ak-link" data-standalone href="#"><span data-mark>{{t:مشروع أطلس: <mark>مخطط</mark> غرفة القراءة|Project Atlas: reading room <mark>plan</mark>}}</span></a></h3><p class="body-sm" data-mark>{{t:<mark>المخطط</mark> مؤكَّد منذ 3 مارس 2027، وفيه سجل كل تعديل.|The <mark>plan</mark> was confirmed on 3 Mar 2027, with every change on record.}}</p></li></ul>
        <div class="ak-state ak-pub-search__none">
          {{illustration:empty-requests}}
          <h3 class="heading-md">{{t:لم نجد شيئًا يطابق بحثك|Nothing matches your search}}</h3>
          <p class="body-sm">{{t:قد تساعد كلمة أقصر أو مرادف. ويمكنك أن تسألنا مباشرة، ونرد خلال يومَي عمل.|Try a shorter word or another one for the same thing. Or ask us, and we reply within two working days.}}</p>
          <div class="ak-state__actions"><button type="button" class="ak-btn" data-variant="secondary" data-clear>{{t:مسح البحث|Clear search}}</button><a class="ak-btn" data-variant="primary" href="#">{{t:اسألنا|Ask us}}</a></div>
        </div>
      </section>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الأسعار|Pricing}}</a><a href="#">{{t:من نحن|About}}</a><a href="#">{{t:المدونة|Blog}}</a><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
// Search page: looks through the results on the page as the person types, and offers common searches in a list under the field.
document.querySelectorAll('[data-pub-search]').forEach(function (root) {
  // The sample looks through the results that are on the page. A product asks its own index here.
  var input = root.querySelector('input[type="search"]'), count = root.querySelector('[data-count]');
  var list = root.querySelector('[role="listbox"]'), options = Array.from(list.querySelectorAll('[role="option"]')), active = -1;
  var lang = root.closest('[lang]').lang, rules = new Intl.PluralRules(lang === 'ar' ? 'ar-EG' : 'en-GB'), timer;
  function mark(el, word) {
    var text = el.textContent, at = word ? text.toLowerCase().indexOf(word) : -1;
    el.textContent = text;
    if (at < 0) return;
    // The whole word is marked: a mark inside an Arabic word would break the joined letters.
    var from = at, to = at + word.length;
    while (from > 0 && ' .,:،'.indexOf(text[from - 1]) < 0) from -= 1;
    while (to < text.length && ' .,:،'.indexOf(text[to]) < 0) to += 1;
    var hit = document.createElement('mark');
    hit.textContent = text.slice(from, to);
    el.replaceChildren(text.slice(0, from), hit, text.slice(to));
  }
  function show() {
    var word = input.value.trim().toLowerCase(), kind = root.querySelector('input[type="radio"]:checked').value, found = 0;
    root.querySelectorAll('.ak-pub-result').forEach(function (item) {
      var hit = (kind === 'all' || item.dataset.kind === kind) && item.textContent.toLowerCase().indexOf(word) >= 0;
      item.hidden = !hit;
      if (hit) found += 1;
      item.querySelectorAll('[data-mark]').forEach(function (el) { mark(el, word); });
    });
    root.dataset.state = !word ? 'empty' : found ? 'results' : 'none';
    // Nothing was asked yet, so there is no number to give.
    count.textContent = !word ? '' : (found ? count.dataset[rules.select(found)] : count.dataset.zero).replace('#n', found);
  }
  function type() {
    clearTimeout(timer);
    if (!input.value.trim()) { show(); return; }
    root.dataset.state = 'typing';
    count.textContent = count.dataset.busy;
    timer = setTimeout(show, 600);
  }
  function point(i) {
    active = i;
    options.forEach(function (o, n) { o.setAttribute('aria-selected', n === i); o.toggleAttribute('data-active', n === i); });
    if (i < 0) input.removeAttribute('aria-activedescendant'); else input.setAttribute('aria-activedescendant', options[i].id);
  }
  function open(on) {
    list.hidden = !on;
    input.setAttribute('aria-expanded', on);
    point(-1);
  }
  function choose(option) { input.value = option.textContent.trim(); open(false); clearTimeout(timer); show(); input.focus(); }
  input.addEventListener('input', function () { open(true); type(); });
  input.addEventListener('focus', function () { if (!input.value) open(true); });
  input.addEventListener('click', function () { if (!input.value) open(true); });
  input.addEventListener('blur', function () { open(false); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (list.hidden) open(true);
      var step = e.key === 'ArrowDown' ? 1 : -1;
      point(active < 0 && step < 0 ? options.length - 1 : (active + step + options.length) % options.length);
    } else if (e.key === 'Enter' && !list.hidden && active > -1) {
      e.preventDefault(); choose(options[active]);
    } else if (e.key === 'Escape' && !list.hidden) {
      // A search field empties itself on Escape; the first press only closes the list.
      e.preventDefault(); open(false);
    }
  });
  // A press on the list must not take the focus from the field, or the list would close before the click lands.
  list.addEventListener('mousedown', function (e) { e.preventDefault(); });
  options.forEach(function (o) { o.addEventListener('click', function () { choose(o); }); });
  root.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); open(false); clearTimeout(timer); show(); });
  root.querySelectorAll('input[type="radio"]').forEach(function (r) { r.addEventListener('change', function () { clearTimeout(timer); show(); }); });
  root.querySelectorAll('[data-clear]').forEach(function (b) { b.addEventListener('click', function () { input.value = ''; input.focus(); open(true); type(); }); });
});
</script>
