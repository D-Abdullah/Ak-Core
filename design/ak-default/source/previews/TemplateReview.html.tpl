<!-- @dsCard group="Templates" height=2300 subtitle="Check before paying: each answer with its change link, the files, the amount and one confirmation; nothing is charged yet" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب تدقيق الطلب|Check your request template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateReview" data-ak-variant="default">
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
  <main class="ak-shell__main ak-txn-main" id="{{id:main}}" tabindex="-1">
    <header class="ak-txn-head">
      <p class="caption ak-field__hint">{{t:الخطوة 2 من 4|Step 2 of 4}}</p>
      <h1 class="heading-xl">{{t:تدقيق الطلب قبل الدفع|Check your request before you pay}}</h1>
      <p class="body-lg ak-field__hint">{{t:لم يُخصم أي مبلغ بعد. كل تعديل يحفظ باقي الإجابات.|Nothing is charged yet. Changing one answer keeps the others.}}</p>
    </header>
    <div class="ak-actionlayout"><div class="ak-actionlayout__grid">
      <div class="ak-actionlayout__main">
        <section class="ak-txn-group" aria-labelledby="{{id:w}}">
          <div class="ak-txn-group__head"><h2 class="heading-sm" id="{{id:w}}">{{t:المطلوب|What you ask for}}</h2><a class="ak-link body-sm" data-standalone href="#">{{t:تعديل|Change}}<span class="ak-sr-only"> {{t:المطلوب|what you ask for}}</span></a></div>
          <dl class="ak-dl body-md"><dt>{{t:النوع|Type}}</dt><dd>{{t:مراجعة التقرير السنوي، مع مراجعة ثانية|Annual report review, with a second review}}</dd><dt>{{t:المشروع|Project}}</dt><dd>{{t:مشروع أطلس|Project Atlas}}</dd><dt>{{t:ملاحظة|Note}}</dt><dd>{{t:المطلوب تأكيد الأرقام في الصفحة 12 قبل الطباعة.|Please confirm the figures on page 12 before printing.}}</dd><dt>{{t:إضافة|Add-on}}</dt><dd>{{t:تصدير البيانات: الأرقام المراجَعة في جدول واحد|Data export: checked figures in one spreadsheet}}</dd></dl>
        </section>
        <section class="ak-txn-group" aria-labelledby="{{id:f}}">
          <div class="ak-txn-group__head"><h2 class="heading-sm" id="{{id:f}}">{{t:الملفات|Files}}</h2><a class="ak-link body-sm" data-standalone href="#">{{t:تعديل|Change}}<span class="ak-sr-only"> {{t:الملفات|the files}}</span></a></div>
          <ul class="ak-txn-files body-md"><li>{{icon:receipt}}<bdi>annual-report-2026.pdf</bdi><span class="caption ak-field__hint"><bdi>{{t:2.4 ميجابايت|2.4 MB}}</bdi></span></li><li>{{icon:receipt}}<bdi>figures-page-12.xlsx</bdi><span class="caption ak-field__hint"><bdi>{{t:86 كيلوبايت|86 KB}}</bdi></span></li></ul>
        </section>
        <section class="ak-txn-group" aria-labelledby="{{id:r}}">
          <div class="ak-txn-group__head"><h2 class="heading-sm" id="{{id:r}}">{{t:طريقة الرد|Where the reply goes}}</h2><a class="ak-link body-sm" data-standalone href="#">{{t:تعديل|Change}}<span class="ak-sr-only"> {{t:طريقة الرد|where the reply goes}}</span></a></div>
          <dl class="ak-dl body-md"><dt>{{t:الاسم|Name}}</dt><dd>{{t:ليلى حسن|Layla Hassan}}</dd><dt>{{t:البريد|Email}}</dt><dd><bdi>layla@example.com</bdi></dd></dl>
        </section>
      <form class="ak-txn-confirm" id="{{id:c}}" aria-label="{{t:الموافقة قبل الدفع|Confirmation before payment}}" novalidate data-txn-agree>
        <label class="ak-check body-sm"><input type="checkbox" required><span>{{t:البيانات صحيحة، وشروط الخدمة مقبولة|The details are right and I accept the terms of service}}</span></label>
        <p class="ak-field__error caption" id="{{id:er}}" hidden>{{icon:alert-octagon}}<span>{{t:الموافقة على الشروط لازمة قبل الدفع.|Tick the box to accept the terms before paying.}}</span></p>
        <p role="status" class="ak-inline caption" data-tone="success" hidden data-txn-ok>{{icon:check-circle}}<span>{{t:كل شيء جاهز للدفع.|Ready for payment.}}</span></p>
      </form>
      </div>
      <div class="ak-actionbar" role="group" aria-label="{{t:المبلغ والمتابعة|Amount and next step}}">
        <div class="ak-actionbar__info"><p class="ak-actionbar__label caption">{{t:الإجمالي، شامل الضريبة والرسوم|Total with tax and fee}}</p><p class="ak-actionbar__value heading-sm"><bdi>{{money:949.50}}</bdi></p></div>
        <div class="ak-actionbar__actions"><button class="ak-btn" data-variant="primary" type="submit" form="{{id:c}}">{{t:متابعة للدفع|Continue to payment}}</button></div>
        <p class="ak-actionbar__note caption">{{t:أسعار للعرض.|Sample prices.}}</p>
      </div>
    </div></div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
/* Asks for the confirmation before the payment step and names the missing box. */
document.querySelectorAll('[data-txn-agree]').forEach(function (form) {
  var box = form.querySelector('input[type="checkbox"]'), error = form.querySelector('.ak-field__error');
  function show(bad) {
    if (bad) { box.setAttribute('aria-invalid', 'true'); box.setAttribute('aria-describedby', error.id); }
    else { box.removeAttribute('aria-invalid'); box.removeAttribute('aria-describedby'); }
    error.hidden = !bad;
  }
  box.addEventListener('change', function () { if (box.checked) show(false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    show(!box.checked);
    form.querySelector('[data-txn-ok]').hidden = !box.checked;
    if (!box.checked) box.focus();
  });
});
</script>
