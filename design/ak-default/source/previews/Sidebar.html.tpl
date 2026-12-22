<!-- @dsCard group="Navigation" height=612 subtitle="Admin sidebar: grouped items, counts, expandable section, current page bar; collapsed icon rail keeps names for screen readers, shows them in a tooltip on hover and focus, and keeps counts as corner badges" -->
<!--PANEL-->
<p class="pv-title overline">{{t:الشريط الجانبي|Sidebar}}</p>
<div class="pv-row pv-row--top" data-ak-density="compact">
<aside class="ak-sidebar body-sm" data-ak-component="Sidebar" data-ak-variant="expanded">
  <div class="ak-sidebar__head"><span class="ak-topnav__brand ak-sidebar__brand" title="{{t:لوحة الإدارة|Admin}}">{{t:لوحة الإدارة|Admin}}</span><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:الشريط الجانبي|Sidebar}}" aria-expanded="true">{{icon:sidebar}}</button></div>
  <nav class="ak-sidebar__body" aria-label="{{t:الإدارة|Admin}}">
    <ul class="ak-navlist">
      <li><a class="ak-navitem" href="#">{{icon:grid}}<span>{{t:نظرة عامة|Overview}}</span></a></li>
      <li><a class="ak-navitem" href="#" aria-current="page">{{icon:ticket}}<span>{{t:الطلبات|Requests}}</span><span class="ak-badge caption">12</span></a></li>
      <li><a class="ak-navitem" href="#" data-ak-state="hover">{{icon:calendar}}<span>{{t:التقويم|Calendar}}</span></a></li>
      <li><a class="ak-navitem" href="#">{{icon:users}}<span>{{t:مقدّمو الطلبات|Requesters}}</span></a></li>
    </ul>
    <p class="ak-navgroup overline">{{t:المالية|Finance}}</p>
    <ul class="ak-navlist">
      <li><button class="ak-navitem" aria-expanded="true">{{icon:receipt}}<span>{{t:الفواتير|Invoices}}</span>{{icon:chevron-down}}</button>
        <ul class="ak-navlist"><li><a class="ak-navitem" href="#"><span>{{t:مستحقة|Due}}</span><span class="ak-badge caption">4</span></a></li><li><a class="ak-navitem" href="#"><span>{{t:مدفوعة|Paid}}</span></a></li></ul></li>
      <li><a class="ak-navitem" href="#">{{icon:chart}}<span>{{t:التقارير|Reports}}</span></a></li>
    </ul>
  </nav>
  <div class="ak-sidebar__foot"><a class="ak-navitem" href="#">{{icon:settings}}<span>{{t:الإعدادات|Settings}}</span></a></div>
</aside>
<div class="pv-railtip">
<aside class="ak-sidebar body-sm" data-collapsed data-ak-component="Sidebar" data-ak-variant="rail">
  <div class="ak-sidebar__head"><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:الشريط الجانبي|Sidebar}}" aria-expanded="false">{{icon:sidebar}}</button></div>
  <nav class="ak-sidebar__body" aria-label="{{t:الإدارة|Admin}}"><ul class="ak-navlist">
    <li><a class="ak-navitem" href="#">{{icon:grid}}<span>{{t:نظرة عامة|Overview}}</span></a></li>
    <li><a class="ak-navitem" href="#" aria-current="page">{{icon:ticket}}<span>{{t:الطلبات|Requests}}</span><span class="ak-badge caption">12</span></a></li>
    <li><a class="ak-navitem" href="#" data-ak-state="hover">{{icon:calendar}}<span>{{t:التقويم|Calendar}}</span></a></li>
    <li><a class="ak-navitem" href="#">{{icon:receipt}}<span>{{t:الفواتير|Invoices}}</span><span class="ak-badge caption">4<span class="ak-sr-only">{{t: مستحقة| due}}</span></span></a></li>
  </ul></nav>
</aside>
<p class="ak-tooltip caption" data-placement="inline-end" aria-hidden="true">{{t:التقويم|Calendar}}</p>
</div>
</div>
<!--/PANEL-->
