<!-- @dsCard group="Templates" height=5200 subtitle="Requirements document (BRS / PRD / SRS / TRD; BRD = BRS): header block, change log, numbered sections, requirement and NFR tables, traceability, claim labels as StatusTags, ADR and risk callouts, open questions, owner-only sign-off — print-friendly; document states: loading, empty, load failed, no access" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب مستند المتطلبات|Requirements document template}}</p>
<div class="ak-shell ak-wrk" data-ak-platform="web" data-ak-component="TemplateDocument" data-ak-variant="srs">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#" aria-current="page">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" hreflang="{{t:en|ar}}" lang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="secondary" href="#">{{t:تواصل معنا|Contact us}}</a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}"><div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div><nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist"><li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li><li><a class="ak-navitem" href="#" aria-current="page">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li><li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li></ul></nav><div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#">{{t:تواصل معنا|Contact us}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div></dialog>
  <main class="ak-shell__main" id="{{id:main}}" tabindex="-1">
    <nav class="ak-breadcrumbs body-sm" aria-label="{{t:مسار التنقل|Breadcrumb}}"><ol><li><a href="#">{{t:المستندات|Documents}}</a></li><li><span aria-current="page">{{t:مواصفات المتطلبات|Requirements specification}}</span></li></ol></nav>
    <div class="ak-pagehead"><div><div class="ak-wrk-head"><h1 class="heading-xl">{{t:مواصفات متطلبات البرمجيات (SRS)|Software requirements specification (SRS)}}</h1><p class="ak-cluster"><span class="ak-status caption" data-tone="warning" data-wrap>{{t:مسودة · بانتظار موافقة المالك|Draft · awaiting owner approval}}</span><span class="caption"><span class="ak-id">v0.3.0</span> · {{date:2027-03-04}}</span></p></div></div><div class="ak-pagehead__actions"><button class="ak-btn" data-variant="secondary">{{icon:download}}<span>{{t:تنزيل PDF|Download PDF}}</span></button><button class="ak-btn" data-variant="primary">{{icon:send}}<span>{{t:طلب مراجعة|Request review}}</span></button></div></div>

    <section class="ak-stack" aria-labelledby="{{id:h0}}">
      <h2 class="heading-md" id="{{id:h0}}">{{t:بيانات المستند|Document header}}</h2>
      <dl class="ak-dl body-sm">
        <dt>{{t:المستند|Document}}</dt><dd>{{t:مواصفات متطلبات البرمجيات|Software requirements specification}} (<span class="ak-id">SRS</span>)</dd>
        <dt>{{t:المنتج|Product}}</dt><dd>{{t:منتج المثال|Example product}}</dd>
        <dt>{{t:المالك|Owner}}</dt><dd>{{t:عمر نبيل، مالك المنتج|Omar Nabil, product owner}}</dd>
        <dt>{{t:الإصدار|Version}}</dt><dd><span class="ak-id">0.3.0</span></dd>
        <dt>{{t:التاريخ|Date}}</dt><dd>{{date:2027-03-04}}</dd>
        <dt>{{t:الحالة|Status}}</dt><dd><span class="ak-status caption" data-tone="warning" data-wrap>{{t:مسودة · بانتظار موافقة المالك|Draft · awaiting owner approval}}</span></dd>
        <dt>{{t:يملك المعرّفات|Owns}}</dt><dd><span class="ak-id">FR, NFR, DR, IR, SEC, ACC</span></dd>
        <dt>{{t:مستندات مرتبطة|Related}}</dt><dd><span class="ak-id">BRS 1.2.0</span> · <span class="ak-id">PRD 1.0.0</span> · <span class="ak-id">TRD 0.2.0</span></dd>
        <dt>{{t:المعايير|Standards}}</dt><dd><span class="ak-id">ISO/IEC/IEEE 29148:2018</span> · <span class="ak-id">ISO/IEC 25010:2023</span></dd>
      </dl>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:hc}}">
      <h2 class="heading-md" id="{{id:hc}}">{{t:سجل التغييرات|Change log}}</h2>
    <div class="ak-table-wrap" tabindex="0" role="region" aria-labelledby="{{id:hc}}">
      <table class="ak-table body-sm" aria-labelledby="{{id:hc}}">
        <thead><tr><th scope="col">{{t:الإصدار|Version}}</th><th scope="col">{{t:التاريخ|Date}}</th><th scope="col">{{t:الكاتب|Author}}</th><th scope="col">{{t:التغيير|Change}}</th></tr></thead>
        <tbody>
          <tr><td><span class="ak-id">0.3.0</span></td><td>{{date:2027-03-04}}</td><td>{{t:سارة علي|Sara Ali}}</td><td>{{t:إضافة <span class="ak-id">NFR-01</span> ومصفوفة التتبع|Added <span class="ak-id">NFR-01</span> and the traceability matrix}}</td></tr>
          <tr><td><span class="ak-id">0.2.0</span></td><td>{{date:2027-02-20}}</td><td>{{t:سارة علي|Sara Ali}}</td><td>{{t:إعادة صياغة <span class="ak-id">FR-002</span> بنمط <span class="ak-id">EARS</span>|<span class="ak-id">FR-002</span> rewritten in an <span class="ak-id">EARS</span> pattern}}</td></tr>
        </tbody>
      </table>
    </div>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h1}}">
      <h2 class="heading-md" id="{{id:h1}}">{{t:1. النطاق|1. Scope}}</h2>
      <p class="body-md">{{t:يحدد هذا المستند ما يجب أن يفعله النظام لإدارة الطلبات داخل المشاريع. كل متطلب قابل للاختبار وله مصدر ومالك وحالة.|This document states what the system must do to manage requests inside projects. Every requirement is testable and has a source, an owner and a status.}}</p>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h2}}">
      <h2 class="heading-md" id="{{id:h2}}">{{t:2. المتطلبات الوظيفية|2. Functional requirements}}</h2>
      <div class="ak-table-wrap" data-print="rows" tabindex="0" role="region" aria-labelledby="{{id:h2}}">
        <table class="ak-table body-sm" aria-labelledby="{{id:h2}}">
          <thead><tr><th scope="col">{{t:المعرّف|ID}}</th><th scope="col">{{t:النص|Statement}}</th><th scope="col">{{t:السبب|Rationale}}</th><th scope="col">{{t:المصدر|Source}}</th><th scope="col">{{t:الأولوية|Priority}}</th><th scope="col">{{t:معيار القبول|Acceptance}}</th><th scope="col">{{t:المالك|Owner}}</th><th scope="col">{{t:الحالة|Status}}</th></tr></thead>
          <tbody>
            <tr><th scope="row"><span class="ak-id">FR-001</span></th><td data-label="{{t:النص|Statement}}">{{t:عندما يرسل عضو طلبًا صالحًا، يجب أن يعطيه النظام معرّفًا فريدًا خلال ثانية واحدة.|When a member submits a valid request, the system shall assign it a unique ID within 1 second.}} <span class="ak-status caption" data-tone="accent"><span class="ak-id">ASSUMPTION</span></span></td><td data-label="{{t:السبب|Rationale}}">{{t:يُشار إلى الطلبات في الدعم والتدقيق.|Requests are referenced in support and audits.}}</td><td data-label="{{t:المصدر|Source}}"><span class="ak-id">BR-03</span></td><td data-label="{{t:الأولوية|Priority}}"><span class="ak-id">Must@R1</span></td><td data-label="{{t:معيار القبول|Acceptance}}">{{t:بافتراض عضو مسجّل الدخول، عندما يرسل طلبًا صالحًا، فإن النظام يعرض معرّفًا جديدًا بصيغة <span class="ak-id">REQ-YYYY-NNNNNN</span> خلال ثانية واحدة. طريقة التحقق: اختبار (<span class="ak-id">T</span>).|Given a signed-in member, When they submit a valid request, Then the system shows a new ID in the format <span class="ak-id">REQ-YYYY-NNNNNN</span> within 1 second. Verification: Test (T).}}</td><td data-label="{{t:المالك|Owner}}">{{t:عمر نبيل|Omar Nabil}}</td><td data-label="{{t:الحالة|Status}}"><span class="ak-status caption" data-tone="success">{{t:تمت مراجعته|reviewed}}</span></td></tr>
            <tr><th scope="row"><span class="ak-id">FR-002</span></th><td data-label="{{t:النص|Statement}}">{{t:إذا فشل حفظ طلب، فيجب أن يحتفظ النظام بالبيانات المُدخلة ويعرض السبب.|If saving a request fails, then the system shall keep the entered data and show the reason.}}</td><td data-label="{{t:السبب|Rationale}}">{{t:لا يُطلب من أحد إعادة إدخال بياناته.|Nobody has to type their data again.}}</td><td data-label="{{t:المصدر|Source}}"><span class="ak-id">BR-05</span></td><td data-label="{{t:الأولوية|Priority}}"><span class="ak-id">Should@R1</span></td><td data-label="{{t:معيار القبول|Acceptance}}">{{t:بافتراض نموذج طلب مكتمل، عندما يرفض الخادم الحفظ، فإن الحقول تبقى ممتلئة ويظهر السبب في أعلى النموذج. طريقة التحقق: اختبار (<span class="ak-id">T</span>).|Given a completed request form, When the server rejects the save, Then every field keeps its value and the reason shows at the top of the form. Verification: Test (T).}}</td><td data-label="{{t:المالك|Owner}}">{{t:سارة علي|Sara Ali}}</td><td data-label="{{t:الحالة|Status}}"><span class="ak-status caption" data-tone="warning">{{t:مسودة|draft}}</span></td></tr>
          </tbody>
        </table>
      </div>
      <p class="caption">{{t:الحد «ثانية واحدة» هدف وضعه مالك المنتج ولم يُقَس بعد: <span class="ak-status caption" data-tone="accent"><span class="ak-id">ASSUMPTION</span></span> (المالك: عمر نبيل · التأكيد في موعد أقصاه {{date:2027-03-10}}).|The 1-second limit is a target set by the product owner, not a measurement: <span class="ak-status caption" data-tone="accent"><span class="ak-id">ASSUMPTION</span></span> (owner: Omar Nabil · confirm by {{date:2027-03-10}}).}}</p>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h3}}">
      <h2 class="heading-md" id="{{id:h3}}">{{t:3. المتطلبات غير الوظيفية|3. Non-functional requirements}}</h2>
      <div class="ak-table-wrap" data-print="rows" tabindex="0" role="region" aria-labelledby="{{id:h3}}">
        <table class="ak-table body-sm" aria-labelledby="{{id:h3}}">
          <thead><tr><th scope="col">{{t:المعرّف|ID}}</th><th scope="col">{{t:النص|Statement}}</th><th scope="col">{{t:خاصية الجودة|Quality characteristic}}</th><th scope="col">{{t:المقياس|Metric}}</th><th scope="col">{{t:الحد|Threshold}}</th><th scope="col">{{t:الطريقة|Method}}</th><th scope="col">{{t:البيئة|Environment}}</th><th scope="col">{{t:التحقق|Verification}}</th><th scope="col">{{t:حالة الادعاء|Claim}}</th></tr></thead>
          <tbody>
            <tr><th scope="row"><span class="ak-id">NFR-01</span></th><td data-label="{{t:النص|Statement}}">{{t:يجب أن تُحمَّل قائمة الطلبات ضمن الحد المذكور تحت الحمل المتوقع.|The request list shall load within the threshold under the expected load.}}</td><td data-label="{{t:خاصية الجودة|Quality characteristic}}">{{t:كفاءة الأداء (<span class="ak-id">ISO/IEC 25010</span>)|Performance efficiency (<span class="ak-id">ISO/IEC 25010</span>)}}</td><td data-label="{{t:المقياس|Metric}}">{{t:زمن التحميل عند المئين 95|Load time, 95th percentile}}</td><td data-label="{{t:الحد|Threshold}}"><span class="ak-id">≤ 1.5 s</span> <span class="ak-status caption" data-tone="accent"><span class="ak-id">ASSUMPTION</span></span></td><td data-label="{{t:الطريقة|Method}}">{{t:اختبار حمل، 200 مستخدم افتراضي لمدة 10 دقائق|Load test, 200 virtual users for 10 minutes}}</td><td data-label="{{t:البيئة|Environment}}">{{t:بيئة الاختبار، 10,000 طلب|Staging, 10,000 requests}}</td><td data-label="{{t:التحقق|Verification}}">{{t:اختبار (T)|Test (T)}}</td><td data-label="{{t:حالة الادعاء|Claim}}"><span class="ak-status caption" data-tone="warning"><span class="ak-id">UNVERIFIED</span></span></td></tr>
          </tbody>
        </table>
      </div>
      <p class="caption">{{t:الحد وأرقام اختبار الحمل في هذا المثال أهداف وليست قياسات: <span class="ak-status caption" data-tone="accent"><span class="ak-id">ASSUMPTION</span></span> (المالك: عمر نبيل · التأكيد في موعد أقصاه {{date:2027-03-10}}).|The threshold and the load-test figures in this sample are targets, not measurements: <span class="ak-status caption" data-tone="accent"><span class="ak-id">ASSUMPTION</span></span> (owner: Omar Nabil · confirm by {{date:2027-03-10}}).}}</p>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h4}}">
      <h2 class="heading-md" id="{{id:h4}}">{{t:4. مصفوفة التتبع|4. Traceability matrix}}</h2>
      <div class="ak-table-wrap" data-print="rows" tabindex="0" role="region" aria-labelledby="{{id:h4}}">
        <table class="ak-table body-sm" aria-labelledby="{{id:h4}}">
          <thead><tr><th scope="col">{{t:قاعدة العمل|Business rule}}</th><th scope="col">{{t:الميزة|Feature}}</th><th scope="col">{{t:المتطلب|Requirement}}</th><th scope="col">{{t:التنفيذ|Implementation}}</th><th scope="col">{{t:الاختبار|Test}}</th><th scope="col">{{t:الدليل|Evidence}}</th></tr></thead>
          <tbody>
            <tr><td data-label="{{t:قاعدة العمل|Business rule}}"><span class="ak-id">BR-03</span></td><td data-label="{{t:الميزة|Feature}}"><span class="ak-id">FEAT-02</span></td><th scope="row"><span class="ak-id">FR-001</span></th><td data-label="{{t:التنفيذ|Implementation}}"><span class="ak-id">API-04</span></td><td data-label="{{t:الاختبار|Test}}"><span class="ak-id">TEST-011</span></td><td data-label="{{t:الدليل|Evidence}}"><span class="ak-status caption" data-tone="success"><span class="ak-id">VERIFIED 2027-03-02 EV-0042</span></span><br><span class="caption">{{t:<span class="ak-id">npm test -- --grep FR-001</span> · نجح 12 من 12 · <span class="ak-id">CI</span>، بيئة الاختبار|<span class="ak-id">npm test -- --grep FR-001</span> · 12 of 12 passed · CI, staging}}</span></td></tr>
            <tr><td data-label="{{t:قاعدة العمل|Business rule}}"><span class="ak-id">BR-05</span></td><td data-label="{{t:الميزة|Feature}}"><span class="ak-id">FEAT-04</span></td><th scope="row"><span class="ak-id">FR-002</span></th><td data-label="{{t:التنفيذ|Implementation}}"><span class="ak-id">MOD-07</span></td><td data-label="{{t:الاختبار|Test}}">{{t:لا يوجد بعد|None yet}}</td><td data-label="{{t:الدليل|Evidence}}"><span class="ak-status caption" data-tone="danger">{{t:يتيم — لا يجتاز البوابة|Orphan — fails the gate}}</span></td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h5}}">
      <h2 class="heading-md" id="{{id:h5}}">{{t:5. حالات الادعاء|5. Claim labels}}</h2>
      <p class="body-sm">{{t:كل حقيقة خارجية (إصدار، سعر، ميزة مزوّد، قانون) تحمل حالة تحقق. وسم <span class="ak-id">VERIFIED</span> يذكر سجل الدليل، وفيه الأمر والنتيجة والبيئة والتاريخ. الموافقة لا تعني التحقق.|Every external fact (version, price, provider feature, law) carries a verification label. A <span class="ak-id">VERIFIED</span> label names its evidence record, which holds the command, result, environment and date. Approval never implies verification.}}</p>
      <ul class="ak-cluster" aria-label="{{t:حالات الادعاء|Claim labels}}">
        <li><span class="ak-status caption" data-tone="success"><span class="ak-id">VERIFIED 2027-03-02 EV-0042</span></span></li>
        <li><span class="ak-status caption" data-tone="info"><span class="ak-id">PARTIALLY_VERIFIED</span></span></li>
        <li><span class="ak-status caption" data-tone="warning"><span class="ak-id">UNVERIFIED</span></span></li>
        <li><span class="ak-status caption" data-tone="accent"><span class="ak-id">ASSUMPTION</span></span></li>
        <li><span class="ak-status caption" data-tone="danger"><span class="ak-id">CONTRADICTORY</span></span></li>
      </ul>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h6}}">
      <h2 class="heading-md" id="{{id:h6}}">{{t:6. القرارات والمخاطر|6. Decisions and risks}}</h2>
      <div class="ak-alert body-sm" role="note">{{icon:info}}<div class="ak-alert__body"><strong><span class="ak-id">ADR-0001</span> · {{t:مقبول: تُخزَّن المبالغ بوحدات صغرى صحيحة|Accepted: money is stored as integer minor units}}</strong><p>{{t:السياق: أرقام الفاصلة العائمة تفقد الدقة. القرار: عدد صحيح مع رمز <span class="ak-id">ISO 4217</span>. العواقب: كل عرض يمر عبر منسّق اللغة.|Context: floating-point numbers lose precision. Decision: an integer plus an <span class="ak-id">ISO 4217</span> code. Consequences: every display goes through the locale formatter.}}</p></div></div>
      <div class="ak-alert body-sm" data-tone="warning" role="note">{{icon:alert-triangle}}<div class="ak-alert__body"><strong><span class="ak-id">RISK-001</span> · {{t:مزوّد تخزين الملفات لم يؤكد حدود معدّل الاستدعاء|The file storage provider has not confirmed its rate limits}}</strong><p>{{t:الاحتمال 3 من 5، الأثر 4 من 5 على <span class="ak-id">NFR-01</span> (الدرجة 12). المعالجة: اختبار حمل مع المزوّد قبل {{date:2027-03-15}}. المالك: عمر نبيل.|Likelihood 3/5, impact 4/5 on <span class="ak-id">NFR-01</span> (score 12). Mitigation: load test with the provider before {{date:2027-03-15}}. Owner: Omar Nabil.}}</p></div></div>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h7}}">
      <h2 class="heading-md" id="{{id:h7}}">{{t:7. أسئلة مفتوحة|7. Open questions}}</h2>
      <ol class="body-sm">
        <li>{{t:هل يحتاج الطلب إلى أكثر من مراجع واحد؟ المالك: عمر نبيل · الموعد: {{date:2027-03-10}}.|Does a request need more than one reviewer? Owner: Omar Nabil · due {{date:2027-03-10}}.}}</li>
        <li>{{t:ما مدة الاحتفاظ بالطلبات الملغاة؟ المالك: سارة علي · الموعد: {{date:2027-03-12}}.|How long are canceled requests kept? Owner: Sara Ali · due {{date:2027-03-12}}.}}</li>
      </ol>
    </section>

    <section class="ak-summary" aria-labelledby="{{id:h8}}">
      <h2 class="heading-md" id="{{id:h8}}">{{t:8. الاعتماد|8. Sign-off}}</h2>
      <div class="ak-summary__row body-sm"><span>{{t:يعتمده|Signed off by}}</span><span>{{t:مالك المنتج فقط|Product owner only}}</span></div>
      <div class="ak-summary__row body-sm"><span>{{t:الحالة|Status}}</span><span class="ak-status caption" data-tone="warning" data-wrap>{{t:بانتظار موافقة المالك|Awaiting owner approval}}</span></div>
      <p class="caption">{{t:لا يعتمد الكاتب مستنده. يسجل المالك الموافقة مع التاريخ والنطاق.|The author never approves their own document. The owner records the approval with its date and scope.}}</p>
    </section>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<div class="pv-stack" data-ak-platform="web" data-ak-component="TemplateDocument" data-ak-variant="states">
  <p class="pv-title overline">{{t:حالات المستند|Document states}}</p>
  <section class="ak-shell body-md" aria-labelledby="{{id:s1}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:s1}}">{{t:جارٍ التحميل|Loading}}</p>
    <p class="ak-sr-only" role="status">{{t:جارٍ تحميل المستند|Loading document}}</p>
    <div class="ak-pagehead" aria-hidden="true"><div class="ak-stack"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="short"></span></div></div>
    <div class="ak-stack" aria-hidden="true"><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:s2}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:s2}}">{{t:فارغ|Empty}}</p>
    <div class="ak-state"><span class="ak-state__art" aria-hidden="true">{{icon:file}}</span><h3 class="heading-md">{{t:لا متطلبات في هذا المستند بعد|No requirements in this document yet}}</h3><p class="body-sm">{{t:أضف أول متطلب وظيفي، وسيظهر هنا مع معرّفه وحالته ومالكه.|Add the first functional requirement; it shows here with its ID, status and owner.}}</p><div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{icon:plus}}<span>{{t:إضافة متطلب|Add a requirement}}</span></button><a class="ak-btn" data-variant="ghost" href="#">{{t:قراءة معايير المستندات|Read the document standards}}</a></div></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:s3}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:s3}}">{{t:تعذّر التحميل|Load failed}}</p>
    <div class="ak-state" data-tone="danger" role="alert"><span class="ak-state__art" aria-hidden="true">{{icon:alert-octagon}}</span><h3 class="heading-md">{{t:تعذّر تحميل المستند|Couldn't load this document}}</h3><p class="body-sm">{{t:الخادم لم يرد في الوقت المحدد. لم يتغير أي شيء في المستند.|The server didn't respond in time. Nothing in the document changed.}}</p><div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{icon:refresh}}<span>{{t:إعادة التحميل|Reload}}</span></button><a class="ak-btn" data-variant="ghost" href="#">{{t:العودة إلى المستندات|Back to documents}}</a></div><p class="ak-state__ref caption">{{t:رقم المرجع للدعم:|Support reference:}} <span class="ak-id">ERR-4C1D-08</span></p></div>
  </div></section>
  <section class="ak-shell body-md" aria-labelledby="{{id:s4}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:s4}}">{{t:لا صلاحية|No access}}</p>
    <div class="ak-state" data-tone="warning"><span class="ak-state__art" aria-hidden="true">{{icon:lock}}</span><h3 class="heading-md">{{t:ليست لديك صلاحية لعرض هذا المستند|You don't have access to this document}}</h3><p class="body-sm">{{t:دورك الحالي «عضو فريق». يمنح مالك المستند هذه الصلاحية.|Your role is "Team member". The document owner can grant this access.}}</p><div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{icon:send}}<span>{{t:طلب الصلاحية|Request access}}</span></button><a class="ak-btn" data-variant="ghost" href="#">{{t:العودة إلى المستندات|Back to documents}}</a></div></div>
  </div></section>
</div>
<!--/PANEL-->
