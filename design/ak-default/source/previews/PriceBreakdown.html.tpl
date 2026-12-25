<!-- @dsCard group="Data" height=1900 subtitle="The lines that make up a total: items that expand, discount, tax, fee, pay now and later; a changed price with its reason; not final yet; loading; fits a column, a sheet and a narrow message" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:تفصيل السعر|Price breakdown}}</p>
<div class="pv-narrow">
<section class="ak-breakdown body-sm" aria-labelledby="{{id:a}}" data-ak-component="PriceBreakdown" data-ak-variant="default">
  <h3 class="heading-sm" id="{{id:a}}">{{t:ملخص المبلغ|Price summary}}</h3>
  <ul class="ak-breakdown__lines">
    <li><details class="ak-breakdown__group" open><summary class="ak-breakdown__line"><span>{{icon:chevron-down}}{{t:3 عناصر|3 items}}</span><span class="ak-breakdown__amount"><bdi>{{money:900}}</bdi></span></summary>
      <ul class="ak-breakdown__lines">
    <li class="ak-breakdown__line"><span>{{t:مراجعة التقرير السنوي|Annual report review}}</span><span class="ak-breakdown__amount"><bdi>{{money:450}}</bdi></span></li>
    <li class="ak-breakdown__line"><span>{{t:مراجعة ثانية|Second review}}</span><span class="ak-breakdown__amount"><bdi>{{money:300}}</bdi></span></li>
    <li class="ak-breakdown__line"><span>{{t:تصدير البيانات|Data export}}</span><span class="ak-breakdown__amount"><bdi>{{money:150}}</bdi></span></li>
      </ul></details></li>
    <li class="ak-breakdown__line" data-kind="discount"><span>{{t:خصم العضوية|Member discount}}</span><span class="ak-breakdown__amount"><bdi>−{{money:90}}</bdi></span></li>
    <li class="ak-breakdown__line"><span>{{t:الضريبة|Tax}}</span><span class="ak-breakdown__amount"><bdi>{{money:121.5}}</bdi></span></li>
    <li class="ak-breakdown__line"><span>{{t:رسوم المعالجة|Processing fee}}<span class="ak-breakdown__note caption">{{t:تُدفع مرة واحدة لكل طلب|Charged once per request}}</span></span><span class="ak-breakdown__amount"><bdi>{{money:18}}</bdi></span></li>
  </ul>
  <p class="ak-breakdown__total heading-sm" role="status" aria-atomic="true"><span>{{t:الإجمالي|Total}}</span><span class="ak-breakdown__amount"><bdi>{{money:949.5}}</bdi></span></p>
  <ul class="ak-breakdown__lines ak-breakdown__split">
    <li class="ak-breakdown__line"><span>{{t:تدفع الآن|You pay now}}</span><span class="ak-breakdown__amount"><bdi>{{money:300}}</bdi></span></li>
    <li class="ak-breakdown__line"><span>{{t:تدفع لاحقًا|You pay later}}<span class="ak-breakdown__note caption">{{t:عند تسليم المراجعة|When the review is delivered}}</span></span><span class="ak-breakdown__amount"><bdi>{{money:649.5}}</bdi></span></li>
  </ul>
</section>
</div>
<div class="pv-compare">
<section class="ak-breakdown body-sm" aria-labelledby="{{id:b}}" data-ak-component="PriceBreakdown" data-ak-variant="changed">
  <h3 class="heading-sm" id="{{id:b}}">{{t:ملخص المبلغ|Price summary}}</h3>
  <ul class="ak-breakdown__lines">
    <li class="ak-breakdown__line" data-kind="changed"><span>{{t:خطة Standard|Standard plan}}<span class="ak-breakdown__note caption">{{t:تغيّر السعر في 3 مارس 2027: أُضيف ملف إلى الطلب.|Price changed on 3 March 2027: one file was added to the request.}}</span></span><span class="ak-breakdown__amount"><del><span class="ak-sr-only">{{t:كان|was}} </span><bdi>{{money:450}}</bdi></del> <span class="ak-sr-only">{{t:أصبح|now}} </span><bdi>{{money:480}}</bdi></span></li>
  </ul>
  <p class="ak-breakdown__total heading-sm" role="status" aria-atomic="true"><span>{{t:الإجمالي|Total}}</span><span class="ak-breakdown__amount"><bdi>{{money:480}}</bdi></span></p>
</section>
<section class="ak-breakdown body-sm" aria-labelledby="{{id:c}}" data-ak-component="PriceBreakdown" data-ak-variant="not-final">
  <h3 class="heading-sm" id="{{id:c}}">{{t:ملخص المبلغ|Price summary}}</h3>
  <ul class="ak-breakdown__lines">
    <li class="ak-breakdown__line"><span>{{t:3 عناصر|3 items}}</span><span class="ak-breakdown__amount"><bdi>{{money:900}}</bdi></span></li>
    <li class="ak-breakdown__line"><span>{{t:الضريبة|Tax}}</span><span class="ak-breakdown__amount">{{t:تُحسب لاحقًا|Calculated later}}</span></li>
  </ul>
  <p class="ak-breakdown__total heading-sm" role="status" aria-atomic="true"><span>{{t:التقدير|Estimate}}</span><span class="ak-breakdown__amount"><bdi>{{money:900}}</bdi></span></p>
  <p class="ak-breakdown__pending"><span class="ak-status caption" data-tone="warning">{{t:السعر ليس نهائيًا بعد|Price not final yet}}</span><span class="ak-breakdown__note caption">{{t:يؤكده المراجع قبل أن تدفع أي شيء.|The reviewer confirms it before you pay anything.}}</span></p>
</section>
<section class="ak-breakdown body-sm" aria-labelledby="{{id:d}}" data-ak-component="PriceBreakdown" data-ak-variant="loading" aria-busy="true">
  <h3 class="heading-sm" id="{{id:d}}">{{t:ملخص المبلغ|Price summary}}</h3>
  <ul class="ak-breakdown__lines" aria-hidden="true">
    <li class="ak-breakdown__line"><span class="ak-skeleton"></span><span class="ak-skeleton"></span></li>
    <li class="ak-breakdown__line"><span class="ak-skeleton"></span><span class="ak-skeleton"></span></li>
    <li class="ak-breakdown__line"><span class="ak-skeleton"></span><span class="ak-skeleton"></span></li>
  </ul>
  <p class="ak-breakdown__total" role="status">{{t:جارٍ حساب الإجمالي…|Calculating the total…}}</p>
</section>
</div>
<!--/PANEL-->
