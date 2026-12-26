<!-- @dsCard group="Templates" height=2400 subtitle="One service with its options, price with tax, what is included and its free start dates; the main action stays on the first phone screen" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب صفحة الخدمة|Product page template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateProduct" data-ak-variant="default">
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
  <main class="ak-shell__main ak-com-main" id="{{id:main}}" tabindex="-1">
    <header class="ak-com-head">
      <p class="ak-cluster"><span class="ak-status caption" data-tone="success">{{t:متاحة للطلب|Open for requests}}</span><span class="caption ak-field__hint">{{t:خدمة · تسليم خلال 5 أيام عمل|Service · delivered in 5 working days}}</span></p>
      <h1 class="heading-xl">{{t:مراجعة التقرير السنوي|Annual report review}}</h1>
      <p class="body-lg ak-field__hint">{{t:مراجِع يقرأ تقريرك قبل الطباعة، ويعلّم كل رقم لا يطابق جدوله وكل جملة تحتمل معنيين.|A reviewer reads your report before it goes to print and marks every figure that does not match its table and every sentence with two meanings.}}</p>
    </header>
    <div class="ak-actionlayout"><div class="ak-actionlayout__grid">
      <div class="ak-actionlayout__main"><div class="ak-com-split">
      <div class="ak-com-column">
      <form class="ak-com-column" id="{{id:f}}" aria-label="{{t:خيارات الخدمة|Service options}}" data-com-product data-com-zero="{{money:0}}">
        <fieldset class="ak-fieldset"><legend class="label">{{t:عمق المراجعة|How deep the review goes}}</legend><div class="ak-choices__list ak-com-list">
          <div class="ak-choice"><label class="ak-check ak-choice__card"><input type="radio" name="{{id:level}}" value="single" data-price="450" checked aria-labelledby="{{id:an}} {{id:ap}}" aria-describedby="{{id:ah}}"><span class="ak-choice__body"><span class="ak-choice__title" id="{{id:an}}">{{t:مراجعة واحدة|One review}}</span><span class="ak-check__hint caption" id="{{id:ah}}">{{t:مراجِع واحد وملف بالملاحظات|One reviewer and a file of notes}}</span></span><span class="ak-choice__side"><span class="ak-choice__price body-sm" id="{{id:ap}}">{{money:450}}</span></span></label></div>
          <div class="ak-choice"><label class="ak-check ak-choice__card"><input type="radio" name="{{id:level}}" value="double" data-price="750" aria-labelledby="{{id:bn}} {{id:bp}}" aria-describedby="{{id:bh}}"><span class="ak-choice__body"><span class="ak-choice__title" id="{{id:bn}}">{{t:مراجعتان|Two reviews}}</span><span class="ak-check__hint caption" id="{{id:bh}}">{{t:مراجِع ثانٍ يقرأ النسخة بعد التعديل|A second reviewer reads the corrected version}}</span></span><span class="ak-choice__side"><span class="ak-choice__price body-sm" id="{{id:bp}}">{{money:750}}</span></span></label></div>
        </div></fieldset>
        <label class="ak-check body-sm"><input type="checkbox" name="export" data-price="150"><span class="ak-check__text"><span>{{t:إضافة تصدير البيانات|Add a data export}}</span><span class="ak-check__hint caption">{{t:كل الأرقام المراجَعة في جدول واحد، {{money:150}}|Every checked figure in one spreadsheet, {{money:150}}}}</span></span></label>
        <fieldset class="ak-fieldset"><legend class="label">{{t:يوم البدء|Start date}}</legend><div class="ak-chips"><label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:start}}" value="7" checked>{{icon:check}}{{date:2027-04-07}}</label><label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:start}}" value="11">{{icon:check}}{{date:2027-04-11}}</label></div>
          <p class="ak-inline caption" data-tone="neutral">{{icon:clock}}<span>{{t:يوم {{date:2027-04-05}} ممتلئ. لا يُثبَّت موعد قبل الدفع.|{{date:2027-04-05}} is full. No date is held until you pay.}}</span></p></fieldset>
        <div class="ak-alert body-sm" data-tone="success" role="status" data-com-added hidden>{{icon:check-circle}}<div class="ak-alert__body"><strong>{{t:أضيفت إلى السلة|Added to your cart}}</strong><div class="ak-alert__actions"><a class="ak-btn" data-size="sm" data-variant="secondary" href="#">{{t:عرض السلة|View cart}}</a></div></div><span></span></div>
      </form>
        <section class="ak-breakdown body-sm" aria-labelledby="{{id:sum}}">
          <h2 class="heading-sm" id="{{id:sum}}">{{t:السعر|Price}}</h2>
          <ul class="ak-breakdown__lines">
            <li class="ak-breakdown__line"><span>{{t:المراجعة|Review}}</span><span class="ak-breakdown__amount" data-com-base><bdi>{{money:450}}</bdi></span></li>
            <li class="ak-breakdown__line" data-com-export hidden><span>{{t:تصدير البيانات|Data export}}</span><span class="ak-breakdown__amount"><bdi>{{money:150}}</bdi></span></li>
            <li class="ak-breakdown__line"><span>{{t:الضريبة (نسبة تجريبية 15%)|Tax (sample rate 15%)}}</span><span class="ak-breakdown__amount" data-com-tax><bdi>{{money:67.50}}</bdi></span></li>
          </ul>
          <p class="ak-breakdown__total heading-sm"><span>{{t:الإجمالي|Total}}</span><span class="ak-breakdown__amount" data-com-total><bdi>{{money:517.50}}</bdi></span></p>
          <p class="caption ak-field__hint">{{t:دفعة واحدة بلا اشتراك. أسعار للعرض.|One payment, no subscription. Sample prices.}}</p>
        </section>
      </div>
      <div class="ak-com-column">
        <section class="ak-com-section" aria-labelledby="{{id:inc}}">
          <h2 class="heading-sm" id="{{id:inc}}">{{t:ما تحصل عليه|What you get}}</h2>
          <ul class="ak-com-included body-md"><li>{{icon:check}}<span>{{t:ملاحظات على صفحات التقرير نفسها|Notes placed on the pages of your report}}</span></li><li>{{icon:check}}<span>{{t:قائمة بالأرقام التي تخالف مصدرها|A list of figures that differ from their source}}</span></li><li>{{icon:check}}<span>{{t:مكالمة مدتها 30 دقيقة لشرح الملاحظات|A 30-minute call to walk through the notes}}</span></li><li>{{icon:check}}<span>{{t:قراءة ثانية للصفحات المعدَّلة خلال 14 يومًا|A second look at changed pages within 14 days}}</span></li></ul>
          <p class="body-sm ak-field__hint">{{t:لا تشمل الخدمة كتابة التقرير ولا التدقيق المحاسبي.|Writing the report and a financial audit are not included.}}</p>
        </section>
        <figure class="ak-com-note">
          <blockquote class="body-md"><p>{{t:صفحة 12: الإجمالي في هذه الفقرة لا يطابق الجدول في صفحة 14. أيّ الرقمين هو الصحيح؟|Page 12: the total in this paragraph differs from the table on page 14. Which one is right?}}</p></blockquote>
          <figcaption class="caption ak-field__hint">{{t:مثال على ملاحظة من ملف المراجعة|A sample note from a review file}}</figcaption>
        </figure>
      </div>
      </div></div>
      <div class="ak-actionbar" role="group" aria-label="{{t:السعر والإضافة إلى السلة|Price and add to cart}}">
        <div class="ak-actionbar__info"><p class="ak-actionbar__label caption">{{t:الإجمالي مع الضريبة|Total with tax}}</p><p class="ak-actionbar__value heading-sm" data-com-total><bdi>{{money:517.50}}</bdi></p></div>
        <div class="ak-actionbar__actions"><button class="ak-btn" data-variant="primary" type="submit" form="{{id:f}}">{{icon:plus}}<span>{{t:أضف إلى السلة|Add to cart}}</span></button></div>
      </div>
    </div></div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
/* Sample product page: the price follows the chosen options, and adding says where the item went. It sends nothing. */
document.querySelectorAll('[data-com-product]').forEach(function (form) {
  var root = form.closest('.ak-com-main'), added = form.querySelector('[data-com-added]');
  // The build wrote one amount of zero in the currency of the project. Putting another number where the zero stands keeps its sign,
  // its place and its spaces; asking the browser for the currency could show another sign than the rest of the page.
  function money(value) {
    var digits = Number.isInteger(value) ? 0 : 2, lang = root.closest('[lang]').lang;
    var number = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
    return form.dataset.comZero.replace('0', function () { return number; });
  }
  function show(selector, value) {
    root.querySelectorAll(selector).forEach(function (el) { el.querySelector('bdi').textContent = money(value); });
  }
  form.addEventListener('change', function () {
    var level = Number(form.querySelector('input[type="radio"][data-price]:checked').dataset.price), extra = form.elements.export;
    var net = level + (extra.checked ? Number(extra.dataset.price) : 0), tax = Math.round(net * 15) / 100;
    root.querySelector('[data-com-export]').hidden = !extra.checked;
    show('[data-com-base]', level); show('[data-com-tax]', tax); show('[data-com-total]', net + tax);
    added.hidden = true;
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); added.hidden = false;
    // A bar that sticks to the bottom covers what is scrolled just into view, so the message keeps the height of the bar below it.
    // Beside the content, on a wide screen, the bar covers nothing.
    var bar = root.querySelector('.ak-actionbar').getBoundingClientRect(), box = added.getBoundingClientRect();
    added.style.scrollMarginBlockEnd = (bar.left < box.right && box.left < bar.right ? bar.height : 0) + 'px';
    added.scrollIntoView({ block: 'nearest' });
  });
});
</script>
