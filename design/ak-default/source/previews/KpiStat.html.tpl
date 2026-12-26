<!-- @dsCard group="Data" height=560 subtitle="Key figure: label, value, delta with direction in words, comparison period, sparkline; signature numeral for hero figures only" -->
<!--PANEL-->
<p class="pv-title overline">{{t:مؤشر أداء|KPI stat}}</p>
<div class="pv-grid">
  <div class="ak-kpi" data-ak-component="KpiStat" data-ak-variant="default">
    <p class="ak-kpi__label label">{{t:إيرادات فبراير|February revenue}}</p>
    <p class="ak-kpi__value heading-sm">{{t:1.24 مليون ¤|¤1.24M}}</p>
    <p class="ak-kpi__delta caption" data-trend="good">{{icon:arrow-up}}<strong>{{t:زيادة|Up}} <span class="ak-id">12%</span></strong><span>{{t:مقارنة بيناير|vs January}}</span></p>
    <svg class="ak-spark" viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-label="{{t:اتجاه صاعد خلال 6 أشهر|Rising trend over 6 months}}"><path d="{{t:M100 24 L80 22 L60 25 L40 16 L20 12 L0 6|M0 24 L20 22 L40 25 L60 16 L80 12 L100 6}}"/><circle cx="{{t:0|100}}" cy="6" r="2.2"/></svg>
  </div>
  <div class="ak-kpi" data-ak-component="KpiStat" data-ak-variant="bad">
    <p class="ak-kpi__label label">{{t:نسبة التأخر|Overdue rate}}</p>
    <p class="ak-kpi__value heading-sm">4.8%</p>
    <p class="ak-kpi__delta caption" data-trend="bad">{{icon:arrow-up}}<strong>{{t:زيادة|Up}} <span class="ak-id">1.1</span> {{t:نقطة|pts}}</strong><span>{{t:مقارنة بيناير|vs January}}</span></p>
  </div>
  <div class="ak-kpi" data-ak-component="KpiStat" data-ak-variant="signature">
    <p class="ak-kpi__label label">{{t:طلبات هذا العام|Requests this year}}</p>
    <p class="ak-kpi__value display-lg" data-signature>1,248</p>
    <p class="ak-kpi__delta caption"><span>{{t:حتى 4 مارس 2027|Through 4 Mar 2027}}</span></p>
  </div>
</div>
<div class="pv-grid">
  <div class="ak-kpi" data-ak-component="KpiStat" data-ak-variant="loading" aria-busy="true">
    <p class="ak-kpi__label label">{{t:إيرادات مارس|March revenue}}</p>
    <p class="ak-kpi__value"><span class="ak-skeleton"></span><span class="ak-sr-only">{{t:جارٍ التحميل|Loading}}</span></p>
    <p class="ak-kpi__delta caption"><span class="ak-skeleton"></span></p>
  </div>
  <div class="ak-kpi" data-ak-component="KpiStat" data-ak-variant="no-data">
    <p class="ak-kpi__label label">{{t:طلبات أبريل|April requests}}</p>
    <p class="ak-kpi__value heading-sm">—</p>
    <p class="ak-kpi__delta caption"><span>{{t:لا توجد طلبات في أبريل بعد|No requests in April yet}}</span></p>
  </div>
  <div class="ak-kpi" data-ak-component="KpiStat" data-ak-variant="error">
    <p class="ak-kpi__label label">{{t:متوسط وقت الرد|Average reply time}}</p>
    <p class="ak-kpi__delta caption" data-state="error">{{icon:alert-octagon}}<span>{{t:تعذّر تحميل الرقم|The figure could not load}}</span></p>
    <button class="ak-btn" data-size="sm" data-variant="secondary">{{t:إعادة المحاولة|Try again}}</button>
  </div>
</div>
<!--/PANEL-->
