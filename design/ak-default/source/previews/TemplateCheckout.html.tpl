<!-- @dsCard group="Templates" height=2400 subtitle="Payment step: the full amount before paying, a labelled frame of a payment provider, typed data kept after an error; declined, double press, unknown result and paid" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب الدفع|Checkout template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateCheckout" data-ak-variant="default">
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
      <p class="caption ak-field__hint">{{t:الخطوة 3 من 4 · الطلب 1051|Step 3 of 4 · Request 1051}}</p>
      <h1 class="heading-xl">{{t:دفع رسوم المراجعة|Pay for the review}}</h1>
      <ol class="ak-steps caption" aria-label="{{t:خطوات الطلب|Request steps}}"><li class="ak-step" data-state="complete"><span class="ak-step__label">{{icon:check-circle}}<span>{{t:البيانات|Details}}</span></span></li><li class="ak-step" data-state="complete"><span class="ak-step__label">{{icon:check-circle}}<span>{{t:التدقيق|Check}}</span></span></li><li class="ak-step" aria-current="step"><span class="ak-step__label">{{icon:receipt}}<span>{{t:الدفع|Payment}}</span></span></li><li class="ak-step" data-state="upcoming"><span class="ak-step__label">{{icon:check}}<span>{{t:التأكيد|Confirmation}}</span></span></li></ol>
    </header>
    <div class="ak-actionlayout"><div class="ak-actionlayout__grid">
      <div class="ak-actionlayout__main"><div class="ak-txn-pay">
      <section class="ak-breakdown body-sm" aria-labelledby="{{id:sum}}">
        <h2 class="heading-sm" id="{{id:sum}}">{{t:المبلغ المطلوب الآن|What you pay now}}</h2>
        <p class="ak-txn-figure display-xl"><bdi>{{money:949.50}}</bdi></p>
        <ul class="ak-breakdown__lines">
          <li class="ak-breakdown__line"><span>{{t:مراجعة التقرير السنوي|Annual report review}}</span><span class="ak-breakdown__amount"><bdi>{{money:450}}</bdi></span></li>
          <li class="ak-breakdown__line"><span>{{t:مراجعة ثانية|Second review}}</span><span class="ak-breakdown__amount"><bdi>{{money:300}}</bdi></span></li>
          <li class="ak-breakdown__line"><span>{{t:تصدير البيانات|Data export}}</span><span class="ak-breakdown__amount"><bdi>{{money:150}}</bdi></span></li>
          <li class="ak-breakdown__line" data-kind="discount"><span>{{t:خصم العضوية|Member discount}}</span><span class="ak-breakdown__amount"><bdi>{{money:-90}}</bdi></span></li>
          <li class="ak-breakdown__line"><span>{{t:الضريبة|Tax}}</span><span class="ak-breakdown__amount"><bdi>{{money:121.50}}</bdi></span></li>
          <li class="ak-breakdown__line"><span>{{t:رسوم المعالجة|Processing fee}}</span><span class="ak-breakdown__amount"><bdi>{{money:18}}</bdi></span></li>
        </ul>
        <p class="ak-breakdown__total heading-sm"><span>{{t:الإجمالي|Total}}</span><span class="ak-breakdown__amount"><bdi>{{money:949.50}}</bdi></span></p>
        <p class="caption ak-field__hint">{{t:لا رسوم أخرى بعد الدفع. أسعار للعرض.|Nothing else is charged later. Sample prices.}}</p>
      </section>
      <form class="ak-form ak-txn-form" id="{{id:f}}" aria-label="{{t:بيانات الدفع|Payment details}}" novalidate data-txn-pay>
        <div class="ak-field"><label class="ak-field__label label" for="{{id:n}}">{{t:الاسم في الإيصال|Name on the receipt}}</label><div class="ak-control"><input id="{{id:n}}" name="name" autocomplete="name" required value="{{t:ليلى حسن|Layla Hassan}}"></div><p class="ak-field__error caption" id="{{id:ne}}" hidden>{{icon:alert-octagon}}<span>{{t:اسم الإيصال فارغ. المطلوب اسم شخص أو جهة.|The receipt name is empty. Enter your name or your organisation.}}</span></p></div>
        <div class="ak-field"><label class="ak-field__label label" for="{{id:e}}">{{t:البريد الذي يصله الإيصال|Email for the receipt}}</label><div class="ak-control"><input id="{{id:e}}" name="email" type="email" dir="ltr" autocomplete="email" required value="layla@example.com"></div><p class="ak-field__error caption" id="{{id:ee}}" hidden>{{icon:alert-octagon}}<span>{{t:العنوان غير مكتمل. مثال: name@example.com|This address is not complete. Example: name@example.com}}</span></p></div>
        <fieldset class="ak-fieldset ak-txn-provider">
          <legend class="label">{{t:إطار مزوّد الدفع (عرض فقط)|Payment provider frame (sample)}}</legend>
          <p class="body-sm">{{icon:lock}}<span>{{t:هنا يعرض مزوّد الدفع حقول البطاقة. أرقام البطاقة لا تمر بموقعنا ولا تُحفظ لدينا.|The payment provider shows its card fields here. Card numbers never reach our site and we do not keep them.}}</span></p>
          <div class="ak-field"><label class="ak-field__label label" for="{{id:o}}">{{t:نتيجة العرض التجريبي|Sample result}}</label><div class="ak-control"><select id="{{id:o}}" name="outcome"><option value="paid">{{t:دفعة مقبولة|Payment accepted}}</option><option value="declined">{{t:بطاقة مرفوضة|Card declined}}</option><option value="unknown">{{t:لا رد من البنك|No answer from the bank}}</option></select>{{icon:chevron-down}}</div></div>
        </fieldset>
        <div class="ak-alert body-sm" data-tone="danger" role="alert" data-txn-result="declined" hidden>{{icon:alert-octagon}}<div class="ak-alert__body"><strong>{{t:رفض البنك البطاقة|The bank declined the card}}</strong><p>{{t:لم يُخصم أي مبلغ وبياناتك كما هي. يمكن الدفع ببطاقة أخرى أو سؤال البنك.|Nothing was charged. Your details are still here: try another card or ask your bank.}}</p></div><span></span></div>
        <div class="ak-alert body-sm" data-tone="warning" role="alert" data-txn-result="unknown" hidden>{{icon:alert-triangle}}<div class="ak-alert__body"><strong>{{t:لم تتأكد الدفعة بعد|We do not know yet if the payment went through}}</strong><p>{{t:من الأفضل عدم الدفع مرة ثانية. نتحقق الآن مع مزوّد الدفع وتصلك النتيجة على بريدك.|Do not pay again. We are checking with the payment provider and will email you the result.}}</p><div class="ak-alert__actions"><a class="ak-btn" data-size="sm" data-variant="secondary" href="#">{{t:متابعة حالة الدفع|Check payment status}}</a></div></div><span></span></div>
        <div class="ak-alert body-sm" data-tone="success" role="status" data-txn-result="paid" hidden>{{icon:check-circle}}<div class="ak-alert__body"><strong>{{t:تم الدفع وتسجّل الطلب 1051|Payment received, request 1051 is in}}</strong><p>{{t:الإيصال في الطريق إلى بريدك.|The receipt is on its way to your inbox.}}</p><div class="ak-alert__actions"><a class="ak-btn" data-size="sm" data-variant="primary" href="#">{{t:عرض التأكيد|See the confirmation}}</a></div></div><span></span></div>
        <a class="ak-link body-sm" data-standalone href="#">{{t:العودة إلى تدقيق الطلب|Back to check the request}}</a>
      </form>
      </div></div>
      <div class="ak-actionbar" role="group" aria-label="{{t:المبلغ والمتابعة|Amount and next step}}">
        <div class="ak-actionbar__info"><p class="ak-actionbar__label caption">{{t:تدفع الآن|You pay now}}</p><p class="ak-actionbar__value heading-sm"><bdi>{{money:949.50}}</bdi></p></div>
        <div class="ak-actionbar__actions"><button class="ak-btn" data-variant="primary" type="submit" form="{{id:f}}">{{icon:lock}}<span>{{t:دفع|Pay}} <bdi>{{money:949.50}}</bdi></span></button></div>
        <p class="ak-actionbar__note ak-inline caption" data-tone="neutral" role="status" data-txn-wait hidden>{{icon:clock}}<span>{{t:جارٍ الدفع، والصفحة تبقى مفتوحة حتى النتيجة.|Paying. Keep this page open.}}</span></p>
      </div>
    </div></div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
/* Sample payment: checks the two fields, lets only one payment run at a time and shows the chosen result. It sends nothing. */
document.querySelectorAll('[data-txn-pay]').forEach(function (form) {
  var button = document.querySelector('button[form="' + form.id + '"]'), busy = false;
  var wait = button.closest('.ak-actionbar').querySelector('[data-txn-wait]');
  function check(input) {
    var bad = !input.value.trim() || !input.validity.valid, error = input.closest('.ak-field').querySelector('.ak-field__error');
    if (bad) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', error.id); }
    else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
    input.closest('.ak-control').toggleAttribute('data-invalid', bad);
    error.hidden = !bad;
    return bad;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return; // a second press must never start a second payment
    var wrong = Array.prototype.filter.call(form.querySelectorAll('input[required]'), check);
    if (wrong.length) { wrong[0].focus(); return; }
    busy = true; button.setAttribute('aria-disabled', 'true'); wait.hidden = false;
    form.querySelectorAll('[data-txn-result]').forEach(function (r) { r.hidden = true; });
    setTimeout(function () {
      var result = form.elements.outcome.value;
      wait.hidden = true;
      var shown = form.querySelector('[data-txn-result="' + result + '"]');
      shown.hidden = false;
      shown.scrollIntoView({ block: 'nearest' });
      // only a clear "no" from the bank opens the button again
      if (result === 'declined') { busy = false; button.removeAttribute('aria-disabled'); }
    }, 600);
  });
});
</script>
