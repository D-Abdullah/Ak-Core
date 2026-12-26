<!-- @dsCard group="Marketing" height=440 subtitle="Static map preview + address, directions link and landmarks; live map embed loads only on request (privacy, performance)" -->
<!--PANEL-->
<p class="pv-title overline">{{t:بطاقة الموقع|Map card}}</p>
<section class="ak-mapcard" aria-labelledby="{{id:h}}" data-ak-component="MapCard" data-ak-variant="static">
  <div class="ak-mapcard__map" role="img" aria-label="{{t:خريطة توضيحية مرسومة: مكتب مشروع أطلس بين شارعين قرب حديقة|Drawn sample map: the Project Atlas office between two streets, near a park}}"><svg class="ak-map" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path class="ak-map__water" d="M-10 196C70 176 120 236 210 214S330 160 410 172v40c-80-10-116 40-200 56S70 224-10 240z"/><path class="ak-map__park" d="M24 22h92v70H24zM284 96h88v52h-88z"/><path class="ak-map__block" d="M140 22h54v34h-54zM206 22h62v34h-62zM140 66h128v26h-128zM284 22h40v58h-40zM334 22h38v58h-38zM24 112h44v50H24zM80 112h36v50H80zM140 112h56v40h-56zM208 112h60v40h-60z"/><path class="ak-map__road" d="M-10 102h420M128-10v200M276-10v190M128 170h148"/><path class="ak-map__lane" d="M24 180h80M200 66v26M330 80v16"/><path class="ak-map__tree" d="M44 44h.1M70 36h.1M92 60h.1M56 70h.1M304 118h.1M332 126h.1M356 112h.1"/></svg><span class="ak-mapcard__pin">{{icon:map-pin}}</span><span class="ak-mapcard__sample caption" aria-hidden="true">{{t:خريطة توضيحية|Sample map}}</span></div>
  <div class="ak-mapcard__body body-sm">
    <h3 class="heading-sm" id="{{id:h}}">{{t:مشروع أطلس|Project Atlas}}</h3>
    <address>{{t:1 شارع المثال، مدينة المثال|1 Example Street, Example City}}</address>
    <p class="ak-field__hint">{{t:الطابق الأرضي · الاستقبال من الأحد إلى الخميس|Ground floor · Reception Sunday to Thursday}}</p>
    <div class="pv-row"><a class="ak-btn" data-variant="secondary" href="#">{{icon:external}}<span>{{t:الاتجاهات|Directions}}</span></a><button class="ak-btn" data-variant="ghost">{{t:عرض الخريطة التفاعلية|Show interactive map}}</button></div>
    <p class="ak-mapcard__note caption">{{t:تُحمَّل الخريطة التفاعلية من مزود خارجي.|The interactive map loads from an external provider.}}</p>
  </div>
</section>
<!--/PANEL-->
