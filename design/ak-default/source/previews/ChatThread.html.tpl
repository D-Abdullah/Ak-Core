<!-- @dsCard group="Data" height=900 subtitle="A conversation between people: own and other messages, day and system lines, sent, delivered, read and failed with a retry, attachment, reply, writing indicator, new messages while reading older ones, input row" -->
<!--PANEL-->
<p class="pv-title overline">{{t:محادثة|Chat thread}}</p>
<section class="ak-chat ak-thread body-sm" aria-labelledby="{{id:h}}" data-ak-component="ChatThread" data-ak-variant="two-people">
  <div class="ak-thread__head"><span class="ak-avatar caption" aria-hidden="true">{{t:ع|ON}}</span><div><h3 class="heading-sm" id="{{id:h}}">{{t:عمر نبيل|Omar Nabil}}</h3><p class="caption">{{t:مراجع · تحديث السياسة|Reviewer · Policy update}}</p></div></div>
  <div class="ak-chat__log" role="log" aria-live="polite" aria-relevant="additions" aria-label="{{t:الرسائل|Messages}}" tabindex="0">
    <p class="ak-thread__day caption"><span>{{t:الاثنين 2 مارس|Monday 2 March}}</span></p>
    <p class="ak-thread__system caption">{{t:أُرسل الطلب <span class="ak-id">REQ-2026-004815</span> إلى عمر نبيل.|Request <span class="ak-id">REQ-2026-004815</span> was sent to Omar Nabil.}}</p>
    <div class="ak-msg" data-from="me" id="{{id:m1}}">
      <p class="ak-msg__who ak-sr-only">{{t:أنت|You}}</p>
      <div class="ak-msg__bubble">
        <p class="ak-msg__text">{{t:مرحبًا عمر، هذه النسخة الثالثة من سياسة المشتريات. التغيير في البند 4 فقط.|Hello Omar, this is the third version of the purchasing policy. Only section 4 changed.}}</p>
      </div>
      <p class="ak-msg__meta caption"><time>9:02</time><span>{{t:قُرئت|Read}}</span></p>
    </div>
    <div class="ak-msg" data-from="them" id="{{id:m2}}">
      <p class="ak-msg__who caption">{{t:عمر نبيل|Omar Nabil}}</p>
      <div class="ak-msg__bubble">
        <p class="ak-msg__text">{{t:وصلت. سأقرأ البند 4 اليوم وأرسل ملاحظاتي قبل نهاية الدوام.|Got it. I will read section 4 today and send my notes before the end of the day.}}</p>
      </div>
      <p class="ak-msg__meta caption"><time>9:14</time><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-reply aria-label="{{t:الرد على هذه الرسالة|Reply to this message}}">{{icon:corner-down-left}}</button></p>
    </div>
    <p class="ak-thread__day caption"><span>{{t:اليوم|Today}}</span></p>
    <div class="ak-msg" data-from="them" id="{{id:m3}}">
      <p class="ak-msg__who caption">{{t:عمر نبيل|Omar Nabil}}</p>
      <div class="ak-msg__bubble">
        <p class="ak-msg__text">{{t:لدي سؤال واحد: هل ينطبق الحد الجديد على الطلبات المفتوحة أيضًا؟|I have one question: does the new limit also apply to requests that are already open?}}</p>
      </div>
      <p class="ak-msg__meta caption"><time>8:40</time><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-reply aria-label="{{t:الرد على هذه الرسالة|Reply to this message}}">{{icon:corner-down-left}}</button></p>
    </div>
    <div class="ak-msg" data-from="me" id="{{id:m4}}">
      <p class="ak-msg__who ak-sr-only">{{t:أنت|You}}</p>
      <div class="ak-msg__bubble">
        <blockquote class="ak-msg__quote caption">{{t:هل ينطبق الحد الجديد على الطلبات المفتوحة أيضًا؟|Does the new limit also apply to open requests?}}</blockquote>
        <p class="ak-msg__text">{{t:لا، على الطلبات الجديدة فقط ابتداءً من 1 أبريل.|No, only to new requests from 1 April.}}</p>
        <a class="ak-msg__file" href="#">{{icon:file}}<span><bdi dir="ltr">policy-v3.pdf</bdi> · <bdi dir="ltr">240 KB</bdi></span></a>
      </div>
      <p class="ak-msg__meta caption"><time>8:52</time><span>{{t:وصلت|Delivered}}</span></p>
    </div>
    <div class="ak-msg" data-from="me" id="{{id:m5}}" data-state="failed">
      <p class="ak-msg__who ak-sr-only">{{t:أنت|You}}</p>
      <div class="ak-msg__bubble">
        <p class="ak-msg__text">{{t:أضفت هذا إلى ملخص التغييرات.|I added this to the summary of changes.}}</p>
      </div>
      <p class="ak-msg__meta caption"><time>8:53</time><span class="ak-msg__failed">{{icon:alert-octagon}}<span>{{t:لم تُرسل|Not sent}}</span></span><button type="button" class="ak-btn" data-variant="link" data-size="sm" data-ak-retry>{{t:إعادة الإرسال|Send again}}</button></p>
    </div>
    <div class="ak-msg" data-from="them" aria-busy="true"><p class="ak-msg__who caption">{{t:عمر نبيل يكتب…|Omar Nabil is writing…}}</p><div class="ak-msg__bubble"><span class="ak-typing" aria-hidden="true"><i></i><i></i><i></i></span></div></div>
  </div>
  <button type="button" class="ak-btn ak-thread__new" data-variant="secondary" data-size="sm" data-ak-new="{{t:رسائل جديدة: #n|New messages: #n}}" hidden></button>
  <form class="ak-chat__composer" aria-label="{{t:رسالة إلى عمر نبيل|Message Omar Nabil}}">
    <div class="ak-thread__replying caption" data-ak-replying hidden><p>{{t:ردًا على:|Replying to:}} <q></q></p><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-reply-cancel aria-label="{{t:إلغاء الرد|Cancel the reply}}">{{icon:close}}</button></div>
    <div class="ak-control" data-multiline><textarea rows="1" aria-label="{{t:رسالتك|Your message}}" placeholder="{{t:اكتب رسالة|Write a message}}"></textarea><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إرفاق ملف|Attach a file}}">{{icon:upload}}</button><button type="submit" class="ak-iconbtn" data-variant="secondary" aria-label="{{t:إرسال|Send}}">{{icon:send}}</button></div>
  </form>
</section>
<!--/PANEL-->
<script>
/* Chat thread behaviour. The product adds, changes and removes messages; this keeps the reader in place. At the end of the conversation a new message scrolls
   into view; while older ones are being read nothing moves and a button counts the new ones. Earlier messages put above the others are history: they are not
   counted, and the message being read stays where it is. Reply and cancel, Enter to send (Shift+Enter is a new line).
   It only announces what the person did: "ak-send" (detail: text, replyTo) and "ak-retry" (detail: id). It sends nothing itself. */
document.querySelectorAll('[data-ak-component="ChatThread"]:not([data-ready])').forEach(function (root) {
  root.setAttribute('data-ready', '');
  var log = root.querySelector('.ak-chat__log'), more = root.querySelector('[data-ak-new]'), form = root.querySelector('form'), box = form.querySelector('textarea');
  var replying = form.querySelector('[data-ak-replying]'), replyTo = null, unread = 0, atEnd = true, held = null;
  var send = function (name, detail) { root.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail })); };
  var top = function (message) { return message.getBoundingClientRect().top - log.getBoundingClientRect().top; };
  /* the first message in view and its distance from the upper edge: the place of the reader */
  var hold = function () {
    var edge = log.getBoundingClientRect().top, message = [].find.call(log.querySelectorAll('.ak-msg'), function (m) { return m.getBoundingClientRect().bottom > edge; });
    held = message ? { message: message, top: top(message) } : null;
  };
  var end = function () { log.scrollTop = log.scrollHeight; atEnd = true; unread = 0; more.hidden = true; };
  log.addEventListener('scroll', function () {
    atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 8;
    if (atEnd) { unread = 0; more.hidden = true; } else hold();
  }, { passive: true });
  new MutationObserver(function (changes) {
    var added = [];
    changes.forEach(function (c) { c.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.classList.contains('ak-msg') && !n.hasAttribute('aria-busy')) added.push(n); }); });
    if (!added.length) return;
    var known = [].filter.call(log.querySelectorAll('.ak-msg:not([aria-busy])'), function (m) { return !added.includes(m); }).pop();
    var fresh = added.filter(function (n) { return !known || known.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING; });
    if (atEnd || fresh.some(function (n) { return n.getAttribute('data-from') === 'me'; })) { end(); return; }
    if (held && held.message.isConnected) log.scrollTo({ top: log.scrollTop + top(held.message) - held.top, behavior: 'instant' });
    if (!fresh.length) return;
    unread += fresh.length; more.textContent = more.getAttribute('data-ak-new').replace('#n', unread); more.hidden = false;
  }).observe(log, { childList: true });
  more.addEventListener('click', function () { end(); log.focus(); });
  var cancel = function () { replyTo = null; replying.hidden = true; };
  root.addEventListener('click', function (e) {
    var reply = e.target.closest('[data-ak-reply]'), again = e.target.closest('[data-ak-retry]');
    if (reply) {
      var message = reply.closest('.ak-msg'); replyTo = message.id; replying.hidden = false;
      replying.querySelector('q').textContent = message.querySelector('.ak-msg__text').textContent; box.focus();
    }
    if (again) send('ak-retry', { id: again.closest('.ak-msg').id });
    if (e.target.closest('[data-ak-reply-cancel]')) { cancel(); box.focus(); }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = box.value.trim(); if (!text) { box.focus(); return; }
    send('ak-send', { text: text, replyTo: replyTo }); box.value = ''; cancel(); box.focus();
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
    if (e.key === 'Escape' && replyTo !== null) { e.preventDefault(); cancel(); }
  });
  end();
});
</script>
