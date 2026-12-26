<!-- @dsCard group="Data" height=436 subtitle="States: link (hover shown), focus, selectable (selected and not), unavailable (archived), loading skeleton; long titles wrap; media placeholder, meta and footer; no nested interactive traps" -->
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
<!--/PANEL-->
