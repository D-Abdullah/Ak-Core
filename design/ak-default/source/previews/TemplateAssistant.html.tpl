<!-- @dsCard group="Templates" height=1100 subtitle="Assistant page: answers with sources, a running answer with Stop, a failed answer with Try again, and the records that were read" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب صفحة المساعد|Assistant page template}}</p>
<div class="ak-shell ak-shell--admin ak-wrk body-sm" data-ak-platform="admin" data-ak-component="TemplateAssistant" data-ak-variant="conversation">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <aside class="ak-sidebar"><div class="ak-sidebar__head"><span class="ak-topnav__brand ak-sidebar__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span></div><nav class="ak-sidebar__body" aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-navlist"><li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:اليوم|Today}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:ticket}}<span>{{t:الطلبات|Requests}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li><li><a class="ak-navitem" href="#" aria-current="page">{{icon:sparkle}}<span>{{t:المساعد|Assistant}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li></ul></nav><div class="ak-sidebar__foot"><a class="ak-navitem" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div></aside>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}"><div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div><nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist"><li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:اليوم|Today}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:ticket}}<span>{{t:الطلبات|Requests}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li><li><a class="ak-navitem" href="#" aria-current="page">{{icon:sparkle}}<span>{{t:المساعد|Assistant}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li></ul></nav><div class="ak-drawer__footer"><a class="ak-navitem" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div></dialog>
  <main class="ak-shell__main" id="{{id:main}}" tabindex="-1">
    <div class="ak-pagehead"><div><button type="button" class="ak-iconbtn ak-shell__menu" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button><div class="ak-wrk-head"><h1 class="heading-lg">{{t:المساعد|Assistant}}</h1><p class="ak-wrk-head__sub">{{t:يجيب من طلباتك ومستنداتك، ويذكر مصدر كل إجابة.|Answers from your requests and documents, and names where each answer came from.}}</p></div></div><div class="ak-pagehead__actions"><a class="ak-btn" data-variant="primary" href="#{{id:q}}">{{t:اسأل سؤالًا|Ask a question}}</a></div></div>
    <div class="ak-wrk-today">
      <section class="ak-chat ak-wrk-chat" aria-label="{{t:محادثة المساعد|Assistant conversation}}">
        <div class="ak-chat__log" role="log" aria-label="{{t:الرسائل|Messages}}" aria-live="polite" aria-relevant="additions" data-log><div class="ak-msg" data-from="user"><p class="ak-sr-only">{{t:أنت|You}}</p><div class="ak-msg__bubble"><p>{{t:ما الذي يستحق الرد غدًا؟|What is due tomorrow?}}</p></div></div><div class="ak-msg" data-from="assistant"><p class="ak-msg__who caption">{{icon:sparkle}}<span>{{t:المساعد (ذكاء اصطناعي)|Assistant (AI)}}</span></p><div class="ak-msg__bubble"><p>{{t:الطلب 1042 فقط. تنتظر ليلى حسن الرد غدًا، 3 مارس، وعرض مخرج الطوارئ غير مكتوب في المخطط.|Only request 1042. Layla Hassan expects an answer tomorrow, 3 March, and the emergency exit width is not on the plan.}}</p><ul class="ak-msg__sources caption" aria-label="{{t:المصادر|Sources}}"><li><a href="#">{{icon:ticket}}<span>{{t:الطلب 1042|Request 1042}}</span></a></li><li><a href="#">{{icon:file}}<span>{{t:مخطط غرفة القراءة|Reading room floor plan}}</span></a></li></ul></div></div><div class="ak-msg" data-from="user"><p class="ak-sr-only">{{t:أنت|You}}</p><div class="ak-msg__bubble"><p>{{t:لخّص سياسة السجلات|Summarize the records policy}}</p></div></div><div class="ak-msg" data-from="assistant" data-state="failed" data-failed><p class="ak-msg__who caption">{{icon:sparkle}}<span>{{t:المساعد (ذكاء اصطناعي)|Assistant (AI)}}</span></p><div class="ak-msg__bubble"><p class="ak-msg__failed">{{icon:alert-octagon}}<span>{{t:لم تصل الإجابة.|The answer did not arrive.}}</span></p><p>{{t:انقطع الاتصال بمستنداتك. سؤالك محفوظ.|The connection to your documents dropped. Your question is kept.}}</p></div><div class="ak-msg__tools"><button type="button" class="ak-btn" data-size="sm" data-variant="secondary" data-retry>{{t:حاول مرة أخرى|Try again}}</button></div></div><div class="ak-msg" data-from="user"><p class="ak-sr-only">{{t:أنت|You}}</p><div class="ak-msg__bubble"><p>{{t:ماذا وصل هذا الأسبوع؟|What came in this week?}}</p></div></div><div class="ak-msg" data-from="assistant" aria-busy="true" data-writing><p class="ak-msg__who caption">{{icon:sparkle}}<span>{{t:المساعد (ذكاء اصطناعي)|Assistant (AI)}}</span></p><div class="ak-msg__bubble"><p>{{t:وصلت 4 طلبات هذا الأسبوع، منها طلبان بلا مسؤول:|4 requests came in this week, and 2 have no one on them:}}</p><span class="ak-typing" aria-hidden="true"><i></i><i></i><i></i></span></div></div></div>
        <div hidden><template data-reply="{{t:ما الذي يستحق الرد غدًا؟|What is due tomorrow?}}"><p>{{t:الطلب 1042 فقط. تنتظر ليلى حسن الرد غدًا، 3 مارس، وعرض مخرج الطوارئ غير مكتوب في المخطط.|Only request 1042. Layla Hassan expects an answer tomorrow, 3 March, and the emergency exit width is not on the plan.}}</p><ul class="ak-msg__sources caption" aria-label="{{t:المصادر|Sources}}"><li><a href="#">{{icon:ticket}}<span>{{t:الطلب 1042|Request 1042}}</span></a></li><li><a href="#">{{icon:file}}<span>{{t:مخطط غرفة القراءة|Reading room floor plan}}</span></a></li></ul></template><template data-reply="{{t:لخّص سياسة السجلات|Summarize the records policy}}" data-retry-answer><p>{{t:تُحفظ السجلات خمس سنوات بعد إغلاق الطلب، ولا يحذفها إلا المسؤول عنها. تحديث السياسة ينتظر الرد قبل 5 مارس. نص للعرض.|Records are kept for five years after a request closes, and only their owner can delete them. The policy update is due on 5 March. Sample text.}}</p><ul class="ak-msg__sources caption" aria-label="{{t:المصادر|Sources}}"><li><a href="#">{{icon:ticket}}<span>{{t:الطلب 1045|Request 1045}}</span></a></li><li><a href="#">{{icon:file}}<span>{{t:سياسة السجلات|Records policy}}</span></a></li></ul></template><template data-reply="{{t:ماذا وصل هذا الأسبوع؟|What came in this week?}}"><p>{{t:وصلت 4 طلبات هذا الأسبوع، منها طلبان بلا مسؤول. نص للعرض.|4 requests came in this week, and 2 have no one on them. Sample text.}}</p><ul class="ak-msg__sources caption" aria-label="{{t:المصادر|Sources}}"><li><a href="#">{{icon:list}}<span>{{t:قائمة الطلبات|Requests list}}</span></a></li></ul></template><template data-reply-other><p>{{t:هذا نموذج للعرض يجيب عن أسئلته المُعدَّة فقط. في المنتج يأتي الجواب من خدمته.|This is a sample: it answers only its prepared questions. In a product the answer comes from its own service.}}</p></template><template data-stopmark><p class="caption" data-mark-stopped>{{t:أوقفتَ هذه الإجابة.|You stopped this answer.}}</p></template></div>
        <form class="ak-chat__composer" novalidate aria-label="{{t:رسالة إلى المساعد|Message the assistant}}">
          <div class="ak-control" data-multiline><textarea rows="2" id="{{id:q}}" aria-label="{{t:سؤالك|Your question}}" placeholder="{{t:اسأل عن طلب أو مستند|Ask about a request or a document}}"></textarea><button type="button" class="ak-iconbtn" data-variant="secondary" data-stop aria-label="{{t:أوقف الإجابة|Stop answering}}">{{icon:stop}}</button><button type="submit" class="ak-iconbtn" data-variant="secondary" data-send hidden aria-label="{{t:أرسل السؤال|Send question}}">{{icon:mail}}</button></div>
          <p class="ak-chat__note caption" role="status" data-said data-stopped="{{t:أوقفتَ الإجابة.|You stopped the answer.}}" data-retried="{{t:وصلت الإجابة.|The answer arrived.}}" data-empty="{{t:اكتب سؤالك أولًا.|Write your question first.}}"></p>
          <p class="ak-chat__note caption">{{t:قد يخطئ المساعد. لا يرسل شيئًا إلا بعد تأكيدك.|The assistant can make mistakes. It sends nothing until you confirm.}}</p>
        </form>
      </section>
      <section class="ak-wrk-facts" aria-labelledby="{{id:r}}"><h2 class="heading-sm" id="{{id:r}}">{{t:قرأ المساعد|What the assistant read}}</h2><ul class="ak-list" aria-labelledby="{{id:r}}"><li class="ak-list__item"><span class="ak-avatar caption" data-tone="neutral" aria-hidden="true">{{icon:ticket}}</span><a class="ak-list__text" href="#"><span class="body-md">{{t:الطلب 1042|Request 1042}}</span><span class="caption">{{t:حُدّث في 2 مارس|Updated 2 March}}</span></a></li><li class="ak-list__item"><span class="ak-avatar caption" data-tone="neutral" aria-hidden="true">{{icon:file}}</span><a class="ak-list__text" href="#"><span class="body-md">{{t:مخطط غرفة القراءة|Reading room floor plan}}</span><span class="caption">{{t:النسخة 1، 1 مارس|Version 1, 1 March}}</span></a></li><li class="ak-list__item"><span class="ak-avatar caption" data-tone="neutral" aria-hidden="true">{{icon:list}}</span><a class="ak-list__text" href="#"><span class="body-md">{{t:قائمة الطلبات|Requests list}}</span><span class="caption">{{t:قُرئت قبل دقيقة|Read a minute ago}}</span></a></li></ul></section>
    </div>
  </main>
</div>
<!--/PANEL-->
<script>
// The sample answers come from the page itself; a product streams them from its own service.
document.querySelectorAll('[data-ak-component="TemplateAssistant"]').forEach(function (page) {
  var $ = function (s) { return page.querySelector(s); };
  var log = $('[data-log]'), form = $('form'), field = $('textarea'), stop = $('[data-stop]'), send = $('[data-send]'), said = $('[data-said]');
  var writing = $('[data-writing]'), pattern = writing.cloneNode(true), timer = 0;
  function busy(on) { stop.hidden = !on; send.hidden = on; }
  // On a phone the message box stays at the lower edge of the screen, so a message or a link under it is scrolled up into sight.
  function reveal(element) {
    if (getComputedStyle(form).position !== 'sticky') return;
    element.style.scrollMarginBlockEnd = form.offsetHeight + 8 + 'px'; // the 8 px leave room for the focus ring
    element.scrollIntoView({ block: 'nearest' });
  }
  log.addEventListener('focusin', function (e) { reveal(e.target); });
  function finish(message) {
    message.removeAttribute('aria-busy');
    var dots = message.querySelector('.ak-typing');
    if (dots) dots.remove();
  }
  // Puts the words and sources of one prepared reply into a message.
  function fill(message, reply) {
    var bubble = message.querySelector('.ak-msg__bubble');
    bubble.textContent = '';
    bubble.appendChild(reply.content.cloneNode(true));
  }
  function answer(message, question) {
    var found = Array.prototype.find.call(page.querySelectorAll('[data-reply]'), function (t) { return t.dataset.reply === question; });
    // the reader follows the answer while its end is in sight above the message box and the focus is not on something else in the log
    var end = message.getBoundingClientRect().bottom, at = document.activeElement;
    var follows = end > 0 && end <= form.getBoundingClientRect().top + 1 && !(log.contains(at) && !message.contains(at));
    fill(message, found || $('[data-reply-other]'));
    finish(message); writing = null; busy(false); said.textContent = said.dataset.retried;
    if (follows) reveal(message);
  }
  stop.addEventListener('click', function () {
    clearTimeout(timer);
    finish(writing); writing.querySelector('.ak-msg__bubble').appendChild($('[data-stopmark]').content.cloneNode(true)); writing = null; busy(false); said.textContent = said.dataset.stopped; field.focus();
  });
  $('[data-retry]').addEventListener('click', function () {
    var failed = $('[data-failed]');
    fill(failed, $('[data-retry-answer]'));
    failed.removeAttribute('data-state'); failed.querySelector('.ak-msg__tools').remove();
    said.textContent = said.dataset.retried; field.focus();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = field.value.trim();
    if (!text) { said.textContent = said.dataset.empty; field.focus(); return; }
    var question = log.querySelector('[data-from="user"]').cloneNode(true);
    question.querySelector('.ak-msg__bubble p').textContent = text;
    writing = pattern.cloneNode(true);
    log.append(question, writing);
    var reply = writing;
    field.value = ''; said.textContent = ''; busy(true); stop.focus(); reveal(reply);
    // the focus leaves the hidden Stop button for the message box; the page follows it only while the reader still has Stop on the screen
    timer = setTimeout(function () {
      var had = document.activeElement === stop, at = stop.getBoundingClientRect(), here = at.bottom > 0 && at.top < window.innerHeight;
      answer(reply, text); if (had) field.focus({ preventScroll: !here });
    }, 1500);
  });
  field.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!send.hidden) form.requestSubmit(); }
    if (e.key === 'Escape' && !stop.hidden) stop.click();
  });
});
</script>
