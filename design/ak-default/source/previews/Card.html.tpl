<!-- @dsCard group="Data" height=436 subtitle="States: link (hover shown), focus, selectable (selected and not), unavailable, loading skeleton; long titles wrap; media placeholder, meta and footer; no nested interactive traps" -->
<!--PANEL-->
<p class="pv-title overline">{{t:بطاقة|Card}}</p>
<div class="pv-cards">
  <article class="ak-card" data-ak-component="Card" data-ak-variant="link" data-ak-state="hover">
    <div class="ak-card__media" aria-hidden="true">{{icon:image}}</div>
    <h3 class="heading-sm"><a class="ak-card__link" href="#">{{t:مشروع أطلس|Project Atlas}}</a></h3>
    <p class="ak-card__meta caption">{{icon:map-pin}}<span>{{t:المنطقة الشمالية|North region}}</span> · <span>{{t:حتى 400 عضو|Up to 400 members}}</span></p>
    <div class="ak-card__foot"><span class="body-sm">{{t:من {{money:280}} للوحدة|From {{money:280}} per unit}}</span><span class="ak-status caption" data-tone="success">{{t:متاح|Available}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="selectable">
    <label class="ak-card__select ak-check"><input type="checkbox" checked aria-labelledby="{{id:t2}}"></label>
    <h3 class="heading-sm" id="{{id:t2}}">{{t:الخطة القياسية|Standard plan}}</h3>
    <p class="body-sm">{{t:دعم 6 ساعات يوميًا، تقارير كاملة، مراجعة أسبوعية.|6 hours of daily support, full reports, weekly review.}}</p>
    <div class="ak-card__foot"><span class="label">{{t:{{money:450}} للوحدة|{{money:450}} per unit}}</span><span class="ak-status caption" data-tone="premium">{{icon:star}}{{t:الأكثر اختيارًا|Most chosen}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="link">
    <h3 class="heading-sm"><a class="ak-card__link" href="#" data-ak-state="focus">{{t:مشروع الأرز|Project Cedar}}</a></h3>
    <p class="ak-card__meta caption">{{icon:map-pin}}<span>{{t:المنطقة الشمالية|North region}}</span> · <span>{{t:حتى 220 عضوًا|Up to 220 members}}</span></p>
    <div class="ak-card__foot"><span class="body-sm">{{t:من {{money:380}} للوحدة|From {{money:380}} per unit}}</span><span class="ak-status caption" data-tone="success">{{t:متاح|Available}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="selectable">
    <label class="ak-card__select ak-check"><input type="checkbox" aria-labelledby="{{id:t4}}"></label>
    <h3 class="heading-sm" id="{{id:t4}}">{{t:الخطة المتقدمة مع مساحة تخزين إضافية وتقارير مخصصة ودعم على مدار الساعة لكل أعضاء الفريق|Advanced plan with extra storage, custom reports and round-the-clock support for every team member}}</h3>
    <p class="body-sm">{{t:العنوان الطويل يلتف إلى سطر جديد ولا يُقص.|A long title wraps to a new line; it is never cut off.}}</p>
    <div class="ak-card__foot"><span class="label">{{t:{{money:720}} للوحدة|{{money:720}} per unit}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="unavailable">
    <h3 class="heading-sm"><a class="ak-card__link" href="#">{{t:مشروع دلتا|Project Delta}}</a></h3>
    <p class="ak-card__meta caption">{{icon:map-pin}}<span>{{t:المنطقة الجنوبية|South region}}</span> · <span>{{t:حتى 150 عضوًا|Up to 150 members}}</span></p>
    <div class="ak-card__foot"><span class="body-sm">{{t:من {{money:320}} للوحدة|From {{money:320}} per unit}}</span><span class="ak-status caption">{{t:مشغول في 14 مارس|Full on 14 Mar}}</span></div>
  </article>
  <div class="ak-card ak-skel" data-ak-component="Card" data-ak-variant="loading" aria-hidden="true"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span></div>
</div>
<p class="ak-sr-only" role="status">{{t:جارٍ تحميل مشروع آخر|Loading one more project}}</p>
<!--/PANEL-->
