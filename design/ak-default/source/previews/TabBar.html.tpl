<!-- @dsCard group="APP" height=363 subtitle="3–5 top-level destinations, icon + label always, selected by color + weight + stroke, badge with count" -->
<!--PANEL-->
<p class="pv-title overline">{{t:شريط التبويب السفلي|Tab bar}}</p>
<nav class="ak-tabbar" aria-label="{{t:الأقسام|Sections}}" data-ak-platform="app" data-ak-component="TabBar" data-ak-variant="four">
  <button class="ak-tabbar__item" aria-current="page">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></button>
  <button class="ak-tabbar__item">{{icon:search}}<span>{{t:بحث|Search}}</span></button>
  <button class="ak-tabbar__item" aria-label="{{t:طلباتي، طلبان جديدان|Requests, 2 new}}">{{icon:ticket}}<span>{{t:طلباتي|Requests}}</span><span class="ak-badge caption" aria-hidden="true">2</span></button>
  <button class="ak-tabbar__item">{{icon:user}}<span>{{t:حسابي|Account}}</span></button>
</nav>
<p class="pv-label">{{t:على الويب: روابط|On the web: links}}</p>
<nav class="ak-tabbar" aria-label="{{t:أقسام الموقع|Site sections}}" data-ak-component="TabBar" data-ak-variant="links">
  <a class="ak-tabbar__item" href="#">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a>
  <a class="ak-tabbar__item" href="#" aria-current="page">{{icon:ticket}}<span>{{t:طلباتي|Requests}}</span></a>
  <a class="ak-tabbar__item" href="#">{{icon:user}}<span>{{t:حسابي|Account}}</span></a>
</nav>
<!--/PANEL-->
<!--MODES-->
<nav class="ak-tabbar" aria-label="{{t:الأقسام|Sections}}" data-ak-platform="app"><button class="ak-tabbar__item" aria-current="page">{{icon:home}}<span>Home</span></button><button class="ak-tabbar__item">{{icon:search}}<span>Search</span></button><button class="ak-tabbar__item">{{icon:ticket}}<span>Requests</span></button><button class="ak-tabbar__item">{{icon:user}}<span>Account</span></button></nav>
<!--/MODES-->
