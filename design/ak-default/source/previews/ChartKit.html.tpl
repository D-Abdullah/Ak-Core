<!-- @dsCard group="Data" height=966 subtitle="Library-neutral reference: bar and line that follow their container, direct labels, hairline grid; title, one-sentence summary and table view for each chart; the plot stays LTR, text follows the page" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:الرسوم البيانية|Chart kit}}</p>
<div class="pv-compare">
<figure class="ak-chart" data-ak-component="ChartKit" data-ak-variant="bar">
  <figcaption class="heading-sm" id="{{id:b}}">{{t:الطلبات حسب الشهر، 2026|Requests by month, 2026}}</figcaption>
  <p class="ak-chart__summary body-sm" id="{{id:bd}}">{{t:ديسمبر هو الأعلى بعدد 140 طلبًا، ونوفمبر هو الأقل بعدد 50 طلبًا.|December was the busiest month (140 requests), November the quietest (50).}}</p>
  <svg class="ak-chart__plot" role="img" data-ticks="none" aria-labelledby="{{id:b}}" aria-describedby="{{id:bd}}">
    <line class="axis" x1="0" x2="100%" y1="100%" y2="100%"/>
    <svg x="0%" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="60%" width="100%" height="110%"/></svg><text x="8.33%" y="60%" dy="-6" text-anchor="middle">60</text>
    <svg x="16.67%" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="46.67%" width="100%" height="110%"/></svg><text x="25%" y="46.67%" dy="-6" text-anchor="middle">80</text>
    <svg x="33.33%" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="20%" width="100%" height="110%"/></svg><text x="41.67%" y="20%" dy="-6" text-anchor="middle">120</text>
    <svg x="50%" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="33.33%" width="100%" height="110%"/></svg><text x="58.33%" y="33.33%" dy="-6" text-anchor="middle">100</text>
    <svg x="66.67%" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="66.67%" width="100%" height="110%"/></svg><text x="75%" y="66.67%" dy="-6" text-anchor="middle">50</text>
    <svg x="83.33%" y="0" width="16.67%" height="100%"><rect class="s1 bar" y="6.67%" width="100%" height="110%"/></svg><text x="91.67%" y="6.67%" dy="-6" text-anchor="middle" class="s1">140</text>
    <text x="8.33%" y="100%" dy="18" text-anchor="middle">{{t:يوليو|Jul}}</text><text x="25%" y="100%" dy="18" text-anchor="middle">{{t:أغسطس|Aug}}</text><text x="41.67%" y="100%" dy="18" text-anchor="middle">{{t:سبتمبر|Sep}}</text><text x="58.33%" y="100%" dy="18" text-anchor="middle">{{t:أكتوبر|Oct}}</text><text x="75%" y="100%" dy="18" text-anchor="middle">{{t:نوفمبر|Nov}}</text><text x="91.67%" y="100%" dy="18" text-anchor="middle">{{t:ديسمبر|Dec}}</text>
  </svg>
  <details class="ak-chart__data">
    <summary class="ak-btn" data-size="sm" data-variant="secondary">{{icon:list}}<span>{{t:عرض كجدول|Show as table}}</span></summary>
    <div class="ak-table-wrap"><table class="ak-table" aria-labelledby="{{id:b}}"><thead><tr><th scope="col">{{t:الشهر|Month}}</th><th scope="col" data-numeric>{{t:الطلبات|Requests}}</th></tr></thead><tbody>
      <tr><th scope="row">{{t:يوليو|July}}</th><td data-numeric>60</td></tr>
      <tr><th scope="row">{{t:أغسطس|August}}</th><td data-numeric>80</td></tr>
      <tr><th scope="row">{{t:سبتمبر|September}}</th><td data-numeric>120</td></tr>
      <tr><th scope="row">{{t:أكتوبر|October}}</th><td data-numeric>100</td></tr>
      <tr><th scope="row">{{t:نوفمبر|November}}</th><td data-numeric>50</td></tr>
      <tr><th scope="row">{{t:ديسمبر|December}}</th><td data-numeric>140</td></tr>
    </tbody></table></div>
  </details>
</figure>
<figure class="ak-chart" data-ak-component="ChartKit" data-ak-variant="line">
  <div class="ak-chart__head"><figcaption class="heading-sm" id="{{id:l}}">{{t:الإيراد مقابل الهدف (بالمليون، ¤)|Revenue vs target (¤ M)}}</figcaption><ul class="ak-legend caption"><li class="s1"><i></i><span>{{t:الإيراد|Revenue}}</span></li><li class="s2 dash"><i></i><span>{{t:الهدف|Target}}</span></li></ul></div>
  <p class="ak-chart__summary body-sm" id="{{id:ld}}">{{t:تجاوز الإيراد الهدف لأول مرة في ديسمبر: 1.24 مقابل 1.10.|Revenue passed the target for the first time in December: 1.24 against 1.10.}}</p>
  <svg class="ak-chart__plot" role="img" aria-labelledby="{{id:l}}" aria-describedby="{{id:ld}}">
    <line class="grid" x1="0" x2="100%" y1="0%" y2="0%"/><text x="-8" y="0%" dy="4" text-anchor="end">1.5</text>
    <line class="grid" x1="0" x2="100%" y1="33.33%" y2="33.33%"/><text x="-8" y="33.33%" dy="4" text-anchor="end">1.0</text>
    <line class="grid" x1="0" x2="100%" y1="66.67%" y2="66.67%"/><text x="-8" y="66.67%" dy="4" text-anchor="end">0.5</text>
    <line class="axis" x1="0" x2="100%" y1="100%" y2="100%"/><text x="-8" y="100%" dy="4" text-anchor="end">0</text>
    <svg class="ak-chart__scale" viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%">
      <polygon class="s1 area" points="8.33,100 8.33,68 25,54.67 41.67,48.67 58.33,34.67 75,37.33 91.67,17.33 91.67,100"/>
      <polyline class="s2 line dash" points="8.33,43.33 25,40 41.67,36.67 58.33,33.33 75,30 91.67,26.67"/>
      <polyline class="s1 line" data-emphasis points="8.33,68 25,54.67 41.67,48.67 58.33,34.67 75,37.33 91.67,17.33"/>
    </svg>
    <line class="s1 point" x1="91.67%" x2="91.67%" y1="17.33%" y2="17.33%"/>
    <text x="100%" y="17.33%" dy="-10" text-anchor="end" class="s1">{{t:الإيراد 1.24|Revenue 1.24}}</text><text x="8.33%" y="43.33%" dy="-12" class="s2">{{t:الهدف|Target}}</text>
    <text x="25%" y="100%" dy="18" text-anchor="middle">{{t:أغسطس|Aug}}</text><text x="58.33%" y="100%" dy="18" text-anchor="middle">{{t:أكتوبر|Oct}}</text><text x="91.67%" y="100%" dy="18" text-anchor="middle">{{t:ديسمبر|Dec}}</text>
  </svg>
  <details class="ak-chart__data">
    <summary class="ak-btn" data-size="sm" data-variant="secondary">{{icon:list}}<span>{{t:عرض كجدول|Show as table}}</span></summary>
    <div class="ak-table-wrap"><table class="ak-table" aria-labelledby="{{id:l}}"><thead><tr><th scope="col">{{t:الشهر|Month}}</th><th scope="col" data-numeric>{{t:الإيراد|Revenue}}</th><th scope="col" data-numeric>{{t:الهدف|Target}}</th></tr></thead><tbody>
      <tr><th scope="row">{{t:يوليو|July}}</th><td data-numeric>0.48</td><td data-numeric>0.85</td></tr>
      <tr><th scope="row">{{t:أغسطس|August}}</th><td data-numeric>0.68</td><td data-numeric>0.90</td></tr>
      <tr><th scope="row">{{t:سبتمبر|September}}</th><td data-numeric>0.77</td><td data-numeric>0.95</td></tr>
      <tr><th scope="row">{{t:أكتوبر|October}}</th><td data-numeric>0.98</td><td data-numeric>1.00</td></tr>
      <tr><th scope="row">{{t:نوفمبر|November}}</th><td data-numeric>0.94</td><td data-numeric>1.05</td></tr>
      <tr><th scope="row">{{t:ديسمبر|December}}</th><td data-numeric>1.24</td><td data-numeric>1.10</td></tr>
    </tbody></table></div>
  </details>
</figure>
</div>
<!--/PANEL-->
