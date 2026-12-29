<!-- @dsCard group="Overlays" height=1420 subtitle="Bell with the number of unread notifications; the list by day with read and unread, a filter, mark as read and a link to the settings; a panel when wide, the whole screen on a phone" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:مركز الإشعارات|Notification centre}}</p>
<div data-ak-component="NotificationCentre" data-ak-variant="bell" data-ak-none="{{t:الإشعارات|Notifications}}" data-ak-some="{{t:الإشعارات، غير المقروءة: #n|Notifications, #n unread}}" data-ak-new="{{t:إشعار جديد: #title|New notification: #title}}" data-ak-many="{{t:إشعارات جديدة: #n|New notifications: #n}}" data-ak-all="{{t:عُلّمت كل الإشعارات كمقروءة|All notifications are marked as read}}">
  <button type="button" class="ak-iconbtn ak-bell" data-variant="secondary" popovertarget="{{id:pop}}" aria-label="{{t:الإشعارات، غير المقروءة: 2|Notifications, 2 unread}}">{{icon:bell}}<span class="ak-badge caption ak-bell__count" data-tone="accent" aria-hidden="true">2</span></button>
  <div class="ak-notices body-sm" popover id="{{id:pop}}" role="dialog" aria-labelledby="{{id:ph}}">
    <div class="ak-notices__head"><h3 class="heading-sm" id="{{id:ph}}">{{t:الإشعارات|Notifications}}</h3><a class="ak-iconbtn" data-variant="ghost" href="#" aria-label="{{t:إعدادات الإشعارات|Notification settings}}">{{icon:settings}}</a><button type="button" class="ak-iconbtn" data-variant="ghost" popovertarget="{{id:pop}}" popovertargetaction="hide" aria-label="{{t:إغلاق|Close}}">{{icon:close}}</button></div>
    <div class="ak-notices__tools"><fieldset class="ak-segmented"><legend class="ak-sr-only">{{t:عرض|Show}}</legend><label><input type="radio" name="{{id:pf}}" value="all" checked>{{t:الكل|All}}</label><label><input type="radio" name="{{id:pf}}" value="unread">{{t:غير المقروءة|Unread}}</label></fieldset><button type="button" class="ak-btn" data-variant="ghost" data-size="sm" data-ak-notices-read>{{t:تعليم الكل كمقروء|Mark all as read}}</button></div>
    <div class="ak-notices__body">
      <div class="ak-notices__day"><h4 class="caption" id="{{id:pd1}}">{{t:اليوم|Today}}</h4><ul aria-labelledby="{{id:pd1}}">
        <li class="ak-notice" data-id="n1" data-unread><span class="ak-notice__dot" aria-hidden="true"></span><div class="ak-notice__text"><p class="ak-notice__title"><span class="ak-notice__state ak-sr-only">{{t:غير مقروء: |Unread: }}</span><a class="ak-link" data-standalone href="#">{{t:سأل عمر عن عرض المخرج|Omar asked how wide the exit is}}</a></p><p>{{t:الطلب 1042 · مشروع أطلس|Request 1042 · Project Atlas}}</p><time class="caption" datetime="2027-03-02T11:05">{{t:11:05 ص|11:05 AM}}</time></div><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-notice-read aria-label="{{t:تعليم كمقروء: سأل عمر عن عرض المخرج|Mark as read: Omar asked how wide the exit is}}">{{icon:check}}</button></li>
        <li class="ak-notice" data-id="n2"><span class="ak-notice__dot" aria-hidden="true"></span><div class="ak-notice__text"><p class="ak-notice__title"><span class="ak-notice__state ak-sr-only">{{t:غير مقروء: |Unread: }}</span><a class="ak-link" data-standalone href="#">{{t:حُدّثت قائمة فحص الجودة|The quality checklist was updated}}</a></p><time class="caption" datetime="2027-03-02T09:30">{{t:9:30 ص|9:30 AM}}</time></div></li>
      </ul></div>
      <div class="ak-notices__day"><h4 class="caption" id="{{id:pd2}}">{{t:أمس|Yesterday}}</h4><ul aria-labelledby="{{id:pd2}}">
        <li class="ak-notice" data-id="n3" data-unread><span class="ak-notice__dot" aria-hidden="true"></span><div class="ak-notice__text"><p class="ak-notice__title"><span class="ak-notice__state ak-sr-only">{{t:غير مقروء: |Unread: }}</span><a class="ak-link" data-standalone href="#">{{t:ليلى أرفقت نسخة جديدة من المخطط|Layla attached a new version of the plan}}</a></p><time class="caption" datetime="2027-03-01T16:12">{{t:4:12 م|4:12 PM}}</time></div><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-notice-read aria-label="{{t:تعليم كمقروء: نسخة جديدة من المخطط|Mark as read: a new version of the plan}}">{{icon:check}}</button></li>
      </ul></div>
    </div>
    <p class="ak-notices__none">{{t:قرأت كل الإشعارات.|You have read everything.}}</p>
  </div>
  <p class="ak-sr-only" role="status" data-ak-notices-live></p>
</div>
<p class="pv-label">{{t:صفحة على الهاتف|A page on a phone}}</p>
<section class="ak-notices body-sm" data-ak-component="NotificationCentre" data-ak-variant="page" aria-labelledby="{{id:h}}" data-ak-none="{{t:الإشعارات|Notifications}}" data-ak-some="{{t:الإشعارات، غير المقروءة: #n|Notifications, #n unread}}" data-ak-new="{{t:إشعار جديد: #title|New notification: #title}}" data-ak-many="{{t:إشعارات جديدة: #n|New notifications: #n}}" data-ak-all="{{t:عُلّمت كل الإشعارات كمقروءة|All notifications are marked as read}}">
  <div class="ak-notices__head"><h3 class="heading-sm" id="{{id:h}}">{{t:كل الإشعارات|All notifications}}</h3><a class="ak-iconbtn" data-variant="ghost" href="#" aria-label="{{t:إعدادات الإشعارات|Notification settings}}">{{icon:settings}}</a></div>
  <div class="ak-notices__tools"><fieldset class="ak-segmented"><legend class="ak-sr-only">{{t:عرض الإشعارات|Show notifications}}</legend><label><input type="radio" name="{{id:f}}" value="all" checked>{{t:الكل|All}}</label><label><input type="radio" name="{{id:f}}" value="unread">{{t:غير المقروءة|Unread}}</label></fieldset><button type="button" class="ak-btn" data-variant="ghost" data-size="sm" data-ak-notices-read>{{t:تعليم الكل كمقروء|Mark all as read}}</button></div>
  <div class="ak-notices__body">
    <div class="ak-notices__day"><h4 class="caption" id="{{id:d1}}">{{t:اليوم|Today}}</h4><ul aria-labelledby="{{id:d1}}">
      <li class="ak-notice" data-id="p1" data-unread><span class="ak-notice__dot" aria-hidden="true"></span><div class="ak-notice__text"><p class="ak-notice__title"><span class="ak-notice__state ak-sr-only">{{t:غير مقروء: |Unread: }}</span><a class="ak-link" data-standalone href="#">{{t:تأكّد مخطط غرفة القراءة|The reading room plan is confirmed}}</a></p><p>{{t:أكّده عمر نبيل بعد إضافة عرض المخرج.|Omar Nabil confirmed it after the exit width was added.}}</p><time class="caption" datetime="2027-03-03T10:30">{{t:10:30 ص|10:30 AM}}</time></div><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-notice-read aria-label="{{t:تعليم كمقروء: تأكّد المخطط|Mark as read: the plan is confirmed}}">{{icon:check}}</button></li>
      <li class="ak-notice" data-id="p2"><span class="ak-notice__dot" aria-hidden="true"></span><div class="ak-notice__text"><p class="ak-notice__title"><span class="ak-notice__state ak-sr-only">{{t:غير مقروء: |Unread: }}</span><a class="ak-link" data-standalone href="#">{{t:موعد الرد على الطلب 1045 يوم 5 مارس|Request 1045 is due for a reply on 5 March}}</a></p><time class="caption" datetime="2027-03-03T08:00">{{t:8:00 ص|8:00 AM}}</time></div></li>
    </ul></div>
  </div>
  <p class="ak-notices__none">{{t:قرأت كل الإشعارات.|You have read everything.}}</p>
  <p class="ak-sr-only" role="status" data-ak-notices-live></p>
</section>
<p class="pv-label">{{t:التحميل، ولا إشعارات، وتعذّر التحميل|Loading, nothing yet, and could not load}}</p>
<div class="ak-card-grid">
  <div class="ak-notices ak-skel body-sm" aria-busy="true" data-ak-component="NotificationCentre" data-ak-variant="loading"><p class="ak-sr-only">{{t:جارٍ تحميل الإشعارات|Loading notifications}}</p><div class="ak-notice"><span></span><div class="ak-skel"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="short"></span></div></div><div class="ak-notice"><span></span><div class="ak-skel"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="short"></span></div></div></div>
  <div class="ak-notices" data-ak-component="NotificationCentre" data-ak-variant="empty"><div class="ak-state"><span class="ak-state__art" aria-hidden="true">{{icon:bell}}</span><h3 class="heading-sm">{{t:لا إشعارات بعد|No notifications yet}}</h3><p class="body-sm">{{t:تصلك هنا الأسئلة والردود على طلباتك.|Questions and replies on your requests arrive here.}}</p><div class="ak-state__actions"><a class="ak-btn" data-variant="secondary" data-size="sm" href="#">{{t:إعدادات الإشعارات|Notification settings}}</a></div></div></div>
  <div class="ak-notices" data-ak-component="NotificationCentre" data-ak-variant="error"><div class="ak-state" data-tone="danger" role="alert"><span class="ak-state__art" aria-hidden="true">{{icon:alert-octagon}}</span><h3 class="heading-sm">{{t:تعذّر تحميل الإشعارات|Notifications did not load}}</h3><p class="body-sm">{{t:تحقّق من الاتصال ثم أعد المحاولة. لم يضِع أي إشعار.|Check your connection and try again. No notification is lost.}}</p><div class="ak-state__actions"><button type="button" class="ak-btn" data-variant="secondary" data-size="sm">{{icon:refresh}}<span>{{t:إعادة المحاولة|Try again}}</span></button></div></div></div>
</div>
<!--/PANEL-->
<script>
/* Notification centre behaviour: mark one or all as read, keep the number on the bell, and announce each new notification once, politely.
   The product loads, renders and saves. The list is newest first: a new notification is announced when the product adds
   its unread row (with its own data-id) above the rows that are there. Older rows added below, and rows already read, are not announced.
   While the product loads the list, it sets aria-busy="true" on .ak-notices__body: rows that come then are counted and not announced.
   It may add the loaded rows and remove the attribute in one step; rows that it adds after removing it, also in that step, are news.
   Every row after that is announced, also into an empty list. Without the attribute, every new unread row is announced, the first load too.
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
