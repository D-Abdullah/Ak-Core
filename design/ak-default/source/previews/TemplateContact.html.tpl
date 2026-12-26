<!-- @dsCard group="Templates" height=1900 subtitle="Contact: ways to reach the team with their reply times beside a short form with errors at the fields and a sent state" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب صفحة التواصل|Contact page template}}</p>
<div class="ak-shell ak-pub" data-ak-platform="web" data-ak-component="TemplateContact" data-ak-variant="default">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="secondary" href="#" aria-current="page">{{t:تواصل معنا|Contact us}}</a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}">
    <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div>
    <nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist">
      <li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    </ul></nav>
    <div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#" aria-current="page">{{t:تواصل معنا|Contact us}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
  </dialog>
  <main class="ak-shell__main" id="{{id:main}}" tabindex="-1">
    <div class="ak-pub-band ak-pub-contact">
      <div class="ak-pub-contact__head">
        <h1 class="ak-pub-title display-lg" id="{{id:h}}">{{t:اكتب لنا، ويرد عليك شخص|Write to us. A person replies.}}</h1>
        <p class="ak-pub-lead body-lg">{{t:خلال يومَي عمل، على بريدك.|Within two working days, by email.}}</p>
      </div>
      <div class="ak-pub-contact__form" data-pub-contact>
        <form class="ak-form" aria-labelledby="{{id:f}}" novalidate>
          <h2 class="heading-md" id="{{id:f}}">{{t:رسالتك إلينا|Send us a message}}</h2>
          <div class="ak-errsum body-sm" role="alert" tabindex="-1" data-summary hidden><strong>{{t:راجع الحقول التالية|Check these fields}}</strong><ul><li><a href="#{{id:n}}" data-link="n" hidden>{{t:الاسم ناقص|Your name is missing}}</a></li><li><a href="#{{id:em}}" data-link="em" hidden>{{t:البريد الإلكتروني غير مكتمل|The email address is incomplete}}</a></li><li><a href="#{{id:x}}" data-link="x" hidden>{{t:الرسالة فارغة|The message is empty}}</a></li></ul></div>
          <div class="ak-form__row"><div class="ak-field"><label class="ak-field__label label" for="{{id:n}}">{{t:الاسم|Name}}</label><div class="ak-control"><input id="{{id:n}}" name="name" autocomplete="name" required></div><p class="ak-field__error caption" id="{{id:ne}}" data-error="n" hidden>{{icon:alert-octagon}}<span>{{t:الاسم مطلوب لنعرف كيف نخاطبك.|Add your name so we know who to reply to.}}</span></p></div><div class="ak-field"><label class="ak-field__label label" for="{{id:em}}">{{t:البريد الإلكتروني|Email}}</label><div class="ak-control"><input id="{{id:em}}" name="email" type="email" autocomplete="email" dir="ltr" required></div><p class="ak-field__error caption" id="{{id:eme}}" data-error="em" hidden>{{icon:alert-octagon}}<span>{{t:أكمل العنوان، مثل <bdi>name@example.com</bdi>.|Complete the address, like name@example.com.}}</span></p></div></div>
          <div class="ak-field"><label class="ak-field__label label" for="{{id:s}}">{{t:الموضوع|Topic}}</label><div class="ak-control" data-select><select id="{{id:s}}" name="topic"><option>{{t:سؤال قبل البدء|A question before starting}}</option><option>{{t:مشكلة في الحساب|A problem with my account}}</option><option>{{t:الدفع والفواتير|Payments and invoices}}</option></select>{{icon:chevron-down}}</div></div>
          <div class="ak-field"><label class="ak-field__label label" for="{{id:x}}">{{t:رسالتك|Your message}}</label><div class="ak-control" data-multiline><textarea id="{{id:x}}" name="message" rows="5" required></textarea></div><p class="ak-field__error caption" id="{{id:xe}}" data-error="x" hidden>{{icon:alert-octagon}}<span>{{t:اكتب رسالتك، ولو في سطر واحد.|Write your message, even one line.}}</span></p></div>
          <div class="ak-form__actions"><button class="ak-btn" data-variant="primary" data-size="lg">{{t:إرسال الرسالة|Send message}}</button></div>
          <p class="caption ak-field__hint">{{t:نستخدم بياناتك للرد عليك فقط.|We use your details only to reply to you.}} <a class="ak-link" href="#">{{t:الخصوصية|Privacy}}</a></p>
        </form>
        <div class="ak-alert body-md" data-tone="success" role="status" tabindex="-1" data-sent hidden>{{icon:check-circle}}<div class="ak-alert__body"><strong>{{t:وصلت رسالتك|Your message has arrived}}</strong><p>{{t:سنرد خلال يومَي عمل على|We reply within two working days to}} <bdi data-address></bdi></p></div><span></span></div>
      </div>
      <dl class="ak-pub-ways body-md">
          <div><dt class="caption">{{t:البريد|Email}}</dt><dd><a class="ak-link" data-standalone href="#" dir="ltr">hello@example.com</a></dd><dd class="body-sm ak-field__hint">{{t:للأسئلة العامة|For general questions}}</dd></div>
          <div><dt class="caption">{{t:الهاتف|Phone}}</dt><dd><a class="ak-link" data-standalone href="#" dir="ltr">+00 000 000 0000</a></dd><dd class="body-sm ak-field__hint">{{t:الأحد–الخميس، 9 ص – 5 م|Sun–Thu, 9 AM – 5 PM}}</dd></div>
          <div><dt class="caption">{{t:طلب قائم|An open request}}</dt><dd><a class="ak-link" data-standalone href="#">{{t:الرد من صفحة الطلب أسرع|Replying on the request is faster}}</a></dd></div>
        </dl>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الأسعار|Pricing}}</a><a href="#">{{t:من نحن|About}}</a><a href="#">{{t:المدونة|Blog}}</a><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
document.querySelectorAll('[data-pub-contact]').forEach(function (root) {
  // The sample checks the fields and shows the sent state. A product sends the form and shows this state only when the server says it arrived.
  var form = root.querySelector('form'), summary = root.querySelector('[data-summary]');
  function check(input) {
    var bad = !input.value.trim() || !input.validity.valid, error = root.querySelector('[data-error="' + input.id.split('-').pop() + '"]');
    error.hidden = !bad;
    input.closest('.ak-control').toggleAttribute('data-invalid', bad);
    if (bad) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', error.id); }
    else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
    root.querySelector('[data-link="' + input.id.split('-').pop() + '"]').hidden = !bad;
    return bad;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = Array.prototype.filter.call(form.querySelectorAll('[required]'), check);
    summary.hidden = !bad.length;
    if (bad.length) { summary.focus(); return; }
    var sent = root.querySelector('[data-sent]');
    sent.querySelector('[data-address]').textContent = form.elements.email.value;
    form.hidden = true;
    sent.hidden = false;
    sent.focus();
  });
});
</script>
