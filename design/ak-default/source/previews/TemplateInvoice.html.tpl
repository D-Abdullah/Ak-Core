<!-- @dsCard group="Templates" height=3200 subtitle="An invoice in both languages that prints on A4: parties, a long table with a repeated head, discount, tax line and totals; sample only" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب الفاتورة|Invoice template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateInvoice" data-ak-variant="default">
  <a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
  <header class="ak-topnav ak-night body-md" data-theme="dark"><a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a><nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#">{{t:الرئيسية|Home}}</a></li><li><a class="ak-topnav__link" href="#" aria-current="true">{{t:المشاريع|Projects}}</a></li><li><a class="ak-topnav__link" href="#">{{t:المساعدة|Help}}</a></li></ul></nav><div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" hreflang="{{t:en|ar}}" lang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="secondary" href="#">{{t:تواصل معنا|Contact us}}</a><button type="button" class="ak-iconbtn ak-topnav__menu ak-topnav__keep" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div></header>
  <dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}">
    <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div>
    <nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist">
      <li><a class="ak-navitem" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
      <li><a class="ak-navitem" href="#" aria-current="true">{{icon:list}}<span>{{t:المشاريع|Projects}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    </ul></nav>
    <div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#">{{t:تواصل معنا|Contact us}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
  </dialog>
  <main class="ak-shell__main ak-com-main" id="{{id:main}}" tabindex="-1">
    <header class="ak-com-head">
      <p class="caption ak-field__hint">{{t:فاتورة نموذجية|Sample invoice}}</p>
      <h1 class="heading-xl">{{t:فاتورة|Invoice}} <bdi class="ak-id">INV-2027-0042</bdi></h1>
      <p class="ak-cluster"><span class="ak-status caption" data-tone="success">{{t:مدفوعة|Paid}}</span><span class="body-sm">{{t:دُفعت يوم {{date:2027-04-04}}، ولا مبلغ مستحق.|Paid on {{date:2027-04-04}}. Nothing is due.}}</span></p>
      <p class="ak-cluster ak-com-noprint"><button type="button" class="ak-btn" data-variant="primary" data-com-print>{{icon:download}}<span>{{t:طباعة أو حفظ PDF|Print or save as PDF}}</span></button></p>
    </header>
    <dl class="ak-com-parties body-sm">
      <div><dt>{{t:من|From}}</dt><dd><strong>{{t:اسم العلامة|Brand name}}</strong><br>{{t:عنوان تجريبي، المدينة|Sample address, City}}<br>{{t:الرقم الضريبي (تجريبي):|Tax number (sample):}} <bdi class="ak-id">000-000-000</bdi></dd></div>
      <div><dt>{{t:إلى|To}}</dt><dd><strong>{{t:ليلى حسن|Layla Hassan}}</strong><br>{{t:مشروع أطلس|Project Atlas}}<br><bdi>layla@example.com</bdi></dd></div>
      <div><dt>{{t:الطلب|Request}}</dt><dd><strong>{{t:الطلب 1051: مراجعة التقرير السنوي|Request 1051: Annual report review}}</strong><br>{{t:تاريخ الإصدار: {{date:2027-04-04}}|Issued on {{date:2027-04-04}}}}</dd></div>
    </dl>
    <div class="ak-table-wrap ak-com-table" data-stack>
      <table class="ak-table body-sm" role="table">
        <caption class="heading-sm" id="{{id:lines}}">{{t:بنود المراجعة|Review lines}}</caption>
        <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">{{t:البند|Item}}</th><th role="columnheader" scope="col" data-numeric>{{t:الصفحات|Pages}}</th><th role="columnheader" scope="col" data-numeric>{{t:المبلغ|Amount}}</th></tr></thead>
        <tbody role="rowgroup">
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، الملخص التنفيذي|First review, executive summary}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">2</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، رسالة الإدارة|First review, letter from management}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">3</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، نشاط العام|First review, the year in review}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">4</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، المشاريع المنجزة|First review, completed projects}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">5</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، المشاريع الجارية|First review, ongoing projects}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">2</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، خطة العام القادم|First review, plan for next year}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">3</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، الفريق|First review, the team}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">4</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، التدريب|First review, training}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">5</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، المشتريات|First review, purchasing}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">2</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، المخاطر|First review, risks}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">3</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، الجداول المالية|First review, financial tables}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">4</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، الإيضاحات|First review, notes to the tables}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">5</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، الملاحق|First review, appendices}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">2</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، الرسوم البيانية|First review, charts}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">3</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الأولى، الفهرس والمراجع|First review, index and references}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">4</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:30}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، الملخص التنفيذي|Second review, executive summary}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">2</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، رسالة الإدارة|Second review, letter from management}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">3</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، نشاط العام|Second review, the year in review}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">4</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، المشاريع المنجزة|Second review, completed projects}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">5</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، المشاريع الجارية|Second review, ongoing projects}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">2</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، خطة العام القادم|Second review, plan for next year}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">3</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، الفريق|Second review, the team}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">4</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، التدريب|Second review, training}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">5</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، المشتريات|Second review, purchasing}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">2</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، المخاطر|Second review, risks}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">3</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، الجداول المالية|Second review, financial tables}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">4</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، الإيضاحات|Second review, notes to the tables}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">5</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، الملاحق|Second review, appendices}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">2</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، الرسوم البيانية|Second review, charts}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">3</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:المراجعة الثانية، الفهرس والمراجع|Second review, index and references}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">4</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:20}}</bdi></td></tr>
          <tr role="row"><th role="rowheader" scope="row">{{t:تصدير البيانات|Data export}}</th><td role="cell" data-numeric data-label="{{t:الصفحات|Pages}}">1</td><td role="cell" data-numeric data-label="{{t:المبلغ|Amount}}" data-com-row><bdi>{{money:150}}</bdi></td></tr>
        </tbody>
      </table>
    </div>
    <div class="ak-com-totals">
      <section class="ak-breakdown body-sm" aria-labelledby="{{id:sum}}">
        <h2 class="heading-sm" id="{{id:sum}}">{{t:الإجماليات|Totals}}</h2>
        <ul class="ak-breakdown__lines">
          <li class="ak-breakdown__line"><span>{{t:مجموع البنود|Sum of the lines}}</span><span class="ak-breakdown__amount" data-com-sub><bdi>{{money:900}}</bdi></span></li>
          <li class="ak-breakdown__line" data-kind="discount"><span>{{t:خصم العضوية|Member discount}}</span><span class="ak-breakdown__amount" data-com-discount><bdi>{{money:-90}}</bdi></span></li>
          <li class="ak-breakdown__line"><span>{{t:الضريبة (نسبة تجريبية 15%)|Tax (sample rate 15%)}}</span><span class="ak-breakdown__amount" data-com-tax><bdi>{{money:121.50}}</bdi></span></li>
          <li class="ak-breakdown__line"><span>{{t:رسوم المعالجة|Processing fee}}</span><span class="ak-breakdown__amount" data-com-fee><bdi>{{money:18}}</bdi></span></li>
        </ul>
        <p class="ak-breakdown__total heading-sm"><span>{{t:الإجمالي المدفوع|Total paid}}</span><span class="ak-breakdown__amount" data-com-total><bdi>{{money:949.50}}</bdi></span></p>
      </section>
      <p class="caption ak-field__hint">{{t:مثال للعرض فقط. ما يجب أن تتضمنه الفاتورة يختلف من بلد إلى آخر، فراجِعه قبل الاستخدام.|A sample only. What an invoice must contain differs from country to country, so check it before you use it.}}</p>
    </div>
  </main>
  <footer class="ak-footer ak-night body-sm" data-theme="dark"><div class="ak-footer__legal caption"><span>{{t:© 2027 اسم العلامة|© 2027 Brand name}}</span><span class="ak-cluster"><a href="#">{{t:الخصوصية|Privacy}}</a><a href="#">{{t:إعدادات الخصوصية|Privacy settings}}</a></span></div></footer>
</div>
<!--/PANEL-->
<script>
/* Sample invoice: the button opens the print window of the browser, where the page can also be saved as a PDF. */
document.querySelectorAll('[data-com-print]').forEach(function (button) {
  button.addEventListener('click', function () { window.print(); });
});
</script>
