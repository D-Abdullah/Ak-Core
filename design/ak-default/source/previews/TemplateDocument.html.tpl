<!-- @dsCard group="Templates" height=3600 subtitle="Requirements document (BRS / PRD / SRS / TRD; BRD = BRS): header block, change log, numbered sections, requirement and NFR tables, traceability, claim labels as StatusTags, ADR and risk callouts, open questions, owner-only sign-off — print-friendly" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب مستند المتطلبات|Requirements document template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateDocument" data-ak-variant="srs"><div></div>
  <main class="ak-shell__main">
    <nav class="ak-breadcrumbs body-sm" aria-label="{{t:مسار التنقل|Breadcrumb}}"><ol><li><a href="#">{{t:المستندات|Documents}}</a></li><li><span aria-current="page">{{t:مواصفات المتطلبات|Requirements specification}}</span></li></ol></nav>
    <div class="ak-pagehead"><div class="ak-stack"><h1 class="heading-xl">{{t:مواصفات متطلبات البرمجيات (SRS)|Software requirements specification (SRS)}}</h1><p class="ak-cluster"><span class="ak-status caption" data-tone="warning">{{t:مسودة · بانتظار موافقة المالك|Draft · pending owner approval}}</span><span class="caption"><span class="ak-id">v0.3.0</span> · {{t:4 مارس 2027|4 Mar 2027}}</span></p></div><div class="ak-pagehead__actions"><button class="ak-btn" data-variant="secondary">{{icon:download}}<span>{{t:تنزيل PDF|Download PDF}}</span></button><button class="ak-btn" data-variant="primary">{{icon:send}}<span>{{t:طلب مراجعة|Request review}}</span></button></div></div>

    <section class="ak-stack" aria-labelledby="{{id:h0}}">
      <h2 class="heading-md" id="{{id:h0}}">{{t:بيانات المستند|Document header}}</h2>
      <dl class="ak-dl body-sm">
        <dt>{{t:المستند|Document}}</dt><dd>{{t:مواصفات متطلبات البرمجيات|Software requirements specification}} (<span class="ak-id">SRS</span>)</dd>
        <dt>{{t:المنتج|Product}}</dt><dd>{{t:منتج المثال|Example product}}</dd>
        <dt>{{t:المالك|Owner}}</dt><dd>{{t:عمر نبيل، مالك المنتج|Omar Nabil, product owner}}</dd>
        <dt>{{t:الإصدار|Version}}</dt><dd><span class="ak-id">0.3.0</span></dd>
        <dt>{{t:التاريخ|Date}}</dt><dd>{{t:4 مارس 2027|4 Mar 2027}}</dd>
        <dt>{{t:الحالة|Status}}</dt><dd><span class="ak-status caption" data-tone="warning">{{t:مسودة|Draft}}</span></dd>
        <dt>{{t:يملك المعرّفات|Owns}}</dt><dd><span class="ak-id">FR, NFR, DR, IR, SEC, ACC</span></dd>
        <dt>{{t:مستندات مرتبطة|Related}}</dt><dd><span class="ak-id">BRS 1.2.0</span> · <span class="ak-id">PRD 1.0.0</span> · <span class="ak-id">TRD 0.2.0</span></dd>
        <dt>{{t:المعايير|Standards}}</dt><dd><span class="ak-id">ISO/IEC/IEEE 29148:2018</span> · <span class="ak-id">ISO/IEC 25010:2023</span></dd>
      </dl>
    </section>

    <div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:سجل التغييرات|Change log}}">
      <table class="ak-table body-sm">
        <caption class="heading-sm">{{t:سجل التغييرات|Change log}}</caption>
        <thead><tr><th scope="col">{{t:الإصدار|Version}}</th><th scope="col">{{t:التاريخ|Date}}</th><th scope="col">{{t:الكاتب|Author}}</th><th scope="col">{{t:التغيير|Change}}</th></tr></thead>
        <tbody>
          <tr><td><span class="ak-id">0.3.0</span></td><td>{{t:4 مارس 2027|4 Mar 2027}}</td><td>{{t:سارة علي|Sara Ali}}</td><td>{{t:إضافة NFR-01 ومصفوفة التتبع|Added NFR-01 and the traceability matrix}}</td></tr>
          <tr><td><span class="ak-id">0.2.0</span></td><td>{{t:20 فبراير 2027|20 Feb 2027}}</td><td>{{t:سارة علي|Sara Ali}}</td><td>{{t:إعادة صياغة FR-002 بنمط EARS|FR-002 rewritten in an EARS pattern}}</td></tr>
        </tbody>
      </table>
    </div>

    <section class="ak-stack" aria-labelledby="{{id:h1}}">
      <h2 class="heading-md" id="{{id:h1}}">{{t:1. النطاق|1. Scope}}</h2>
      <p class="body-md">{{t:يحدد هذا المستند ما يجب أن يفعله النظام لإدارة الطلبات داخل المشاريع. كل متطلب قابل للاختبار وله مصدر ومالك وحالة.|This document states what the system must do to manage requests inside projects. Every requirement is testable and has a source, an owner and a status.}}</p>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h2}}">
      <h2 class="heading-md" id="{{id:h2}}">{{t:2. المتطلبات الوظيفية|2. Functional requirements}}</h2>
      <div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:المتطلبات الوظيفية|Functional requirements}}">
        <table class="ak-table body-sm">
          <caption class="heading-sm">{{t:المتطلبات الوظيفية (2)|Functional requirements (2)}}</caption>
          <thead><tr><th scope="col">{{t:المعرّف|ID}}</th><th scope="col">{{t:النص|Statement}}</th><th scope="col">{{t:السبب|Rationale}}</th><th scope="col">{{t:المصدر|Source}}</th><th scope="col">{{t:الأولوية|Priority}}</th><th scope="col">{{t:معيار القبول|Acceptance}}</th><th scope="col">{{t:المالك|Owner}}</th><th scope="col">{{t:الحالة|Status}}</th></tr></thead>
          <tbody>
            <tr><th scope="row"><span class="ak-id">FR-001</span></th><td>{{t:عندما يرسل عضو طلبًا صالحًا، يجب أن يعطيه النظام معرّفًا فريدًا خلال ثانية واحدة.|When a member submits a valid request, the system shall assign it a unique ID within 1 second.}}</td><td>{{t:يُشار إلى الطلبات في الدعم والتدقيق.|Requests are referenced in support and audits.}}</td><td><span class="ak-id">BR-03</span></td><td><span class="ak-id">Must@R1</span></td><td>{{t:بافتراض عضو مسجّل الدخول، عندما يرسل طلبًا صالحًا، فإن النظام يعرض معرّفًا جديدًا بصيغة REQ-YYYY-NNNNNN خلال ثانية واحدة.|Given a signed-in member, When they submit a valid request, Then the system shows a new ID in the format REQ-YYYY-NNNNNN within 1 second.}}</td><td>{{t:عمر نبيل|Omar Nabil}}</td><td><span class="ak-status caption" data-tone="success">{{t:تمت مراجعته|reviewed}}</span></td></tr>
            <tr><th scope="row"><span class="ak-id">FR-002</span></th><td>{{t:إذا فشلت عملية دفع، فيجب أن يحتفظ النظام بالبيانات المُدخلة ويعرض السبب.|If a payment fails, then the system shall keep the entered data and show the reason.}}</td><td>{{t:لا يُطلب من أحد إعادة إدخال بياناته.|Nobody has to type their data again.}}</td><td><span class="ak-id">BR-05</span></td><td><span class="ak-id">Should@R1</span></td><td>{{t:بافتراض نموذج دفع مكتمل، عندما يرفض مزوّد الدفع العملية، فإن الحقول تبقى ممتلئة ويظهر السبب في أعلى النموذج.|Given a completed payment form, When the payment provider declines it, Then every field keeps its value and the reason shows at the top of the form.}}</td><td>{{t:سارة علي|Sara Ali}}</td><td><span class="ak-status caption" data-tone="warning">{{t:مسودة|draft}}</span></td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h3}}">
      <h2 class="heading-md" id="{{id:h3}}">{{t:3. المتطلبات غير الوظيفية|3. Non-functional requirements}}</h2>
      <div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:المتطلبات غير الوظيفية|Non-functional requirements}}">
        <table class="ak-table body-sm">
          <caption class="heading-sm">{{t:المتطلبات غير الوظيفية (1)|Non-functional requirements (1)}}</caption>
          <thead><tr><th scope="col">{{t:المعرّف|ID}}</th><th scope="col">{{t:النص|Statement}}</th><th scope="col">{{t:المقياس|Metric}}</th><th scope="col">{{t:الحد|Threshold}}</th><th scope="col">{{t:الطريقة|Method}}</th><th scope="col">{{t:البيئة|Environment}}</th><th scope="col">{{t:التحقق|Verification}}</th><th scope="col">{{t:حالة الادعاء|Claim}}</th></tr></thead>
          <tbody>
            <tr><th scope="row"><span class="ak-id">NFR-01</span></th><td>{{t:يجب أن تُحمَّل قائمة الطلبات ضمن الحد المذكور تحت الحمل المتوقع.|The request list shall load within the threshold under the expected load.}}</td><td>{{t:زمن التحميل عند المئين 95|Load time, 95th percentile}}</td><td><span class="ak-id">≤ 1.5 s</span></td><td>{{t:اختبار حمل، 200 مستخدم افتراضي لمدة 10 دقائق|Load test, 200 virtual users for 10 minutes}}</td><td>{{t:بيئة الاختبار، 10,000 طلب|Staging, 10,000 requests}}</td><td>{{t:اختبار (T)|Test (T)}}</td><td><span class="ak-status caption" data-tone="warning">UNVERIFIED</span></td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h4}}">
      <h2 class="heading-md" id="{{id:h4}}">{{t:4. التتبع|4. Traceability}}</h2>
      <div class="ak-table-wrap" tabindex="0" role="region" aria-label="{{t:مصفوفة التتبع|Traceability matrix}}">
        <table class="ak-table body-sm">
          <caption class="heading-sm">{{t:مصفوفة التتبع|Traceability matrix}}</caption>
          <thead><tr><th scope="col">{{t:متطلب العمل|Business rule}}</th><th scope="col">{{t:الميزة|Feature}}</th><th scope="col">{{t:المتطلب|Requirement}}</th><th scope="col">{{t:التنفيذ|Implementation}}</th><th scope="col">{{t:الاختبار|Test}}</th><th scope="col">{{t:الدليل|Evidence}}</th></tr></thead>
          <tbody>
            <tr><td><span class="ak-id">BR-03</span></td><td><span class="ak-id">FEAT-02</span></td><th scope="row"><span class="ak-id">FR-001</span></th><td><span class="ak-id">API-04</span></td><td><span class="ak-id">TEST-011</span></td><td><span class="ak-status caption" data-tone="success">VERIFIED 2027-03-02 CI</span></td></tr>
            <tr><td><span class="ak-id">BR-05</span></td><td><span class="ak-id">FEAT-04</span></td><th scope="row"><span class="ak-id">FR-002</span></th><td><span class="ak-id">MOD-07</span></td><td>{{t:لا يوجد بعد|None yet}}</td><td><span class="ak-status caption" data-tone="danger">{{t:يتيم — يفشل البوابة|Orphan — fails the gate}}</span></td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h5}}">
      <h2 class="heading-md" id="{{id:h5}}">{{t:5. حالات الادعاء|5. Claim labels}}</h2>
      <p class="body-sm">{{t:كل رقم أو حقيقة لها مصدر، أو تُوسم بأنها افتراض. الموافقة لا تعني التحقق.|Every number or fact has a source or is marked as an assumption. Approval never implies verification.}}</p>
      <ul class="ak-cluster" aria-label="{{t:حالات الادعاء|Claim labels}}">
        <li><span class="ak-status caption" data-tone="success">VERIFIED 2027-03-02 CI</span></li>
        <li><span class="ak-status caption" data-tone="info">PARTIALLY_VERIFIED</span></li>
        <li><span class="ak-status caption" data-tone="warning">UNVERIFIED</span></li>
        <li><span class="ak-status caption" data-tone="accent">ASSUMPTION</span></li>
        <li><span class="ak-status caption" data-tone="danger">CONTRADICTORY</span></li>
      </ul>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h6}}">
      <h2 class="heading-md" id="{{id:h6}}">{{t:6. القرارات والمخاطر|6. Decisions and risks}}</h2>
      <div class="ak-alert body-sm" role="note">{{icon:info}}<div class="ak-alert__body"><strong><span class="ak-id">ADR-0001</span> · {{t:مقبول: تُخزَّن المبالغ بوحدات صغرى صحيحة|Accepted: money is stored as integer minor units}}</strong><p>{{t:السياق: الأرقام العشرية تفقد الدقة. القرار: عدد صحيح مع رمز ISO 4217. العواقب: كل عرض يمر عبر منسّق اللغة.|Context: floating-point numbers lose precision. Decision: an integer plus an ISO 4217 code. Consequences: every display goes through the locale formatter.}}</p></div></div>
      <div class="ak-alert body-sm" data-tone="warning" role="note">{{icon:alert-triangle}}<div class="ak-alert__body"><strong><span class="ak-id">RISK-001</span> · {{t:مزود الدفع لم يؤكد حدود الطلبات|The payment provider has not confirmed its rate limits}}</strong><p>{{t:الاحتمال 3 من 5، الأثر 4 من 5 على NFR-01 (الدرجة 12). المعالجة: اختبار حمل مع المزود قبل 15 مارس. المالك: عمر نبيل.|Likelihood 3/5, impact 4/5 on NFR-01 (score 12). Mitigation: load test with the provider before 15 March. Owner: Omar Nabil.}}</p></div></div>
    </section>

    <section class="ak-stack" aria-labelledby="{{id:h7}}">
      <h2 class="heading-md" id="{{id:h7}}">{{t:7. أسئلة مفتوحة|7. Open questions}}</h2>
      <ol class="body-sm">
        <li>{{t:هل يحتاج الطلب إلى أكثر من مراجع واحد؟ المالك: عمر نبيل · الموعد: 10 مارس 2027.|Does a request need more than one reviewer? Owner: Omar Nabil · due 10 Mar 2027.}}</li>
        <li>{{t:ما مدة الاحتفاظ بالطلبات الملغاة؟ المالك: سارة علي · الموعد: 12 مارس 2027.|How long are canceled requests kept? Owner: Sara Ali · due 12 Mar 2027.}}</li>
      </ol>
    </section>

    <section class="ak-summary" aria-labelledby="{{id:h8}}">
      <h2 class="heading-sm" id="{{id:h8}}">{{t:8. الاعتماد|8. Sign-off}}</h2>
      <div class="ak-summary__row body-sm"><span>{{t:يعتمده|Signed off by}}</span><span>{{t:مالك المنتج فقط|Product owner only}}</span></div>
      <div class="ak-summary__row body-sm"><span>{{t:الحالة|Status}}</span><span class="ak-status caption" data-tone="warning">{{t:بانتظار الموافقة|Awaiting approval}}</span></div>
      <p class="caption">{{t:لا يعتمد الكاتب مستنده. يسجل المالك الموافقة مع التاريخ والنطاق.|The author never approves their own document. The owner records the approval with its date and scope.}}</p>
    </section>
  </main>
</div>
<!--/PANEL-->
