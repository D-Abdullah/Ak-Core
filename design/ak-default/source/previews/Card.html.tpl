<!-- @dsCard group="Data" height=436 subtitle="States: link (hover shown), focus, selectable (selected and not), unavailable (archived), loading skeleton; long titles wrap; media placeholder, meta and footer; no nested interactive traps; post card with byline; an article with a table of contents, lists, table, note, quote, figure and footnote" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:بطاقة|Card}}</p>
<div class="pv-cards">
  <article class="ak-card" data-ak-component="Card" data-ak-variant="link" data-ak-state="hover">
    <div class="ak-card__media">{{illustration:onboarding-answer}}</div>
    <h3 class="heading-sm"><a class="ak-card__link" href="#">{{t:التقرير السنوي 2026|Annual report 2026}}</a></h3>
    <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع أطلس|Project Atlas}}</span> · <span>{{t:حُدّث في 4 مارس 2027|Updated 4 Mar 2027}}</span></p>
    <div class="ak-card__foot"><span class="body-sm">{{t:3 طلبات مفتوحة|3 open requests}}</span><span class="ak-status caption" data-tone="success">{{t:نشط|Active}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="selectable">
    <label class="ak-card__select ak-check"><input type="checkbox" checked aria-labelledby="{{id:t2}}"></label>
    <h3 class="heading-sm" id="{{id:t2}}">{{t:المراجعة القياسية|Standard review}}</h3>
    <p class="body-sm">{{t:مراجع واحد وتعليقات مكتوبة، والرد خلال يومَي عمل.|One reviewer, written comments and a reply within 2 working days.}}</p>
    <div class="ak-card__foot"><span class="label">{{t:{{money:450}} للطلب|{{money:450}} per request}}</span><span class="ak-status caption" data-tone="premium">{{icon:star}}{{t:الأكثر اختيارًا|Most chosen}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="link">
    <h3 class="heading-sm"><a class="ak-card__link" href="#" data-ak-state="focus">{{t:قائمة فحص الجودة|Quality checklist}}</a></h3>
    <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع الأرز|Project Cedar}}</span> · <span>{{t:حُدّث في 1 مارس 2027|Updated 1 Mar 2027}}</span></p>
    <div class="ak-card__foot"><span class="body-sm">{{t:طلب واحد مفتوح|1 open request}}</span><span class="ak-status caption" data-tone="success">{{t:نشط|Active}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="selectable">
    <label class="ak-card__select ak-check"><input type="checkbox" aria-labelledby="{{id:t4}}"></label>
    <h3 class="heading-sm" id="{{id:t4}}">{{t:المراجعة المتقدمة مع مراجع ثانٍ وتقارير مخصصة ورد في يوم العمل نفسه لكل طلب يرسله الفريق|Advanced review with a second reviewer, custom reports and a reply on the same working day for every request the team sends}}</h3>
    <p class="body-sm">{{t:العنوان الطويل يلتف إلى سطر جديد ولا يُقص.|A long title wraps to a new line; it is never cut off.}}</p>
    <div class="ak-card__foot"><span class="label">{{t:{{money:720}} للطلب|{{money:720}} per request}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="unavailable">
    <h3 class="heading-sm"><a class="ak-card__link" href="#">{{t:دليل الإجراءات|Process guide}}</a></h3>
    <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع دلتا|Project Delta}}</span> · <span>{{t:حُدّث في 12 يناير 2027|Updated 12 Jan 2027}}</span></p>
    <div class="ak-card__foot"><span class="body-sm">{{t:لا طلبات مفتوحة|No open requests}}</span><span class="ak-status caption">{{t:مؤرشف|Archived}}</span></div>
  </article>
  <div class="ak-card ak-skel" data-ak-component="Card" data-ak-variant="loading" aria-hidden="true"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span></div>
</div>
<p class="ak-sr-only" role="status">{{t:جارٍ تحميل مستند آخر|Loading one more document}}</p>
<p class="pv-title overline">{{t:بطاقة مقال|Post card}}</p>
<div class="pv-cards">
  <article class="ak-card" data-ak-component="Card" data-ak-variant="post">
    <div class="ak-card__media">{{illustration:onboarding-send}}</div>
    <h3 class="heading-sm"><a class="ak-card__link" href="#">{{t:كيف تكتب طلبًا يُجاب من أول مرة|How to write a request that is answered the first time}}</a></h3>
    <p class="body-sm">{{t:ثلاثة أسطر تكفي: ماذا تحتاج، ومتى، وما الذي أرفقته.|Three lines are enough: what you need, by when, and what you attached.}}</p>
    <div class="ak-byline caption"><span class="ak-avatar" aria-hidden="true">{{t:ع|ON}}</span><p><span class="ak-byline__name">{{t:عمر نبيل|Omar Nabil}}</span><span class="ak-byline__meta"><time datetime="2027-03-02">{{date:2027-03-02}}</time> · {{t:4 دقائق للقراءة|4 min read}}</span></p></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="post">
    <div class="ak-card__media">{{illustration:onboarding-follow}}</div>
    <h3 class="heading-sm"><a class="ak-card__link" href="#">{{t:أين طلبك الآن|Where your request is now}}</a></h3>
    <p class="body-sm">{{t:كل محطة يمر بها الطلب تظهر مع وقتها.|Every station a request passes is shown with its time.}}</p>
    <div class="ak-byline caption"><span class="ak-avatar" aria-hidden="true">{{t:ل|LH}}</span><p><span class="ak-byline__name">{{t:ليلى حسن|Layla Hassan}}</span><span class="ak-byline__meta"><time datetime="2027-02-18">{{date:2027-02-18}}</time> · {{t:دقيقتان للقراءة|2 min read}}</span></p></div>
  </article>
</div>
<p class="pv-title overline">{{t:مقال وصفحة قانونية|Article and legal page}}</p>
<div class="ak-article" data-ak-component="Card" data-ak-variant="article"><div class="ak-article__grid">
  <nav class="ak-toc body-sm" aria-labelledby="{{id:toc}}">
    <p class="ak-toc__title label" id="{{id:toc}}">{{t:في هذه الصفحة|On this page}}</p>
    <ol>
      <li><a href="#{{id:s1}}">{{t:من يمكنه إرسال طلب|Who can send a request}}</a></li>
      <li><a href="#{{id:s2}}">{{t:المهل|Time limits}}</a></li>
      <li><a href="#{{id:s3}}">{{t:سجلاتك|Your records}}</a></li>
    </ol>
  </nav>
  <article class="ak-prose">
    <h3 class="heading-lg">{{t:شروط معالجة الطلبات|How requests are handled}}</h3>
    <div class="ak-byline caption"><span class="ak-avatar" aria-hidden="true">{{t:ع|ON}}</span><p><span class="ak-byline__name">{{t:عمر نبيل|Omar Nabil}}</span><span class="ak-byline__meta"><time datetime="2027-03-02">{{date:2027-03-02}}</time> · {{t:حُدّثت هذه الصفحة|page updated}}</span></p></div>
    <p class="body-lg">{{t:تشرح هذه الصفحة من يرسل الطلب، ومتى يصله الرد، وماذا يُحفظ عنه.|This page says who sends a request, when the reply comes and what is kept about it.}}</p>
    <h4 class="heading-sm" id="{{id:s1}}">{{t:من يمكنه إرسال طلب|Who can send a request}}</h4>
    <p class="body-md">{{t:كل عضو في الفريق يمكنه الإرسال. ويشمل ذلك:|Every team member can send one. This includes:}}</p>
    <ul class="body-md">
      <li>{{t:طلبات المستندات ومراجعتها|requests for documents and their review}}</li>
      <li>{{t:طلبات الزيارة|visit requests}}</li>
    </ul>
    <h4 class="heading-sm" id="{{id:s2}}">{{t:المهل|Time limits}}</h4>
    <p class="body-md">{{t:نرد خلال يومَي عمل.|We reply within 2 working days.}}<sup><a href="#{{id:fn1}}" id="{{id:r1}}">[1]</a></sup> {{t:وتختلف المهلة حسب نوع الطلب:|The limit depends on the kind of request:}}</p>
    <div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:مهل الرد|Reply limits}}"><table class="ak-table body-sm"><caption class="caption">{{t:الجدول 1: مهل الرد|Table 1: reply limits}}</caption><thead><tr><th scope="col">{{t:النوع|Kind}}</th><th scope="col">{{t:المهلة|Limit}}</th></tr></thead><tbody><tr><th scope="row">{{t:مراجعة مستند|Document review}}</th><td>{{t:يوما عمل|2 working days}}</td></tr><tr><th scope="row">{{t:طلب زيارة|Visit request}}</th><td>{{t:يوم عمل واحد|1 working day}}</td></tr></tbody></table></div>
    <p class="ak-prose__note body-sm">{{t:<strong>ملاحظة:</strong> لا تُحسب أيام العطل ضمن المهلة.|<strong>Note:</strong> days off do not count towards the limit.}}</p>
    <h4 class="heading-sm" id="{{id:s3}}">{{t:سجلاتك|Your records}}</h4>
    <blockquote class="body-md"><p>{{t:نحتفظ بالطلب ومرفقاته، ولا نحتفظ بما لم ترسله.|We keep the request and its attachments, and nothing you did not send.}}</p></blockquote>
    <figure>{{illustration:onboarding-answer}}<figcaption class="caption">{{t:الشكل 1: الرد يُحفظ مع طلبه.|Figure 1: the reply is kept with its request.}}</figcaption></figure>
    <p class="body-md">{{t:يمكنك طلب نسخة من سجلك في أي وقت من صفحة حسابك، وتصلك خلال يومَي عمل.|You can ask for a copy of your record at any time from your account page. It arrives within 2 working days.}}</p>
    <footer class="ak-prose__footnotes caption"><ol><li id="{{id:fn1}}">{{t:يوم العمل من الأحد إلى الخميس في هذا المثال.|In this sample a working day is Sunday to Thursday.}} <a href="#{{id:r1}}">{{t:العودة إلى النص|Back to the text}}</a></li></ol></footer>
  </article>
</div></div>
<!--/PANEL-->
<script>
/* Table of contents: marks the section that is being read (aria-current="location"). The links work without it. */
document.querySelectorAll('.ak-article:not([data-ready])').forEach(function (root) {
  root.setAttribute('data-ready', '');
  var links = [].slice.call(root.querySelectorAll('.ak-toc a'));
  var parts = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var update = function () {
    /* the last heading that has reached the top of the screen (a small band); before the first one, the first. At the end of the page the last sections
       cannot reach the top, so there every heading on the screen counts */
    var page = document.documentElement, end = page.scrollTop + window.innerHeight >= page.scrollHeight - 2, line = end ? window.innerHeight : 96;
    var at = 0; parts.forEach(function (h, i) { if (h.getBoundingClientRect().top < line) at = i; });
    links.forEach(function (a, i) { if (i === at) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  };
  window.addEventListener('scroll', update, { passive: true, capture: true });
  update();
});
</script>
