<!-- @dsCard group="Data" height=436 subtitle="States: link (hover shown), focus, selectable (selected and not), unavailable, loading skeleton; long titles wrap; media placeholder, meta and footer; no nested interactive traps" -->
<!--PANEL-->
<p class="pv-title overline">{{t:بطاقة|Card}}</p>
<div class="pv-cards">
  <article class="ak-card" data-ak-component="Card" data-ak-variant="link" data-ak-state="hover">
    <div class="ak-card__media" aria-hidden="true">{{icon:image}}</div>
    <h3 class="heading-sm"><a class="ak-card__link" href="#">{{t:قاعة النيل الكبرى|Grand Nile Hall}}</a></h3>
    <p class="ak-card__meta caption">{{icon:map-pin}}<span>{{t:الزمالك، القاهرة|Zamalek, Cairo}}</span> · <span>{{t:حتى 400 ضيف|Up to 400 guests}}</span></p>
    <div class="ak-card__foot"><span class="body-sm">{{t:من 280 ج.م. للضيف|From EGP 280 per guest}}</span><span class="ak-status caption" data-tone="success">{{t:متاح|Available}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="selectable">
    <label class="ak-card__select ak-check"><input type="checkbox" checked aria-labelledby="{{id:t2}}"></label>
    <h3 class="heading-sm" id="{{id:t2}}">{{t:الباقة الذهبية|Gold package}}</h3>
    <p class="body-sm">{{t:تصوير 6 ساعات، ضيافة كاملة، تنسيق زهور.|6-hour photography, full catering, floral design.}}</p>
    <div class="ak-card__foot"><span class="label">{{t:450 ج.م. للضيف|EGP 450 per guest}}</span><span class="ak-status caption" data-tone="premium">{{icon:star}}{{t:الأكثر حجزًا|Most booked}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="link">
    <h3 class="heading-sm"><a class="ak-card__link" href="#" data-ak-state="focus">{{t:حديقة الزمالك|Zamalek Garden}}</a></h3>
    <p class="ak-card__meta caption">{{icon:map-pin}}<span>{{t:الزمالك، القاهرة|Zamalek, Cairo}}</span> · <span>{{t:حتى 220 ضيفًا|Up to 220 guests}}</span></p>
    <div class="ak-card__foot"><span class="body-sm">{{t:من 380 ج.م. للضيف|From EGP 380 per guest}}</span><span class="ak-status caption" data-tone="success">{{t:متاح|Available}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="selectable">
    <label class="ak-card__select ak-check"><input type="checkbox" aria-labelledby="{{id:t4}}"></label>
    <h3 class="heading-sm" id="{{id:t4}}">{{t:الباقة البلاتينية مع الإقامة الفندقية للعروسين وخدمة استقبال الضيوف من المطار|Platinum package with an overnight suite for the couple and airport guest pickup}}</h3>
    <p class="body-sm">{{t:العنوان الطويل يلتف إلى سطر جديد ولا يُقص.|A long title wraps to a new line; it is never cut off.}}</p>
    <div class="ak-card__foot"><span class="label">{{t:720 ج.م. للضيف|EGP 720 per guest}}</span></div>
  </article>
  <article class="ak-card" data-ak-component="Card" data-ak-variant="unavailable">
    <h3 class="heading-sm"><a class="ak-card__link" href="#">{{t:تراس المعادي|Maadi Terrace}}</a></h3>
    <p class="ak-card__meta caption">{{icon:map-pin}}<span>{{t:المعادي، القاهرة|Maadi, Cairo}}</span> · <span>{{t:حتى 150 ضيفًا|Up to 150 guests}}</span></p>
    <div class="ak-card__foot"><span class="body-sm">{{t:من 320 ج.م. للضيف|From EGP 320 per guest}}</span><span class="ak-status caption">{{t:محجوز في 14 مارس|Booked on 14 Mar}}</span></div>
  </article>
  <div class="ak-card ak-skel" data-ak-component="Card" data-ak-variant="loading" aria-hidden="true"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span></div>
</div>
<p class="ak-sr-only" role="status">{{t:جارٍ تحميل قاعة أخرى|Loading one more venue}}</p>
<!--/PANEL-->
