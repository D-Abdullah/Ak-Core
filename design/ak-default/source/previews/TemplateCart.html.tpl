<!-- @dsCard group="Templates" height=2400 subtitle="Cart lines with a changeable number, removal with undo, a changed price and an item that is gone, the empty cart and the full amount before the checkout" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب السلة|Cart template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateCart" data-ak-variant="default">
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
      <h1 class="heading-xl">{{t:سلتك|Your cart}}</h1>
      <div class="ak-alert body-sm" data-tone="info" role="status">{{icon:info}}<div class="ak-alert__body"><strong>{{t:تغيّر شيئان منذ زيارتك|Two things changed since your last visit}}</strong><p>{{t:ارتفع سعر النسخة المطبوعة، ولم تعد ترجمة الملخص متاحة.|The printed copy costs more now, and the summary translation is no longer offered.}}</p></div><span></span></div>
    </header>
    <div class="ak-actionlayout" data-com-cart><div class="ak-actionlayout__grid">
      <div class="ak-actionlayout__main">
        <div class="ak-com-column">
          <ul class="ak-com-lines" aria-label="{{t:ما في السلة|Items in your cart}}">
          <li class="ak-com-line" data-com-line data-unit="450" data-title="{{t:مراجعة التقرير السنوي|Annual report review}}">
            <div class="ak-com-line__item">
              <div class="ak-com-line__text"><h2 class="heading-sm">{{t:مراجعة التقرير السنوي|Annual report review}}</h2><p class="body-sm ak-field__hint">{{t:مراجعة واحدة، تبدأ {{date:2027-04-07}}|One review, starting {{date:2027-04-07}}}}</p></div>
              <div class="ak-com-line__sum"><p class="ak-com-line__price heading-sm" data-com-amount><bdi>{{money:450}}</bdi></p><p class="caption ak-field__hint">{{t:سعر الواحدة|Each}} <bdi>{{money:450}}</bdi></p></div>
              <div class="ak-com-line__tools"><div class="ak-field"><label class="ak-field__label label" for="{{id:a}}">{{t:العدد|Quantity}}<span class="ak-sr-only"> {{t:مراجعة التقرير السنوي|Annual report review}}</span></label><div class="ak-control ak-numstep"><button type="button" tabindex="-1" data-com-step="-1" aria-disabled="true" aria-label="{{t:تقليل العدد|Decrease quantity}}">{{icon:minus}}</button><input id="{{id:a}}" type="text" inputmode="numeric" role="spinbutton" aria-valuemin="1" aria-valuemax="10" aria-valuenow="1" value="1" aria-describedby="{{id:ah}}"><button type="button" tabindex="-1" data-com-step="1" aria-label="{{t:زيادة العدد|Increase quantity}}">{{icon:plus}}</button></div><span class="caption ak-field__hint" id="{{id:ah}}">{{t:من 1 إلى 10|1 to 10}}</span></div><button type="button" class="ak-btn" data-variant="ghost" data-com-remove>{{icon:close}}<span>{{t:حذف|Remove}}<span class="ak-sr-only"> {{t:مراجعة التقرير السنوي|Annual report review}}</span></span></button></div>
            </div>
            <p class="ak-com-line__undo body-sm" data-com-undone hidden><span>{{t:حُذف من السلة:|Removed from your cart:}} {{t:مراجعة التقرير السنوي|Annual report review}}</span><button type="button" class="ak-btn" data-size="sm" data-variant="secondary" data-com-undo>{{t:تراجع|Undo}}<span class="ak-sr-only"> {{t:مراجعة التقرير السنوي|Annual report review}}</span></button></p>
          </li>
          <li class="ak-com-line" data-com-line data-unit="150" data-title="{{t:تصدير البيانات|Data export}}">
            <div class="ak-com-line__item">
              <div class="ak-com-line__text"><h2 class="heading-sm">{{t:تصدير البيانات|Data export}}</h2><p class="body-sm ak-field__hint">{{t:الأرقام المراجَعة في جدول واحد|Checked figures in one spreadsheet}}</p></div>
              <div class="ak-com-line__sum"><p class="ak-com-line__price heading-sm" data-com-amount><bdi>{{money:150}}</bdi></p><p class="caption ak-field__hint">{{t:سعر الواحدة|Each}} <bdi>{{money:150}}</bdi></p></div>
              <div class="ak-com-line__tools"><div class="ak-field"><label class="ak-field__label label" for="{{id:b}}">{{t:العدد|Quantity}}<span class="ak-sr-only"> {{t:تصدير البيانات|Data export}}</span></label><div class="ak-control ak-numstep"><button type="button" tabindex="-1" data-com-step="-1" aria-disabled="true" aria-label="{{t:تقليل العدد|Decrease quantity}}">{{icon:minus}}</button><input id="{{id:b}}" type="text" inputmode="numeric" role="spinbutton" aria-valuemin="1" aria-valuemax="10" aria-valuenow="1" value="1" aria-describedby="{{id:bh}}"><button type="button" tabindex="-1" data-com-step="1" aria-label="{{t:زيادة العدد|Increase quantity}}">{{icon:plus}}</button></div><span class="caption ak-field__hint" id="{{id:bh}}">{{t:من 1 إلى 10|1 to 10}}</span></div><button type="button" class="ak-btn" data-variant="ghost" data-com-remove>{{icon:close}}<span>{{t:حذف|Remove}}<span class="ak-sr-only"> {{t:تصدير البيانات|Data export}}</span></span></button></div>
            </div>
            <p class="ak-com-line__undo body-sm" data-com-undone hidden><span>{{t:حُذف من السلة:|Removed from your cart:}} {{t:تصدير البيانات|Data export}}</span><button type="button" class="ak-btn" data-size="sm" data-variant="secondary" data-com-undo>{{t:تراجع|Undo}}<span class="ak-sr-only"> {{t:تصدير البيانات|Data export}}</span></button></p>
          </li>
          <li class="ak-com-line" data-com-line data-unit="45" data-title="{{t:نسخة مطبوعة مجلّدة|Printed bound copy}}">
            <div class="ak-com-line__item">
              <div class="ak-com-line__text"><h2 class="heading-sm">{{t:نسخة مطبوعة مجلّدة|Printed bound copy}}</h2><p class="body-sm ak-field__hint">{{t:تصلك بالبريد بعد المراجعة|Sent by post after the review}}</p><p class="ak-inline caption" data-tone="info">{{icon:info}}<span>{{t:تغيّر السعر منذ زيارتك: كان {{money:40}} للواحدة.|The price changed since your last visit: it was {{money:40}} each.}}</span></p></div>
              <div class="ak-com-line__sum"><p class="ak-com-line__price heading-sm" data-com-amount><bdi>{{money:90}}</bdi></p><p class="caption ak-field__hint">{{t:سعر الواحدة|Each}} <bdi>{{money:45}}</bdi></p></div>
              <div class="ak-com-line__tools"><div class="ak-field"><label class="ak-field__label label" for="{{id:c}}">{{t:العدد|Quantity}}<span class="ak-sr-only"> {{t:نسخة مطبوعة مجلّدة|Printed bound copy}}</span></label><div class="ak-control ak-numstep"><button type="button" tabindex="-1" data-com-step="-1" aria-label="{{t:تقليل العدد|Decrease quantity}}">{{icon:minus}}</button><input id="{{id:c}}" type="text" inputmode="numeric" role="spinbutton" aria-valuemin="1" aria-valuemax="10" aria-valuenow="2" value="2" aria-describedby="{{id:ch}}"><button type="button" tabindex="-1" data-com-step="1" aria-label="{{t:زيادة العدد|Increase quantity}}">{{icon:plus}}</button></div><span class="caption ak-field__hint" id="{{id:ch}}">{{t:من 1 إلى 10|1 to 10}}</span></div><button type="button" class="ak-btn" data-variant="ghost" data-com-remove>{{icon:close}}<span>{{t:حذف|Remove}}<span class="ak-sr-only"> {{t:نسخة مطبوعة مجلّدة|Printed bound copy}}</span></span></button></div>
            </div>
            <p class="ak-com-line__undo body-sm" data-com-undone hidden><span>{{t:حُذف من السلة:|Removed from your cart:}} {{t:نسخة مطبوعة مجلّدة|Printed bound copy}}</span><button type="button" class="ak-btn" data-size="sm" data-variant="secondary" data-com-undo>{{t:تراجع|Undo}}<span class="ak-sr-only"> {{t:نسخة مطبوعة مجلّدة|Printed bound copy}}</span></button></p>
          </li>
          <li class="ak-com-line" data-com-line data-com-gone data-unit="0" data-title="{{t:ترجمة الملخص|Summary translation}}">
            <div class="ak-com-line__item">
              <div class="ak-com-line__text"><h2 class="heading-sm">{{t:ترجمة الملخص|Summary translation}}</h2><p class="body-sm ak-field__hint">{{t:توقفنا عن تقديمها، ولم تُحسب في الإجمالي.|We stopped offering it. It is not part of your total.}}</p></div>
              <div class="ak-com-line__sum"><span class="ak-status caption" data-tone="warning">{{t:لم تعد متاحة|No longer offered}}</span></div>
              <div class="ak-com-line__tools"><button type="button" class="ak-btn" data-variant="ghost" data-com-remove>{{icon:close}}<span>{{t:حذف|Remove}}<span class="ak-sr-only"> {{t:ترجمة الملخص|Summary translation}}</span></span></button></div>
            </div>
            <p class="ak-com-line__undo body-sm" data-com-undone hidden><span>{{t:حُذف من السلة:|Removed from your cart:}} {{t:ترجمة الملخص|Summary translation}}</span><button type="button" class="ak-btn" data-size="sm" data-variant="secondary" data-com-undo>{{t:تراجع|Undo}}<span class="ak-sr-only"> {{t:ترجمة الملخص|Summary translation}}</span></button></p>
          </li>
          </ul>
          <div class="ak-state" data-com-empty hidden><span class="ak-state__art" aria-hidden="true">{{icon:list}}</span><h2 class="heading-md">{{t:سلتك فارغة|Your cart is empty}}</h2><p class="body-sm">{{t:اختر خدمة لتظهر هنا مع سعرها الكامل.|Pick a service and it shows here with its full price.}}</p><div class="ak-state__actions"><a class="ak-btn" data-variant="primary" href="#">{{t:عرض الخدمات|Browse services}}</a></div></div>
          <p class="ak-sr-only" role="status" data-com-said data-removed="{{t:حُذف: #title|Removed: #title}}" data-total="{{t:الإجمالي الآن #n|The total is now #n}}"></p>
        </div>
        <section class="ak-breakdown body-sm" aria-labelledby="{{id:sum}}" data-com-summary>
          <h2 class="heading-sm" id="{{id:sum}}">{{t:ملخص المبلغ|Order summary}}</h2>
          <ul class="ak-breakdown__lines">
            <li class="ak-breakdown__line"><span>{{t:المجموع قبل الضريبة|Subtotal}}</span><span class="ak-breakdown__amount" data-com-sub><bdi>{{money:690}}</bdi></span></li>
            <li class="ak-breakdown__line"><span>{{t:الضريبة (نسبة تجريبية 15%)|Tax (sample rate 15%)}}</span><span class="ak-breakdown__amount" data-com-tax><bdi>{{money:103.50}}</bdi></span></li>
          </ul>
          <p class="ak-breakdown__total heading-sm"><span>{{t:الإجمالي|Total}}</span><span class="ak-breakdown__amount" data-com-total><bdi>{{money:793.50}}</bdi></span></p>
          <p class="caption ak-field__hint">{{t:لا رسوم أخرى عند الدفع. أسعار للعرض.|Nothing else is added at checkout. Sample prices.}}</p>
        </section>
      </div>
      <div class="ak-actionbar" role="group" aria-label="{{t:المبلغ والمتابعة|Amount and next step}}" data-com-bar>
        <div class="ak-actionbar__info"><p class="ak-actionbar__label caption">{{t:الإجمالي مع الضريبة|Total with tax}}</p><p class="ak-actionbar__value heading-sm" data-com-total><bdi>{{money:793.50}}</bdi></p></div>
        <div class="ak-actionbar__actions"><a class="ak-btn" data-variant="primary" href="#">{{t:متابعة للدفع|Go to checkout}}</a></div>
      </div>
    </div></div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
/* Sample cart: numbers change the amounts, a removed line can be brought back, and the empty cart says so. It sends nothing. */
document.querySelectorAll('[data-com-cart]').forEach(function (cart) {
  var root = cart.closest('.ak-com-main'), said = cart.querySelector('[data-com-said]');
  // the same sample currency and locales as the build uses for the figures already on the page
  function money(value) {
    var digits = Number.isInteger(value) ? 0 : 2, lang = root.closest('[lang]').lang;
    return new Intl.NumberFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { style: 'currency', currency: 'XXX', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  }
  function show(selector, value) {
    root.querySelectorAll(selector).forEach(function (el) { el.querySelector('bdi').textContent = money(value); });
  }
  function update() {
    var sum = 0, live = 0;
    cart.querySelectorAll('[data-com-line]').forEach(function (line) {
      if (line.hasAttribute('data-com-removed') || line.hasAttribute('data-com-gone')) return;
      var amount = Number(line.dataset.unit) * Number(line.querySelector('[role="spinbutton"]').value);
      line.querySelector('[data-com-amount] bdi').textContent = money(amount);
      sum += amount; live++;
    });
    var tax = Math.round(sum * 15) / 100;
    show('[data-com-sub]', sum); show('[data-com-tax]', tax); show('[data-com-total]', sum + tax);
    // nothing left to pay for: the sum and the way to the checkout go, the empty state comes
    cart.querySelector('[data-com-empty]').hidden = live > 0;
    cart.querySelector('[data-com-summary]').hidden = live === 0;
    cart.querySelector('[data-com-bar]').hidden = live === 0;
    return money(sum + tax);
  }
  function step(input, value) {
    var low = Number(input.getAttribute('aria-valuemin')), high = Number(input.getAttribute('aria-valuemax'));
    value = Math.min(high, Math.max(low, value || low));
    input.value = value; input.setAttribute('aria-valuenow', value);
    var buttons = input.closest('.ak-numstep').querySelectorAll('[data-com-step]');
    buttons[0].setAttribute('aria-disabled', String(value === low));
    buttons[1].setAttribute('aria-disabled', String(value === high));
    said.textContent = said.dataset.total.replace('#n', update());
  }
  cart.addEventListener('click', function (e) {
    var button = e.target.closest('button');
    if (!button) return;
    var line = button.closest('[data-com-line]');
    if (button.hasAttribute('data-com-step')) {
      var input = button.closest('.ak-numstep').querySelector('input');
      step(input, Number(input.value) + Number(button.dataset.comStep));
      return;
    }
    var removing = button.hasAttribute('data-com-remove');
    line.toggleAttribute('data-com-removed', removing);
    line.querySelector('.ak-com-line__item').hidden = removing;
    line.querySelector('[data-com-undone]').hidden = !removing;
    update();
    if (removing) said.textContent = said.dataset.removed.replace('#title', line.dataset.title);
    line.querySelector(removing ? '[data-com-undo]' : '[data-com-remove]').focus();
  });
  cart.addEventListener('keydown', function (e) {
    var by = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!by || e.target.getAttribute('role') !== 'spinbutton') return;
    e.preventDefault(); step(e.target, Number(e.target.value) + by);
  });
  cart.addEventListener('change', function (e) {
    if (e.target.getAttribute('role') === 'spinbutton') step(e.target, parseInt(e.target.value, 10));
  });
});
</script>
