<!-- @dsCard group="Templates" height=2000 subtitle="After a payment: the request number and the amount paid first, then what happens next with dates and the receipt" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب التأكيد|Confirmation template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateConfirmation" data-ak-variant="default">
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
    <div class="ak-txn-done" data-ak-signature="checkout-success">
      <header class="ak-txn-head">
        <p><span class="ak-status caption" data-tone="success">{{t:تم الدفع|Paid}}</span></p>
        <h1 class="heading-xl">{{t:وصلتنا الدفعة، والطلب بدأ|Payment received. The review is on.}}</h1>
        <p class="body-lg">{{t:أرسلنا الإيصال إلى|We sent the receipt to}} <bdi>layla@example.com</bdi></p>
        <div class="ak-txn-row"><a class="ak-btn" data-size="lg" data-variant="primary" href="#">{{t:متابعة الطلب|Follow the request}}</a><button type="button" class="ak-btn" data-variant="ghost" data-txn-print>{{icon:receipt}}<span>{{t:طباعة الإيصال|Print the receipt}}</span></button></div>
      </header>
      <section class="ak-summary body-sm" aria-labelledby="{{id:s}}">
        <h2 class="caption" id="{{id:s}}">{{t:رقم الطلب|Request number}}</h2>
        <p class="ak-txn-number display-xl"><bdi>REQ-1051</bdi></p>
        <div class="ak-summary__row"><span>{{t:المبلغ المدفوع|Amount paid}}</span><span><bdi>{{money:949.50}}</bdi></span></div>
        <div class="ak-summary__row"><span>{{t:تاريخ الدفع|Paid on}}</span><span>{{date:2027-04-04}}</span></div>
        <div class="ak-summary__row"><span>{{t:المشروع|Project}}</span><span>{{t:مشروع أطلس|Project Atlas}}</span></div>
        <div class="ak-summary__total"><span>{{t:الرد قبل|Reply by}}</span><span>{{date:2027-04-14}}</span></div>
        <p class="caption ak-field__hint">{{t:بيانات للعرض.|Sample data.}}</p>
      </section>
    </div>
    <section class="ak-txn-next" aria-labelledby="{{id:n}}">
      <h2 class="heading-md" id="{{id:n}}">{{t:ما يحدث بعد ذلك|What happens next}}</h2>
      <ol class="ak-timeline body-md">
        <li><span class="ak-timeline__dot" data-tone="success" aria-hidden="true">{{icon:check}}</span><div class="ak-timeline__body"><p><strong>{{t:وصل الطلب والدفعة|Request and payment received}}</strong></p><p class="caption">{{t:اليوم|Today}}</p></div></li>
        <li><span class="ak-timeline__dot" aria-hidden="true">{{icon:user}}</span><div class="ak-timeline__body"><p><strong>{{t:عمر نبيل يستلم المراجعة|Omar Nabil takes the review}}</strong></p><p class="caption">{{t:خلال يوم عمل، ويصلك إشعار باسم المسؤول|Within one working day; you get a notification with the name}}</p></div></li>
        <li><span class="ak-timeline__dot" aria-hidden="true">{{icon:send}}</span><div class="ak-timeline__body"><p><strong>{{t:الرد على الطلب|You get the reply}}</strong></p><p class="caption">{{t:قبل|By}} {{date:2027-04-14}}</p></div></li>
      </ol>
      <p class="body-sm ak-field__hint">{{t:هل تغيّر شيء؟|Something changed?}} <a class="ak-link" href="#">{{t:مراسلة المسؤول|Message the reviewer}}</a></p>
    </section>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
/* The print button prints the page as the receipt. */
document.querySelectorAll('[data-txn-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });
</script>
