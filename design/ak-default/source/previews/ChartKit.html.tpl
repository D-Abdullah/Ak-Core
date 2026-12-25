<!-- @dsCard group="Data" height=2400 subtitle="Bar, line, area, donut and sparkline with title, one-sentence summary and table; static SVG without script, the ECharts adapter where script runs; axes run right to left in Arabic; loading, empty and error" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:الرسوم البيانية|Chart kit}}</p>
<div class="pv-compare">
<figure class="ak-chart" data-ak-chart="bar" data-ak-component="ChartKit" data-ak-variant="bar">
  <figcaption class="heading-sm" id="{{id:b}}">{{t:الطلبات حسب الشهر، 2026|Requests by month, 2026}}</figcaption>
  <p class="ak-chart__summary body-sm" id="{{id:bd}}">{{t:ديسمبر هو الأعلى بعدد 140 طلبًا، ونوفمبر هو الأقل بعدد 50 طلبًا.|December was the busiest month (140 requests), November the quietest (50).}}</p>
  <svg class="ak-chart__plot" role="img" data-ticks="none" aria-labelledby="{{id:b}}" aria-describedby="{{id:bd}}">
    <line class="axis" x1="0" x2="100%" y1="100%" y2="100%"/>
    <svg x="{{t:83.35%|0%}}" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="60%" width="100%" height="110%"/></svg><text x="{{t:91.67%|8.33%}}" y="60%" dy="-6" text-anchor="middle">60</text>
    <svg x="{{t:66.68%|16.67%}}" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="46.67%" width="100%" height="110%"/></svg><text x="{{t:75%|25%}}" y="46.67%" dy="-6" text-anchor="middle">80</text>
    <svg x="{{t:50.01%|33.34%}}" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="20%" width="100%" height="110%"/></svg><text x="{{t:58.33%|41.67%}}" y="20%" dy="-6" text-anchor="middle">120</text>
    <svg x="{{t:33.34%|50.01%}}" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="33.33%" width="100%" height="110%"/></svg><text x="{{t:41.67%|58.33%}}" y="33.33%" dy="-6" text-anchor="middle">100</text>
    <svg x="{{t:16.67%|66.68%}}" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="66.67%" width="100%" height="110%"/></svg><text x="{{t:25%|75%}}" y="66.67%" dy="-6" text-anchor="middle">50</text>
    <svg x="{{t:0%|83.35%}}" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="6.67%" width="100%" height="110%"/></svg><text x="{{t:8.33%|91.67%}}" y="6.67%" dy="-6" text-anchor="middle">140</text>
    <text x="{{t:91.67%|8.33%}}" y="100%" dy="18" text-anchor="middle">{{t:يوليو|Jul}}</text><text x="{{t:75%|25%}}" y="100%" dy="18" text-anchor="middle">{{t:أغسطس|Aug}}</text><text x="{{t:58.33%|41.67%}}" y="100%" dy="18" text-anchor="middle">{{t:سبتمبر|Sep}}</text><text x="{{t:41.67%|58.33%}}" y="100%" dy="18" text-anchor="middle">{{t:أكتوبر|Oct}}</text><text x="{{t:25%|75%}}" y="100%" dy="18" text-anchor="middle">{{t:نوفمبر|Nov}}</text><text x="{{t:8.33%|91.67%}}" y="100%" dy="18" text-anchor="middle">{{t:ديسمبر|Dec}}</text>
  </svg>
  <details class="ak-chart__data">
    <summary class="ak-btn" data-size="sm" data-variant="secondary">{{icon:list}}<span>{{t:عرض كجدول|Show as table}}</span></summary>
    <div class="ak-table-wrap"><table class="ak-table" aria-labelledby="{{id:b}}"><thead><tr><th scope="col">{{t:الشهر|Month}}</th><th scope="col" data-numeric>{{t:الطلبات|Requests}}</th></tr></thead><tbody>
      <tr><th scope="row" data-short="{{t:يوليو|Jul}}">{{t:يوليو|July}}</th><td data-numeric>60</td></tr>
      <tr><th scope="row" data-short="{{t:أغسطس|Aug}}">{{t:أغسطس|August}}</th><td data-numeric>80</td></tr>
      <tr><th scope="row" data-short="{{t:سبتمبر|Sep}}">{{t:سبتمبر|September}}</th><td data-numeric>120</td></tr>
      <tr><th scope="row" data-short="{{t:أكتوبر|Oct}}">{{t:أكتوبر|October}}</th><td data-numeric>100</td></tr>
      <tr><th scope="row" data-short="{{t:نوفمبر|Nov}}">{{t:نوفمبر|November}}</th><td data-numeric>50</td></tr>
      <tr><th scope="row" data-short="{{t:ديسمبر|Dec}}">{{t:ديسمبر|December}}</th><td data-numeric>140</td></tr>
    </tbody></table></div>
  </details>
</figure>
<figure class="ak-chart" data-ak-chart="line" data-ak-component="ChartKit" data-ak-variant="line">
  <figcaption class="heading-sm" id="{{id:l}}">{{t:الإيراد مقابل الهدف (بالمليون، ¤)|Revenue vs target (¤ M)}}</figcaption>
  <p class="ak-chart__summary body-sm" id="{{id:ld}}">{{t:تجاوز الإيراد الهدف لأول مرة في ديسمبر: 1.24 مقابل 1.10.|Revenue passed the target for the first time in December: 1.24 against 1.10.}}</p>
  <ul class="ak-legend caption"><li class="s1"><i></i><span>{{t:الإيراد|Revenue}}</span></li><li class="s2 dash"><i></i><span>{{t:الهدف|Target}}</span></li></ul>
  <svg class="ak-chart__plot" role="img" aria-labelledby="{{id:l}}" aria-describedby="{{id:ld}}">
    <line class="grid" x1="0" x2="100%" y1="0%" y2="0%"/><text x="{{t:100%|0}}" dx="{{t:8|-8}}" y="0%" dy="4" text-anchor="{{t:start|end}}">1.5</text>
    <line class="grid" x1="0" x2="100%" y1="33.33%" y2="33.33%"/><text x="{{t:100%|0}}" dx="{{t:8|-8}}" y="33.33%" dy="4" text-anchor="{{t:start|end}}">1.0</text>
    <line class="grid" x1="0" x2="100%" y1="66.67%" y2="66.67%"/><text x="{{t:100%|0}}" dx="{{t:8|-8}}" y="66.67%" dy="4" text-anchor="{{t:start|end}}">0.5</text>
    <line class="axis" x1="0" x2="100%" y1="100%" y2="100%"/><text x="{{t:100%|0}}" dx="{{t:8|-8}}" y="100%" dy="4" text-anchor="{{t:start|end}}">0</text>
    <svg class="ak-chart__scale" viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%">
      <polyline class="s2 line dash" points="{{t:91.67,43.33 75,40 58.33,36.67 41.67,33.33 25,30 8.33,26.67|8.33,43.33 25,40 41.67,36.67 58.33,33.33 75,30 91.67,26.67}}"/>
      <polyline class="s1 line" data-emphasis points="{{t:91.67,68 75,54.67 58.33,48.67 41.67,34.67 25,37.33 8.33,17.33|8.33,68 25,54.67 41.67,48.67 58.33,34.67 75,37.33 91.67,17.33}}"/>
    </svg>
    <line class="s1 point" x1="{{t:8.33%|91.67%}}" x2="{{t:8.33%|91.67%}}" y1="17.33%" y2="17.33%"/>
    <text x="{{t:0%|100%}}" y="17.33%" dy="-10" text-anchor="{{t:start|end}}" class="s1">{{t:الإيراد 1.24|Revenue 1.24}}</text>
    <text x="{{t:91.67%|8.33%}}" y="43.33%" dy="-12" text-anchor="{{t:end|start}}" class="s2">{{t:الهدف|Target}}</text>
    <text x="{{t:75%|25%}}" y="100%" dy="18" text-anchor="middle">{{t:أغسطس|Aug}}</text><text x="{{t:41.67%|58.33%}}" y="100%" dy="18" text-anchor="middle">{{t:أكتوبر|Oct}}</text><text x="{{t:8.33%|91.67%}}" y="100%" dy="18" text-anchor="middle">{{t:ديسمبر|Dec}}</text>
  </svg>
  <details class="ak-chart__data">
    <summary class="ak-btn" data-size="sm" data-variant="secondary">{{icon:list}}<span>{{t:عرض كجدول|Show as table}}</span></summary>
    <div class="ak-table-wrap"><table class="ak-table" aria-labelledby="{{id:l}}"><thead><tr><th scope="col">{{t:الشهر|Month}}</th><th scope="col" data-numeric data-emphasis>{{t:الإيراد|Revenue}}</th><th scope="col" data-numeric>{{t:الهدف|Target}}</th></tr></thead><tbody>
      <tr><th scope="row" data-short="{{t:يوليو|Jul}}">{{t:يوليو|July}}</th><td data-numeric>0.48</td><td data-numeric>0.85</td></tr>
      <tr><th scope="row" data-short="{{t:أغسطس|Aug}}">{{t:أغسطس|August}}</th><td data-numeric>0.68</td><td data-numeric>0.90</td></tr>
      <tr><th scope="row" data-short="{{t:سبتمبر|Sep}}">{{t:سبتمبر|September}}</th><td data-numeric>0.77</td><td data-numeric>0.95</td></tr>
      <tr><th scope="row" data-short="{{t:أكتوبر|Oct}}">{{t:أكتوبر|October}}</th><td data-numeric>0.98</td><td data-numeric>1.00</td></tr>
      <tr><th scope="row" data-short="{{t:نوفمبر|Nov}}">{{t:نوفمبر|November}}</th><td data-numeric>0.94</td><td data-numeric>1.05</td></tr>
      <tr><th scope="row" data-short="{{t:ديسمبر|Dec}}">{{t:ديسمبر|December}}</th><td data-numeric>1.24</td><td data-numeric>1.10</td></tr>
    </tbody></table></div>
  </details>
</figure>
<figure class="ak-chart" data-ak-chart="area" data-ak-component="ChartKit" data-ak-variant="area">
  <figcaption class="heading-sm" id="{{id:a}}">{{t:الإيراد الشهري (بالمليون، ¤)|Monthly revenue (¤ M)}}</figcaption>
  <p class="ak-chart__summary body-sm" id="{{id:ad}}">{{t:ارتفع الإيراد من 0.48 في يوليو إلى 1.24 في ديسمبر.|Revenue rose from 0.48 in July to 1.24 in December.}}</p>
  <svg class="ak-chart__plot" role="img" aria-labelledby="{{id:a}}" aria-describedby="{{id:ad}}">
    <line class="grid" x1="0" x2="100%" y1="0%" y2="0%"/><text x="{{t:100%|0}}" dx="{{t:8|-8}}" y="0%" dy="4" text-anchor="{{t:start|end}}">1.5</text>
    <line class="grid" x1="0" x2="100%" y1="33.33%" y2="33.33%"/><text x="{{t:100%|0}}" dx="{{t:8|-8}}" y="33.33%" dy="4" text-anchor="{{t:start|end}}">1.0</text>
    <line class="grid" x1="0" x2="100%" y1="66.67%" y2="66.67%"/><text x="{{t:100%|0}}" dx="{{t:8|-8}}" y="66.67%" dy="4" text-anchor="{{t:start|end}}">0.5</text>
    <line class="axis" x1="0" x2="100%" y1="100%" y2="100%"/><text x="{{t:100%|0}}" dx="{{t:8|-8}}" y="100%" dy="4" text-anchor="{{t:start|end}}">0</text>
    <svg class="ak-chart__scale" viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%">
      <polygon class="s1 area" points="{{t:91.67,100 91.67,68 75,54.67 58.33,48.67 41.67,34.67 25,37.33 8.33,17.33 8.33,100|8.33,100 8.33,68 25,54.67 41.67,48.67 58.33,34.67 75,37.33 91.67,17.33 91.67,100}}"/>
      <polyline class="s1 line" data-emphasis points="{{t:91.67,68 75,54.67 58.33,48.67 41.67,34.67 25,37.33 8.33,17.33|8.33,68 25,54.67 41.67,48.67 58.33,34.67 75,37.33 91.67,17.33}}"/>
    </svg>
    <text x="{{t:75%|25%}}" y="100%" dy="18" text-anchor="middle">{{t:أغسطس|Aug}}</text><text x="{{t:41.67%|58.33%}}" y="100%" dy="18" text-anchor="middle">{{t:أكتوبر|Oct}}</text><text x="{{t:8.33%|91.67%}}" y="100%" dy="18" text-anchor="middle">{{t:ديسمبر|Dec}}</text>
  </svg>
  <details class="ak-chart__data">
    <summary class="ak-btn" data-size="sm" data-variant="secondary">{{icon:list}}<span>{{t:عرض كجدول|Show as table}}</span></summary>
    <div class="ak-table-wrap"><table class="ak-table" aria-labelledby="{{id:a}}"><thead><tr><th scope="col">{{t:الشهر|Month}}</th><th scope="col" data-numeric>{{t:الإيراد|Revenue}}</th></tr></thead><tbody>
      <tr><th scope="row" data-short="{{t:يوليو|Jul}}">{{t:يوليو|July}}</th><td data-numeric>0.48</td></tr>
      <tr><th scope="row" data-short="{{t:أغسطس|Aug}}">{{t:أغسطس|August}}</th><td data-numeric>0.68</td></tr>
      <tr><th scope="row" data-short="{{t:سبتمبر|Sep}}">{{t:سبتمبر|September}}</th><td data-numeric>0.77</td></tr>
      <tr><th scope="row" data-short="{{t:أكتوبر|Oct}}">{{t:أكتوبر|October}}</th><td data-numeric>0.98</td></tr>
      <tr><th scope="row" data-short="{{t:نوفمبر|Nov}}">{{t:نوفمبر|November}}</th><td data-numeric>0.94</td></tr>
      <tr><th scope="row" data-short="{{t:ديسمبر|Dec}}">{{t:ديسمبر|December}}</th><td data-numeric>1.24</td></tr>
    </tbody></table></div>
  </details>
</figure>
<figure class="ak-chart" data-ak-chart="donut" data-ak-component="ChartKit" data-ak-variant="donut">
  <figcaption class="heading-sm" id="{{id:o}}">{{t:الطلبات المفتوحة حسب المشروع|Open requests by project}}</figcaption>
  <p class="ak-chart__summary body-sm" id="{{id:od}}">{{t:في مشروع أطلس وحده 12 من 20 طلبًا مفتوحًا.|Project Atlas alone holds 12 of the 20 open requests.}}</p>
  <svg class="ak-chart__plot ak-chart__ring" role="img" data-ticks="none" aria-labelledby="{{id:o}}" aria-describedby="{{id:od}}">
    <circle class="s1 arc" cx="50%" cy="50%" r="34%" pathLength="100" stroke-dasharray="59.2 40.8" stroke-dashoffset="25"/>
    <circle class="s2 arc" cx="50%" cy="50%" r="34%" pathLength="100" stroke-dasharray="24.2 75.8" stroke-dashoffset="-35"/>
    <circle class="s3 arc" cx="50%" cy="50%" r="34%" pathLength="100" stroke-dasharray="14.2 85.8" stroke-dashoffset="-60"/>
  </svg>
  <ul class="ak-legend caption" data-kind="fill"><li class="s1"><i></i><span>{{t:مشروع أطلس|Project Atlas}}: 12</span></li><li class="s2"><i></i><span>{{t:مشروع الأرز|Project Cedar}}: 5</span></li><li class="s3"><i></i><span>{{t:مشروع دلتا|Project Delta}}: 3</span></li></ul>
  <details class="ak-chart__data">
    <summary class="ak-btn" data-size="sm" data-variant="secondary">{{icon:list}}<span>{{t:عرض كجدول|Show as table}}</span></summary>
    <div class="ak-table-wrap"><table class="ak-table" aria-labelledby="{{id:o}}"><thead><tr><th scope="col">{{t:المشروع|Project}}</th><th scope="col" data-numeric>{{t:الطلبات المفتوحة|Open requests}}</th></tr></thead><tbody>
      <tr><th scope="row">{{t:مشروع أطلس|Project Atlas}}</th><td data-numeric>12</td></tr>
      <tr><th scope="row">{{t:مشروع الأرز|Project Cedar}}</th><td data-numeric>5</td></tr>
      <tr><th scope="row">{{t:مشروع دلتا|Project Delta}}</th><td data-numeric>3</td></tr>
    </tbody></table></div>
  </details>
</figure>
<figure class="ak-chart" data-ak-chart="sparkline" data-ak-component="ChartKit" data-ak-variant="sparkline">
  <figcaption class="heading-sm" id="{{id:s}}">{{t:الطلبات، آخر 6 أشهر|Requests, last 6 months}}</figcaption>
  <p class="ak-chart__summary body-sm" id="{{id:sd}}">{{t:صعدت الطلبات من 60 إلى 140 مع تراجع في نوفمبر.|Requests rose from 60 to 140, with a dip in November.}}</p>
  <svg class="ak-spark" viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-labelledby="{{id:s}}" aria-describedby="{{id:sd}}"><polyline points="{{t:100,16.86 80,13.14 60,5.71 40,9.43 20,18.71 0,2|0,16.86 20,13.14 40,5.71 60,9.43 80,18.71 100,2}}"/></svg>
  <details class="ak-chart__data">
    <summary class="ak-btn" data-size="sm" data-variant="secondary">{{icon:list}}<span>{{t:عرض كجدول|Show as table}}</span></summary>
    <div class="ak-table-wrap"><table class="ak-table" aria-labelledby="{{id:s}}"><thead><tr><th scope="col">{{t:الشهر|Month}}</th><th scope="col" data-numeric>{{t:الطلبات|Requests}}</th></tr></thead><tbody>
      <tr><th scope="row" data-short="{{t:يوليو|Jul}}">{{t:يوليو|July}}</th><td data-numeric>60</td></tr>
      <tr><th scope="row" data-short="{{t:أغسطس|Aug}}">{{t:أغسطس|August}}</th><td data-numeric>80</td></tr>
      <tr><th scope="row" data-short="{{t:سبتمبر|Sep}}">{{t:سبتمبر|September}}</th><td data-numeric>120</td></tr>
      <tr><th scope="row" data-short="{{t:أكتوبر|Oct}}">{{t:أكتوبر|October}}</th><td data-numeric>100</td></tr>
      <tr><th scope="row" data-short="{{t:نوفمبر|Nov}}">{{t:نوفمبر|November}}</th><td data-numeric>50</td></tr>
      <tr><th scope="row" data-short="{{t:ديسمبر|Dec}}">{{t:ديسمبر|December}}</th><td data-numeric>140</td></tr>
    </tbody></table></div>
  </details>
</figure>
</div>
<div class="pv-compare">
<figure class="ak-chart" data-ak-component="ChartKit" data-ak-variant="loading" aria-busy="true">
  <figcaption class="heading-sm">{{t:الطلبات حسب الشهر|Requests by month}}</figcaption>
  <p class="ak-chart__summary body-sm">{{t:جارٍ تحميل الأرقام…|Loading the figures…}}</p>
  <div class="ak-chart__skeleton" aria-hidden="true"><span class="ak-skeleton"></span><span class="ak-skeleton"></span><span class="ak-skeleton"></span><span class="ak-skeleton"></span><span class="ak-skeleton"></span><span class="ak-skeleton"></span></div>
</figure>
<figure class="ak-chart" data-ak-component="ChartKit" data-ak-variant="empty">
  <figcaption class="heading-sm">{{t:الطلبات حسب الشهر|Requests by month}}</figcaption>
  <p class="ak-chart__summary body-sm">{{t:لا توجد طلبات في هذه الفترة بعد.|No requests in this period yet.}}</p>
  <div class="ak-chart__empty body-sm"><button class="ak-btn" data-size="sm" data-variant="secondary">{{t:عرض آخر 12 شهرًا|Show the last 12 months}}</button></div>
</figure>
<figure class="ak-chart" data-ak-component="ChartKit" data-ak-variant="error">
  <figcaption class="heading-sm">{{t:الطلبات حسب الشهر|Requests by month}}</figcaption>
  <p class="ak-chart__summary body-sm">{{t:تعذّر تحميل الأرقام، وبقيت عوامل التصفية كما هي.|The figures could not be loaded. Your filters are kept.}}</p>
  <div class="ak-chart__empty body-sm"><button class="ak-btn" data-size="sm" data-variant="secondary">{{icon:refresh}}<span>{{t:إعادة المحاولة|Try again}}</span></button></div>
</figure>
</div>
<!--/PANEL-->
