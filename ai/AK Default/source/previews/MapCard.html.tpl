<!-- @dsCard group="Marketing" height=440 subtitle="Static map preview + address, directions link and landmarks; live map embed loads only on request (privacy, performance)" -->
<!--PANEL-->
<p class="pv-title overline">{{t:بطاقة الموقع|Map card}}</p>
<section class="ak-mapcard" aria-labelledby="{{id:h}}" data-ak-component="MapCard" data-ak-variant="static">
  <div class="ak-mapcard__map" role="img" aria-label="{{t:موقع تقريبي لقاعة النيل الكبرى|Approximate location of Grand Nile Hall}}"><span class="ak-mapcard__pin">{{icon:map-pin}}</span></div>
  <div class="ak-mapcard__body body-sm">
    <h3 class="heading-sm" id="{{id:h}}">{{t:قاعة النيل الكبرى|Grand Nile Hall}}</h3>
    <address>{{t:شارع مثال 12، الزمالك، القاهرة|12 Example Street, Zamalek, Cairo}}</address>
    <p class="ak-field__hint">{{t:مواقف مجانية لـ 120 سيارة · 5 دقائق من محطة المترو|Free parking for 120 cars · 5 minutes from the metro}}</p>
    <div class="pv-row"><a class="ak-btn" data-variant="secondary" href="#">{{icon:external}}<span>{{t:الاتجاهات|Directions}}</span></a><button class="ak-btn" data-variant="ghost">{{t:عرض الخريطة التفاعلية|Show interactive map}}</button></div>
    <p class="ak-mapcard__note caption">{{t:تُحمَّل الخريطة التفاعلية من مزود خارجي.|The interactive map loads from an external provider.}}</p>
  </div>
</section>
<!--/PANEL-->
