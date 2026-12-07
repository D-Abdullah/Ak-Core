<!-- @dsCard group="Data" height=1598 subtitle="Library-neutral reference: bar and line with direct labels, hairline grid, accessible name + data table; plot area stays LTR, text follows the page" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:الرسوم البيانية|Chart kit}}</p>
<figure class="ak-chart" data-ak-component="ChartKit" data-ak-variant="bar">
  <div class="ak-chart__head"><figcaption class="heading-sm" id="{{id:b}}">{{t:الحجوزات حسب الشهر، 2026|Bookings by month, 2026}}</figcaption><button class="ak-btn" data-size="sm" data-variant="ghost">{{icon:list}}<span>{{t:عرض كجدول|Show as table}}</span></button></div>
  <svg viewBox="0 0 600 240" role="img" aria-labelledby="{{id:b}}" aria-describedby="{{id:bd}}">
    <line class="grid" x1="40" x2="590" y1="20" y2="20"/><line class="grid" x1="40" x2="590" y1="80" y2="80"/><line class="grid" x1="40" x2="590" y1="140" y2="140"/><line class="axis" x1="40" x2="590" y1="200" y2="200"/>
    <text x="32" y="24" text-anchor="end">150</text><text x="32" y="84" text-anchor="end">100</text><text x="32" y="144" text-anchor="end">50</text><text x="32" y="204" text-anchor="end">0</text>
    <rect class="s1" x="60" y="128" width="56" height="72" rx="3"/><rect class="s1" x="150" y="104" width="56" height="96" rx="3"/><rect class="s1" x="240" y="56" width="56" height="144" rx="3"/><rect class="s1" x="330" y="80" width="56" height="120" rx="3"/><rect class="s1" x="420" y="140" width="56" height="60" rx="3"/><rect class="s1" x="510" y="32" width="56" height="168" rx="3"/>
    <text x="88" y="120" text-anchor="middle">60</text><text x="178" y="96" text-anchor="middle">80</text><text x="268" y="48" text-anchor="middle">120</text><text x="358" y="72" text-anchor="middle">100</text><text x="448" y="132" text-anchor="middle">50</text><text x="538" y="24" text-anchor="middle" class="s1">140</text>
    <text x="88" y="222" text-anchor="middle">{{t:يوليو|Jul}}</text><text x="178" y="222" text-anchor="middle">{{t:أغسطس|Aug}}</text><text x="268" y="222" text-anchor="middle">{{t:سبتمبر|Sep}}</text><text x="358" y="222" text-anchor="middle">{{t:أكتوبر|Oct}}</text><text x="448" y="222" text-anchor="middle">{{t:نوفمبر|Nov}}</text><text x="538" y="222" text-anchor="middle">{{t:ديسمبر|Dec}}</text>
  </svg>
  <p class="caption ak-field__hint" id="{{id:bd}}">{{t:أعلى شهر: ديسمبر (140 حجزًا). أقل شهر: نوفمبر (50).|Highest: December (140 bookings). Lowest: November (50).}}</p>
</figure>
<figure class="ak-chart" data-ak-component="ChartKit" data-ak-variant="line">
  <div class="ak-chart__head"><figcaption class="heading-sm" id="{{id:l}}">{{t:الإيراد مقابل الهدف (مليون ج.م.)|Revenue vs target (EGP M)}}</figcaption><ul class="ak-legend caption"><li class="s1"><i></i><span>{{t:الإيراد|Revenue}}</span></li><li class="s2"><i></i><span>{{t:الهدف|Target}}</span></li></ul></div>
  <svg viewBox="0 0 600 240" role="img" aria-labelledby="{{id:l}}">
    <line class="grid" x1="40" x2="560" y1="40" y2="40"/><line class="grid" x1="40" x2="560" y1="120" y2="120"/><line class="axis" x1="40" x2="560" y1="200" y2="200"/>
    <text x="32" y="44" text-anchor="end">1.5</text><text x="32" y="124" text-anchor="end">0.75</text><text x="32" y="204" text-anchor="end">0</text>
    <polyline class="s2 line dash" points="60,110 160,104 260,98 360,92 460,86 540,80"/>
    <polyline class="s1 line" points="60,150 160,128 260,118 360,96 460,100 540,62"/>
    <text x="548" y="66" class="s1">1.24</text><text x="548" y="84" class="s2">{{t:الهدف|Target}}</text>
    <text x="60" y="222" text-anchor="middle">{{t:يوليو|Jul}}</text><text x="260" y="222" text-anchor="middle">{{t:سبتمبر|Sep}}</text><text x="460" y="222" text-anchor="middle">{{t:نوفمبر|Nov}}</text>
  </svg>
</figure>
<!--/PANEL-->
