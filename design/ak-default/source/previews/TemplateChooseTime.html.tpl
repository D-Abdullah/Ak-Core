<!-- @dsCard group="Templates" height=2100 subtitle="When should we call: a day, a window of that day with its time zone, a day with no free window, and the answer in words" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب وقت الاتصال|Call time template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateChooseTime" data-ak-variant="default">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#" aria-current="true">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" hreflang="{{t:en|ar}}" lang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="secondary" href="#">{{t:تواصل معنا|Contact us}}</a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}">
    <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div>
    <nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist">
      <li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li>
      <li><a class="ak-navitem" href="#" aria-current="true">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    </ul></nav>
    <div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#">{{t:تواصل معنا|Contact us}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
  </dialog>
  <main class="ak-shell__main ak-txn-main" id="{{id:main}}" tabindex="-1">
    <header class="ak-txn-head">
      <p class="caption ak-field__hint">{{t:الطلب 1042 · مكالمة من 20 دقيقة|Request 1042 · A 20 minute call}}</p>
      <h1 class="heading-xl">{{t:متى نتصل بك؟|When should we call you?}}</h1>
      <p class="body-lg ak-field__hint">{{t:عمر نبيل يشرح ملاحظاته على المخطط في مكالمة قصيرة.|Omar Nabil walks you through his notes on the plan.}}</p>
    </header>
    <div class="ak-txn-call">
      <form id="{{id:f}}" novalidate data-txn-call>
        <fieldset class="ak-fieldset">
          <legend class="label">{{t:يوم الاتصال|Day of the call}}</legend>
          <div class="ak-chips">
            <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="day" value="a" checked>{{icon:check}}<span data-txn-day>{{date:2027-03-02}}</span></label>
            <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="day" value="b">{{icon:check}}<span data-txn-day>{{date:2027-03-03}}</span></label>
            <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="day" value="c">{{icon:check}}<span data-txn-day>{{date:2027-03-04}}</span></label>
          </div>
        </fieldset>
        <fieldset class="ak-fieldset" data-txn-windows="a">
          <legend class="label">{{t:ساعة الاتصال|Time of the call}}</legend>
          <div class="ak-chips">
            <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="slot" value="10">{{icon:check}}<span>{{t:10:00 ص|10:00 AM}}</span></label>
            <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="slot" value="11">{{icon:check}}<span>{{t:11:30 ص|11:30 AM}}</span></label>
            <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="slot" value="14">{{icon:check}}<span>{{t:2:00 م|2:00 PM}}</span></label>
          </div>
        </fieldset>
        <div class="ak-alert body-sm" data-tone="info" role="status" data-txn-windows="b" hidden>{{icon:info}}<div class="ak-alert__body"><strong>{{t:لا توجد ساعة شاغرة في هذا اليوم|No free time on this day}}</strong><p>{{t:أقرب يوم فيه ساعات شاغرة:|The next day with free times is}} {{date:2027-03-04}}</p><div class="ak-alert__actions"><button type="button" class="ak-btn" data-size="sm" data-variant="secondary" data-txn-next>{{t:عرض ساعاته|Show that day}}</button></div></div><span></span></div>
        <fieldset class="ak-fieldset" data-txn-windows="c" hidden disabled>
          <legend class="label">{{t:ساعة الاتصال|Time of the call}}</legend>
          <div class="ak-chips">
            <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="slot" value="9">{{icon:check}}<span>{{t:9:00 ص|9:00 AM}}</span></label>
            <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="slot" value="13">{{icon:check}}<span>{{t:1:00 م|1:00 PM}}</span></label>
          </div>
        </fieldset>
        <p class="ak-field__error caption" id="{{id:e}}" hidden>{{icon:alert-octagon}}<span>{{t:لم تُحدَّد ساعة الاتصال بعد.|No time is marked yet. Mark one of the times above.}}</span></p>
        <div class="ak-field"><label class="ak-field__label label" for="{{id:z}}">{{t:المنطقة الزمنية|Time zone}}</label><div class="ak-control"><select id="{{id:z}}" name="zone" aria-describedby="{{id:zh}}"><option>UTC+02:00</option><option>UTC+00:00</option><option>UTC+04:00</option></select>{{icon:chevron-down}}</div><p class="ak-field__hint caption" id="{{id:zh}}">{{t:الساعات أعلاه بهذا التوقيت. أوقات للعرض.|The times above are in this zone. Sample times.}}</p></div>
      </form>
      <section class="ak-summary body-sm" aria-labelledby="{{id:s}}">
        <h2 class="heading-sm" id="{{id:s}}">{{t:المكالمة|Your call}}</h2>
        <p class="body-lg" role="status" data-txn-when><span data-txn-none>{{t:تظهر هنا الساعة التي تحددها.|The time you mark shows here.}}</span><span data-txn-chosen hidden></span></p>
        <p class="ak-field__hint">{{t:نتصل على رقمك المسجّل، ويصلك تذكير قبل المكالمة بساعة.|We ring the number on your account and remind you an hour before.}}</p>
        <button class="ak-btn" data-variant="primary" data-full type="submit" form="{{id:f}}">{{icon:phone}}<span>{{t:تأكيد وقت المكالمة|Confirm the call}}</span></button>
        <p class="ak-inline caption" data-tone="success" role="status" data-txn-ok hidden>{{icon:check-circle}}<span>{{t:تأكدت المكالمة.|The call is confirmed.}}</span></p>
      </section>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
/* Shows the times of the marked day, says the marked time in words and asks for one before confirming. */
document.querySelectorAll('[data-txn-call]').forEach(function (form) {
  var page = form.closest('.ak-txn-call'), error = form.querySelector('.ak-field__error'), ok = page.querySelector('[data-txn-ok]');
  var none = page.querySelector('[data-txn-none]'), chosen = page.querySelector('[data-txn-chosen]');
  function update() {
    var day = form.querySelector('input[name="day"]:checked');
    form.querySelectorAll('[data-txn-windows]').forEach(function (set) {
      var off = set.getAttribute('data-txn-windows') !== day.value;
      set.hidden = off;
      set.disabled = off; // a time of another day must not stay marked unseen
    });
    var slot = form.querySelector('[data-txn-windows]:not([hidden]) input[name="slot"]:checked');
    none.hidden = !!slot; chosen.hidden = !slot; ok.hidden = true;
    if (!slot) return;
    error.hidden = true;
    chosen.textContent = day.parentNode.querySelector('[data-txn-day]').textContent + ' · ' + slot.parentNode.textContent.trim() + ' · ' + form.elements.zone.value;
  }
  form.addEventListener('change', update);
  form.querySelector('[data-txn-next]').addEventListener('click', function () {
    var day = form.querySelector('input[name="day"][value="c"]');
    day.checked = true; update(); day.focus();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var slot = form.querySelector('[data-txn-windows]:not([hidden]) input[name="slot"]:checked');
    error.hidden = !!slot; ok.hidden = !slot;
    if (!slot) form.querySelector('input[name="day"]:checked').focus();
  });
});
</script>
