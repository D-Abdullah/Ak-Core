<!-- @dsCard group="Templates" height=2168 subtitle="All notifications as a page: by day, with a filter for unread ones and mark as read" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب الإشعارات|Notifications template}}</p>
<div class="ak-shell ak-acc" data-ak-platform="web" data-ak-component="TemplateNotifications" data-ak-variant="default">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-iconbtn ak-topnav__keep" data-variant="ghost" href="#" aria-label="{{t:حسابي: ليلى حسن|My account: Layla Hassan}}"><span class="ak-avatar" data-size="sm" aria-hidden="true">{{t:لح|LH}}</span></a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}">
    <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div>
    <nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist">
      <li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    </ul></nav>
    <div class="ak-drawer__footer"><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
  </dialog>
  <main class="ak-shell__main" id="{{id:main}}" tabindex="-1">
    <div class="ak-acc__page">
      <nav class="ak-acc__nav body-md" aria-label="{{t:حسابي|My account}}"><ul class="ak-navlist"><li><a class="ak-navitem" href="#">{{icon:user}}<span>{{t:الملف الشخصي|Profile}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:settings}}<span>{{t:الإعدادات|Settings}}</span></a></li><li><a class="ak-navitem" href="#" aria-current="page">{{icon:bell}}<span>{{t:الإشعارات|Notifications}}</span></a></li></ul></nav>
      <div class="ak-acc__body ak-acc__feed">
        <h1 class="heading-xl" id="{{id:h}}">{{t:الإشعارات|Notifications}}</h1>
        <section class="ak-notices body-sm" data-ak-component="NotificationCentre" data-ak-variant="page" aria-labelledby="{{id:l}}" data-ak-none="{{t:الإشعارات|Notifications}}" data-ak-some="{{t:الإشعارات، غير المقروءة: #n|Notifications, #n unread}}" data-ak-new="{{t:إشعار جديد: #title|New notification: #title}}" data-ak-many="{{t:إشعارات جديدة: #n|New notifications: #n}}" data-ak-all="{{t:عُلّمت كل الإشعارات كمقروءة|All notifications are marked as read}}">
          <div class="ak-notices__head"><h2 class="heading-sm" id="{{id:l}}">{{t:أسئلة وردود على طلباتك|Questions and replies on your requests}}</h2><a class="ak-iconbtn" data-variant="ghost" href="#" aria-label="{{t:إعدادات الإشعارات|Notification settings}}">{{icon:settings}}</a></div>
          <div class="ak-notices__tools"><fieldset class="ak-segmented"><legend class="ak-sr-only">{{t:عرض الإشعارات|Show notifications}}</legend><label><input type="radio" name="{{id:f}}" value="all" checked>{{t:الكل|All}}</label><label><input type="radio" name="{{id:f}}" value="unread">{{t:غير المقروءة|Unread}}</label></fieldset><button type="button" class="ak-btn" data-variant="ghost" data-size="sm" data-ak-notices-read>{{t:تعليم الكل كمقروء|Mark all as read}}</button></div>
          <div class="ak-notices__body">
        <div class="ak-notices__day"><h3 class="caption" id="{{id:d1}}">{{t:اليوم|Today}}</h3><ul aria-labelledby="{{id:d1}}">
            <li class="ak-notice" data-id="n1" data-unread><span class="ak-notice__dot" aria-hidden="true"></span><div class="ak-notice__text"><p class="ak-notice__title"><span class="ak-notice__state ak-sr-only">{{t:غير مقروء: |Unread: }}</span><a class="ak-link" data-standalone href="#">{{t:تأكّد مخطط غرفة القراءة|The reading room plan is confirmed}}</a></p><p>{{t:أكّده عمر نبيل بعد إضافة عرض المخرج.|Omar Nabil confirmed it after the exit width was added.}}</p><time class="caption" datetime="2027-03-03T10:30">{{t:10:30 ص|10:30 AM}}</time></div><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-notice-read aria-label="{{t:تعليم كمقروء: تأكّد المخطط|Mark as read: the plan is confirmed}}">{{icon:check}}</button></li>
            <li class="ak-notice" data-id="n2" data-unread><span class="ak-notice__dot" aria-hidden="true"></span><div class="ak-notice__text"><p class="ak-notice__title"><span class="ak-notice__state ak-sr-only">{{t:غير مقروء: |Unread: }}</span><a class="ak-link" data-standalone href="#">{{t:موعد الرد على الطلب 1045 يوم 5 مارس|Request 1045 is due for a reply on 5 March}}</a></p><p>{{t:تحديث سياسة السجلات · مشروع الأرز|Update the records policy · Project Cedar}}</p><time class="caption" datetime="2027-03-03T08:00">{{t:8:00 ص|8:00 AM}}</time></div><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-notice-read aria-label="{{t:تعليم كمقروء: موعد الرد على الطلب 1045|Mark as read: request 1045 is due}}">{{icon:check}}</button></li>
        </ul></div>
        <div class="ak-notices__day"><h3 class="caption" id="{{id:d2}}">{{t:أمس|Yesterday}}</h3><ul aria-labelledby="{{id:d2}}">
            <li class="ak-notice" data-id="n3"><span class="ak-notice__dot" aria-hidden="true"></span><div class="ak-notice__text"><p class="ak-notice__title"><span class="ak-notice__state ak-sr-only">{{t:غير مقروء: |Unread: }}</span><a class="ak-link" data-standalone href="#">{{t:سأل عمر عن عرض المخرج|Omar asked how wide the exit is}}</a></p><p>{{t:الطلب 1042 · مشروع أطلس|Request 1042 · Project Atlas}}</p><time class="caption" datetime="2027-03-02T11:05">{{t:11:05 ص|11:05 AM}}</time></div></li>
            <li class="ak-notice" data-id="n4"><span class="ak-notice__dot" aria-hidden="true"></span><div class="ak-notice__text"><p class="ak-notice__title"><span class="ak-notice__state ak-sr-only">{{t:غير مقروء: |Unread: }}</span><a class="ak-link" data-standalone href="#">{{t:حُدّثت قائمة فحص الجودة|The quality checklist was updated}}</a></p><time class="caption" datetime="2027-03-02T09:30">{{t:9:30 ص|9:30 AM}}</time></div></li>
        </ul></div>
        <div class="ak-notices__day"><h3 class="caption" id="{{id:d3}}">{{date:2027-03-01}}</h3><ul aria-labelledby="{{id:d3}}">
            <li class="ak-notice" data-id="n5"><span class="ak-notice__dot" aria-hidden="true"></span><div class="ak-notice__text"><p class="ak-notice__title"><span class="ak-notice__state ak-sr-only">{{t:غير مقروء: |Unread: }}</span><a class="ak-link" data-standalone href="#">{{t:صار الطلب 1042 لدى عمر نبيل|Omar Nabil took request 1042}}</a></p><time class="caption" datetime="2027-03-01T09:40">{{t:9:40 ص|9:40 AM}}</time></div></li>
        </ul></div>
          </div>
          <p class="ak-notices__none">{{t:قرأت كل الإشعارات.|You have read everything.}}</p>
          <p class="ak-sr-only" role="status" data-ak-notices-live></p>
        </section>
      </div>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
/* Notification centre behaviour: mark one or all as read, keep the number on the bell, and announce each new notification once, politely.
   The product loads, renders and saves. The list is newest first: a new notification is announced when the product adds
   its unread row (with its own data-id) above the rows that are there. Older rows added below, and rows already read, are not announced.
   While the product loads the list, it sets aria-busy="true" on .ak-notices__body: rows that come then are counted and not announced.
   It may add the loaded rows and remove the attribute in one step; rows that it adds after removing it, also in that step, are news.
   The component sends "ak-notices-read" (detail: ids) so that the product can save the change. */
document.querySelectorAll('[data-ak-component="NotificationCentre"]:not([data-ready])').forEach(function (root) {
  var list = root.querySelector('.ak-notices__body');
  if (!list) return;
  root.setAttribute('data-ready', '');
  var bell = root.querySelector('.ak-bell'), live = root.querySelector('[data-ak-notices-live]'), seen = new Set();
  var rows = function () { return [].slice.call(list.querySelectorAll('.ak-notice')); };
  var unread = function () { return rows().filter(function (row) { return row.hasAttribute('data-unread'); }); };
  var say = function (words) { live.textContent = words; };
  var count = function () {
    if (!bell) return;
    var n = unread().length, badge = bell.querySelector('.ak-bell__count');
    badge.textContent = n > 99 ? '99+' : String(n);
    badge.hidden = !n;
    bell.setAttribute('aria-label', n ? root.dataset.akSome.replace('#n', n) : root.dataset.akNone);
  };
  var read = function (some) {
    some.forEach(function (row) { row.removeAttribute('data-unread'); });
    count();
    if (some.length) root.dispatchEvent(new CustomEvent('ak-notices-read', { bubbles: true, detail: { ids: some.map(function (row) { return row.dataset.id; }) } }));
  };
  rows().forEach(function (row) { seen.add(row.dataset.id); });
  new MutationObserver(function (changes) {
    var loading = list.getAttribute('aria-busy') === 'true';
    /* the product may add rows and start or end loads in one step: the order of the changes says which rows came while nothing was loading.
       A row that was there before (taken out, or added by a load) is not news when it is drawn again or moved */
    var turns = changes.filter(function (c) { return c.target === list && c.attributeName === 'aria-busy'; });
    /* an added day group is read as it is now: a row that was put into it later belongs to its own, later change */
    var last = new Map();
    changes.forEach(function (c, i) { c.addedNodes.forEach(function (node) { last.set(node, i); }); });
    var each = function (nodes, i, run) {
      nodes.forEach(function (node) {
        if (node.nodeType !== 1) return;
        if (node.matches('.ak-notice')) run(node.dataset.id);
        node.querySelectorAll('.ak-notice').forEach(function (row) {
          for (var el = row; el !== node; el = el.parentNode) if (last.get(el) > i) return;
          run(row.dataset.id);
        });
      });
    };
    var there = new Set(), news = new Set(), later = new Set(), turn = 0, busy = turns.length ? turns[0].oldValue === 'true' : loading;
    if (turns.length) changes.forEach(function (c, i) {
      if (c === turns[turn]) { turn++; busy = turn < turns.length ? turns[turn].oldValue === 'true' : loading; return; }
      each(c.removedNodes, i, function (id) { if (!news.has(id)) there.add(id); });
      each(c.addedNodes, i, function (id) {
        if (news.has(id)) return;
        if (busy && news.size && !seen.has(id) && !there.has(id)) later.add(id);
        if (busy || there.has(id)) there.add(id); else news.add(id);
      });
    });
    var isNews = function (row) { return !seen.has(row.dataset.id) && (!turns.length || news.has(row.dataset.id)); };
    /* news stands above the rows that are there; what a later load put on top of it does not count */
    var all = rows(), first = all.findIndex(function (row) { return !isNews(row) && !later.has(row.dataset.id); });
    var fresh = loading && !turns.length ? [] : all.filter(function (row, i) { return isNews(row) && row.hasAttribute('data-unread') && (first < 0 || i < first); });
    all.forEach(function (row) { seen.add(row.dataset.id); });
    count();
    if (fresh.length) say(fresh.length === 1 ? root.dataset.akNew.replace('#title', function () { return fresh[0].querySelector('.ak-notice__title a').textContent; }) : root.dataset.akMany.replace('#n', fresh.length));
  }).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy'], attributeOldValue: true });
  /* on a phone the panel covers the page, so it closes when the focus leaves it: a focus behind it would not be seen */
  var panel = root.querySelector('.ak-notices[popover]');
  if (panel) panel.addEventListener('focusout', function (e) { if (e.relatedTarget && !panel.contains(e.relatedTarget) && e.relatedTarget !== bell) panel.hidePopover(); });
  root.addEventListener('click', function (e) {
    var one = e.target.closest('[data-ak-notice-read]'), all = e.target.closest('[data-ak-notices-read]');
    if (all) { read(unread()); say(root.dataset.akAll); }
    if (!one) return;
    var row = one.closest('.ak-notice'), after = unread().filter(function (other) { return other !== row; });
    read([row]);
    /* the button is gone now, so the focus goes to the next unread row, or to this row's link; a hidden row cannot take it */
    var next = after[0] && after[0].querySelector('[data-ak-notice-read]');
    (next || (row.checkVisibility() ? row.querySelector('a') : root.querySelector('input:checked'))).focus();
  });
});
</script>
