<!-- @dsCard group="Templates" height=4200 subtitle="Long read: headline and byline, contents beside a narrow column, one figure built from components, further reading" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب صفحة المقال|Article page template}}</p>
<div class="ak-shell ak-pub" data-ak-platform="web" data-ak-component="TemplateArticle" data-ak-variant="default">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="secondary" href="#">{{t:تواصل معنا|Contact us}}</a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}">
    <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div>
    <nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist">
      <li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    </ul></nav>
    <div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#">{{t:تواصل معنا|Contact us}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
  </dialog>
  <main class="ak-shell__main" id="{{id:main}}" tabindex="-1">
    <article class="ak-pub-article" aria-labelledby="{{id:h}}">
      <header class="ak-pub-band ak-pub-band--raised">
        <div class="ak-pub-article__head">
          <nav class="ak-breadcrumbs body-sm" aria-label="{{t:مسار التنقل|Breadcrumb}}"><ol><li><a href="#">{{t:المدونة|Blog}}</a></li><li><span aria-current="page">{{t:طريقة العمل|How we work}}</span></li></ol></nav>
          <h1 class="ak-pub-title display-lg" id="{{id:h}}">{{t:طلب يحصل على ردّه من أول مرة|A request that gets answered the first time}}</h1>
          <p class="ak-pub-lead body-lg">{{t:خمس عادات صغيرة تغني عن جولة كاملة من الأسئلة.|Five small habits that save a whole round of questions.}}</p>
          <p class="ak-pub-byline body-sm"><span class="ak-avatar" aria-hidden="true">{{t:لح|LH}}</span><span><strong>{{t:ليلى حسن|Layla Hassan}}</strong> <span class="ak-field__hint">{{t:<time datetime="2027-03-10">10 مارس 2027</time> · 4 دقائق قراءة|<time datetime="2027-03-10">10 Mar 2027</time> · 4 min read}}</span></span></p>
        </div>
      </header>
      <div class="ak-pub-band ak-pub-article__body">
        <aside class="ak-pub-article__aside">
          <nav class="ak-pub-toc body-sm" aria-label="{{t:محتويات المقال|In this article}}"><p class="label">{{t:محتويات المقال|In this article}}</p><ol><li><a class="ak-link" data-standalone href="#{{id:one}}">{{t:سؤال واحد في كل طلب|One question per request}}</a></li><li><a class="ak-link" data-standalone href="#{{id:two}}">{{t:العنوان يقول ما تنتظره|A title that says what you are waiting for}}</a></li><li><a class="ak-link" data-standalone href="#{{id:three}}">{{t:المرفق الذي يغني عن رسالة|An attachment that saves a message}}</a></li><li><a class="ak-link" data-standalone href="#{{id:four}}">{{t:التاريخ الذي يمكن الوفاء به|A date that can be kept}}</a></li><li><a class="ak-link" data-standalone href="#{{id:five}}">{{t:بعد وصول الرد|When the answer arrives}}</a></li></ol></nav>
          <details class="ak-pub-tocfold body-sm"><summary class="label"><span>{{t:محتويات المقال|In this article}}</span>{{icon:chevron-down}}</summary><ol><li><a class="ak-link" data-standalone href="#{{id:one}}">{{t:سؤال واحد في كل طلب|One question per request}}</a></li><li><a class="ak-link" data-standalone href="#{{id:two}}">{{t:العنوان يقول ما تنتظره|A title that says what you are waiting for}}</a></li><li><a class="ak-link" data-standalone href="#{{id:three}}">{{t:المرفق الذي يغني عن رسالة|An attachment that saves a message}}</a></li><li><a class="ak-link" data-standalone href="#{{id:four}}">{{t:التاريخ الذي يمكن الوفاء به|A date that can be kept}}</a></li><li><a class="ak-link" data-standalone href="#{{id:five}}">{{t:بعد وصول الرد|When the answer arrives}}</a></li></ol></details>
        </aside>
        <div class="ak-pub-prose body-lg">
        <section aria-labelledby="{{id:one}}">
          <h2 class="heading-lg" id="{{id:one}}">{{t:سؤال واحد في كل طلب|One question per request}}</h2>
          <p>{{t:الطلب الذي يحمل ثلاثة أسئلة يحصل غالبًا على إجابة واحدة. يقرأ المسؤول السؤال الأول ويجيب عنه، ثم تضيع البقية بين الردود، ويعود صاحب الطلب ليسأل من جديد.|A request with three questions often gets one answer. The person reads the first, answers it, and the other two sink under the replies. A few days later you are asking again.}}</p><p>{{t:حين يكون لكل سؤال طلبه، يصبح له مسؤول وموعد رد وحالة خاصة به. وقد يُغلق السؤال السهل في ساعة، بينما يبقى الأصعب مفتوحًا دون أن يعطّل غيره.|Give each question its own request and it gets its own person, reply date and status. The easy one can close within an hour while the hard one stays open without holding up the rest.}}</p>
        </section>
        <section aria-labelledby="{{id:two}}">
          <h2 class="heading-lg" id="{{id:two}}">{{t:العنوان يقول ما تنتظره|A title that says what you are waiting for}}</h2>
          <p>{{t:«بخصوص المخطط» لا يقول شيئًا عن المطلوب. أما «تأكيد مخطط غرفة القراءة قبل الطباعة» فيقول ما المطلوب، وعلى أي شيء، ولماذا هو مستعجل.|“About the plan” asks for nothing. “Confirm the reading room floor plan before printing” says what you need, about which thing, and why it cannot wait.}}</p><p>{{t:اختبار بسيط: لو قرأ زميل العنوان وحده بعد شهر، هل يعرف ما الذي كان منتظرًا؟ إن لم يعرف، فالعنوان يحتاج إلى فعل.|A quick test: if a colleague read only the title a month from now, would they know what was expected? If not, the title needs a verb.}}</p>
        </section>
        <section aria-labelledby="{{id:three}}">
          <h2 class="heading-lg" id="{{id:three}}">{{t:المرفق الذي يغني عن رسالة|An attachment that saves a message}}</h2>
          <p>{{t:أكثر ما يؤخر الرد معلومة ناقصة. قبل الإرسال، يفيد أن تسأل: ما الذي سيحتاج الطرف الآخر إلى رؤيته ليقرر؟ المخطط نفسه، والنسخة الحالية منه، والمقاس المشكوك فيه.|What delays an answer most is one missing detail. Before you send, ask what the other person has to see to decide: the plan itself, the current version of it, and the measurement you are unsure of.}}</p><p>{{t:ملف واحد واضح أفضل من خمسة متشابهة. اسم الملف يحمل ما فيه وتاريخه، مثل <bdi>reading-room-plan-2027-03-01.pdf</bdi>، فلا يسأل أحد أي النسخ هي الأحدث.|One clear file beats five that look alike. Put the content and the date in its name, such as reading-room-plan-2027-03-01.pdf, and nobody has to ask which copy is the latest.}}</p>
        </section>
        <figure class="ak-pub-figure">
          <ol class="ak-timeline body-sm" aria-label="{{t:مثال: طلب مخطط غرفة القراءة|Example: the reading room plan request}}">
            <li><span class="ak-timeline__dot" aria-hidden="true">{{icon:send}}</span><div class="ak-timeline__body"><p><strong>{{t:ليلى حسن ترسل المخطط|Layla Hassan sends the plan}}</strong></p><p class="caption">{{t:1 مارس، 9:12 ص · الرد قبل 3 مارس|1 Mar, 9:12 AM · reply by 3 Mar}}</p></div></li>
            <li><span class="ak-timeline__dot" data-tone="warning" aria-hidden="true">{{icon:help}}</span><div class="ak-timeline__body"><p><strong>{{t:عمر نبيل يسأل عن عرض المخرج|Omar Nabil asks how wide the exit is}}</strong></p><p class="caption">{{t:2 مارس، 11:05 ص · ينتظر معلومة|2 Mar, 11:05 AM · waiting for a detail}}</p></div></li>
            <li><span class="ak-timeline__dot" data-tone="success" aria-hidden="true">{{icon:check}}</span><div class="ak-timeline__body"><p><strong>{{t:تأكّد المخطط|The plan is confirmed}}</strong></p><p class="caption">{{t:3 مارس، 10:30 ص|3 Mar, 10:30 AM}}</p></div></li>
          </ol>
          <figcaption class="caption ak-field__hint">{{t:طلب واحد بسؤال واحد: ثلاث خطوات وسجل كامل. مثال للعرض.|One request, one question: three steps and a full record. Sample.}}</figcaption>
        </figure>
        <section aria-labelledby="{{id:four}}">
          <h2 class="heading-lg" id="{{id:four}}">{{t:التاريخ الذي يمكن الوفاء به|A date that can be kept}}</h2>
          <p>{{t:كلمة «عاجل» لا ترتّب شيئًا، لأن كل طلب عاجل عند صاحبه. التاريخ مع السبب يرتّب: «قبل الأربعاء، لأن الطباعة تبدأ الخميس».|“Urgent” sorts nothing, because every request is urgent to its sender. A date with a reason does: “by Wednesday, because printing starts on Thursday”.}}</p><p>{{t:وإذا تعذّر التاريخ، فالأفضل أن يُقال ذلك في أول يوم لا في آخره. موعد جديد معروف أنفع من موعد قديم لا يصدّقه أحد.|If the date cannot be met, the best time to say so is the first day, not the last. A new date everyone knows is worth more than an old one nobody believes.}}</p>
        </section>
        <section aria-labelledby="{{id:five}}">
          <h2 class="heading-lg" id="{{id:five}}">{{t:بعد وصول الرد|When the answer arrives}}</h2>
          <p>{{t:الرد الذي لا يُغلق الطلب يترك الباب مفتوحًا للشك: هل انتهى الأمر؟ سطر تأكيد واحد يكفي، ثم تُغلق الحالة ويبقى السجل كما هو.|An answer that does not close the request leaves a doubt behind: is this finished? One line of confirmation is enough. Close it, and the record stays as it is.}}</p><p>{{t:بعد أشهر، حين يسأل أحدهم لماذا صار مخرج الطوارئ بعرض 1.20 م، يكون السؤال والإجابة وصاحبها في مكان واحد.|Months later, when someone asks why the emergency exit is 1.20 m wide, the question, the answer and the person who gave it are still in one place.}}</p>
        </section>
          <div class="ak-pub-end"><h2 class="heading-md">{{t:لديك سؤال ينتظر؟|Have a question waiting?}}</h2><a class="ak-btn" data-variant="primary" href="#">{{t:ابدأ طلبًا|Start a request}}</a></div>
        </div>
      </div>
    </article>
    <section class="ak-pub-band ak-pub-band--raised" aria-labelledby="{{id:n}}">
      <h2 class="heading-md" id="{{id:n}}">{{t:للقراءة بعده|Read next}}</h2>
      <ul class="ak-pub-next">
        <li><h3 class="heading-md"><a class="ak-link" data-standalone href="#">{{t:متى تُغلق الطلب، ومتى تتركه مفتوحًا|When to close a request and when to leave it open}}</a></h3><p class="body-sm ak-field__hint">{{t:عمر نبيل · 3 دقائق|Omar Nabil · 3 min}}</p></li>
        <li><h3 class="heading-md"><a class="ak-link" data-standalone href="#">{{t:ملف واحد بدل خمس نسخ|One file instead of five copies}}</a></h3><p class="body-sm ak-field__hint">{{t:ليلى حسن · 5 دقائق|Layla Hassan · 5 min}}</p></li>
      </ul>
    </section>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الأسعار|Pricing}}</a><a href="#">{{t:من نحن|About}}</a><a href="#" aria-current="page">{{t:المدونة|Blog}}</a><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
