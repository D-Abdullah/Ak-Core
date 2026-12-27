<!-- @dsCard group="Templates" height=1300 subtitle="Admin record: status, due date and the next action first; tabs for the conversation, documents and details; a question that is checked before it is sent; history at the side" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب تفاصيل الإدارة|Admin detail template}}</p>
<div class="ak-shell ak-shell--admin ak-wrk body-sm" data-ak-platform="admin" data-ak-component="TemplateAdminDetail" data-ak-variant="request">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <aside class="ak-sidebar"><div class="ak-sidebar__head"><span class="ak-topnav__brand ak-sidebar__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span></div><nav class="ak-sidebar__body" aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-navlist"><li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:اليوم|Today}}</span></a></li><li><a class="ak-navitem" href="#" aria-current="page">{{icon:ticket}}<span>{{t:الطلبات|Requests}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:sparkle}}<span>{{t:المساعد|Assistant}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li></ul></nav><div class="ak-sidebar__foot"><a class="ak-navitem" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div></aside>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}"><div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div><nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist"><li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:اليوم|Today}}</span></a></li><li><a class="ak-navitem" href="#" aria-current="page">{{icon:ticket}}<span>{{t:الطلبات|Requests}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:sparkle}}<span>{{t:المساعد|Assistant}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li></ul></nav><div class="ak-drawer__footer"><a class="ak-navitem" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div></dialog>
  <main class="ak-shell__main" id="{{id:main}}" tabindex="-1">
    <nav class="ak-breadcrumbs caption" aria-label="{{t:مسار التنقل|Breadcrumb}}"><ol><li><a href="#">{{t:الطلبات|Requests}}</a></li><li><span aria-current="page" class="ak-id">1042</span></li></ol></nav>
    <div class="ak-pagehead"><div><button type="button" class="ak-iconbtn ak-shell__menu" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button><div class="ak-wrk-head"><h1 class="heading-lg">{{t:تأكيد مخطط غرفة القراءة|Confirm the reading room floor plan}}</h1><p class="ak-wrk-todo__meta"><span class="ak-status caption" data-tone="warning" data-wrap>{{t:ينتظر معلومة|Waiting for a detail}}</span><span>{{t:الطلب 1042 · مشروع أطلس|Request 1042 · Project Atlas}}</span></p></div></div><div class="ak-pagehead__actions"><a class="ak-btn" data-variant="primary" href="#{{id:q}}">{{t:اسأل ليلى عن العرض|Ask Layla for the width}}</a><button type="button" class="ak-btn" data-variant="secondary">{{t:غيّر المسؤول|Change reviewer}}</button></div></div>
    <div class="ak-alert body-sm" data-tone="warning">{{icon:alert-triangle}}<div class="ak-alert__body"><strong>{{t:الرد مستحق غدًا، 3 مارس|The answer is due tomorrow, 3 March}}</strong><p>{{t:عرض مخرج الطوارئ غير مكتوب في المخطط، ولا يمكن تأكيده بدونه.|The width of the emergency exit is not on the plan. It cannot be confirmed without it.}}</p></div><span></span></div>
    <div class="ak-wrk-today">
      <div class="ak-wrk-col"><div class="ak-tabs__list" role="tablist" aria-label="{{t:أقسام الطلب|Request sections}}"><button type="button" class="ak-tab" role="tab" id="{{id:ttalk}}" aria-controls="{{id:ptalk}}" aria-selected="true">{{t:المحادثة|Conversation}}</button><button type="button" class="ak-tab" role="tab" id="{{id:tdocs}}" aria-controls="{{id:pdocs}}" aria-selected="false" tabindex="-1">{{t:المستندات|Documents}}</button><button type="button" class="ak-tab" role="tab" id="{{id:tmore}}" aria-controls="{{id:pmore}}" aria-selected="false" tabindex="-1">{{t:التفاصيل|Details}}</button></div><div class="ak-tabs__panel" role="tabpanel" id="{{id:ptalk}}" aria-labelledby="{{id:ttalk}}" tabindex="0"><div class="ak-chat ak-thread"><div class="ak-chat__log" role="log" aria-label="{{t:المحادثة مع ليلى|Conversation with Layla}}" data-log><div class="ak-msg" data-from="them"><p class="ak-msg__who caption"><span>{{t:ليلى حسن|Layla Hassan}}</span></p><div class="ak-msg__bubble"><p>{{t:أرفقت مخطط الطابق. هل تؤكّدونه قبل الطباعة؟|I attached the floor plan. Can you confirm it before it is printed?}}</p></div><p class="ak-msg__meta caption"><time datetime="2027-03-01T09:12">{{t:1 مارس، 9:12 ص|1 Mar, 9:12 AM}}</time></p></div><div class="ak-msg" data-from="me"><p class="ak-msg__who caption"><span>{{t:أنت|You}}</span></p><div class="ak-msg__bubble"><p>{{t:استلمت المخطط، وأراجعه اليوم.|I have the plan and I will go through it today.}}</p></div><p class="ak-msg__meta caption"><time datetime="2027-03-01T09:40">{{t:1 مارس، 9:40 ص|1 Mar, 9:40 AM}}</time></p></div></div></div><form class="ak-wrk-ask-one" novalidate data-ask><div class="ak-field"><label class="label" for="{{id:q}}">{{t:سؤالك لليلى|Your question to Layla}}</label><div class="ak-control" data-multiline><textarea id="{{id:q}}" rows="3" required></textarea></div><p class="ak-field__error caption" id="{{id:qe}}" hidden>{{icon:alert-octagon}}<span>{{t:اكتب السؤال أولًا، ثم أرسله.|Write the question first, then send it.}}</span></p></div><div class="ak-wrk-send"><button type="submit" class="ak-btn" data-variant="secondary">{{icon:mail}}<span>{{t:أرسل السؤال|Send question}}</span></button><p class="caption" role="status" data-sent data-text="{{t:أُرسل سؤالك إلى ليلى.|Your question was sent to Layla.}}"></p></div></form></div><div class="ak-tabs__panel" role="tabpanel" id="{{id:pdocs}}" aria-labelledby="{{id:tdocs}}" tabindex="0" hidden><ul class="ak-list" aria-label="{{t:المستندات|Documents}}"><li class="ak-list__item"><span class="ak-avatar caption" data-tone="neutral" aria-hidden="true">{{icon:file}}</span><a class="ak-list__text" href="#"><span class="body-md">{{t:مخطط غرفة القراءة|Reading room floor plan}}</span><span class="caption">{{t:النسخة 1 · من ليلى حسن|Version 1 · from Layla Hassan}}</span></a><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:نزّل مخطط غرفة القراءة|Download Reading room floor plan}}">{{icon:download}}</button></li><li class="ak-list__item"><span class="ak-avatar caption" data-tone="neutral" aria-hidden="true">{{icon:file}}</span><a class="ak-list__text" href="#"><span class="body-md">{{t:قائمة الأثاث|Furniture list}}</span><span class="caption">{{t:النسخة 1 · من ليلى حسن|Version 1 · from Layla Hassan}}</span></a><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:نزّل قائمة الأثاث|Download Furniture list}}">{{icon:download}}</button></li></ul></div><div class="ak-tabs__panel" role="tabpanel" id="{{id:pmore}}" aria-labelledby="{{id:tmore}}" tabindex="0" hidden><dl class="ak-dl"><dt>{{t:المشروع|Project}}</dt><dd>{{t:مشروع أطلس|Project Atlas}}</dd><dt>{{t:من|From}}</dt><dd>{{t:ليلى حسن|Layla Hassan}}</dd><dt>{{t:المسؤول|With}}</dt><dd>{{t:عمر نبيل|Omar Nabil}}</dd><dt>{{t:بريد صاحب الطلب|Sender’s email}}</dt><dd><bdi>example@example.com</bdi></dd></dl></div></div>
      <aside class="ak-wrk-facts" aria-labelledby="{{id:h}}"><h2 class="heading-sm" id="{{id:h}}">{{t:ما حدث|What happened}}</h2><ol class="ak-timeline caption">
        <li><span class="ak-timeline__dot" aria-hidden="true">{{icon:user}}</span><div class="ak-timeline__body"><p>{{t:تولّى عمر نبيل الطلب|Omar Nabil took the request}}</p><time datetime="2027-03-01">{{date:2027-03-01}}</time></div></li>
        <li><span class="ak-timeline__dot" aria-hidden="true">{{icon:plus}}</span><div class="ak-timeline__body"><p>{{t:أرسلت ليلى حسن الطلب|Layla Hassan sent the request}}</p><time datetime="2027-03-01">{{date:2027-03-01}}</time></div></li>
      </ol></aside>
    </div>
  </main>
</div>
<!--/PANEL-->
<script>
document.querySelectorAll('[data-ak-component="TemplateAdminDetail"]').forEach(function (page) {
  var tabs = Array.from(page.querySelectorAll('[role="tab"]')), form = page.querySelector('[data-ask]');
  var field = form.querySelector('textarea'), error = form.querySelector('.ak-field__error'), sent = form.querySelector('[data-sent]');
  function show(tab, focus) {
    tabs.forEach(function (x) {
      var on = x === tab; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { show(tab); });
    tab.addEventListener('keydown', function (e) {
      var rtl = getComputedStyle(tab).direction === 'rtl', to = null;
      if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) to = (i + 1) % tabs.length;
      if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) to = (i + tabs.length - 1) % tabs.length;
      if (e.key === 'Home') to = 0;
      if (e.key === 'End') to = tabs.length - 1;
      if (to !== null) { e.preventDefault(); show(tabs[to], true); }
    });
  });
  // The button in the page head leads to the question box, which may be behind another tab.
  page.querySelector('.ak-pagehead a').addEventListener('click', function (e) { e.preventDefault(); show(tabs[0]); field.focus(); });
  function mark(bad) {
    error.hidden = !bad;
    if (bad) { field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', error.id); }
    else { field.removeAttribute('aria-invalid'); field.removeAttribute('aria-describedby'); }
  }
  field.addEventListener('input', function () { if (field.value.trim()) mark(false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = field.value.trim();
    mark(!text); sent.textContent = '';
    if (!text) { field.focus(); return; }
    var log = page.querySelector('[data-log]'), message = log.querySelector('[data-from="me"]').cloneNode(true);
    message.querySelector('.ak-msg__bubble p').textContent = text;
    message.querySelector('.ak-msg__meta').remove();
    log.appendChild(message); field.value = ''; sent.textContent = sent.dataset.text;
  });
});
</script>
