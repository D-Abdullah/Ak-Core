<!-- @dsCard group="Navigation" height=741 subtitle="Web header with its skip link: disclosure panels and the phone menu work without script; current page, language switch; below 1024px a menu button" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:شريط التنقل العلوي|Top navigation}}</p>
<a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
<header class="ak-topnav body-md" data-ak-component="TopNav" data-ak-variant="desktop">
  <a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a>
  <nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list">
    <li><a class="ak-topnav__link" href="#" aria-current="page">{{t:الرئيسية|Home}}</a></li>
    <li><button type="button" class="ak-topnav__link" popovertarget="{{id:p}}">{{t:المشاريع|Projects}}{{icon:chevron-down}}</button>
      <div class="ak-navpanel body-sm" popover id="{{id:p}}">
        <a href="#"><span class="label">{{t:المشاريع النشطة|Active projects}}</span><span class="caption">{{t:الطلبات المفتوحة ومالكوها|Open requests and their owners}}</span></a>
        <a href="#"><span class="label">{{t:التقارير|Reports}}</span><span class="caption">{{t:أسبوعية ومخصصة|Weekly and custom}}</span></a>
        <a href="#"><span class="label">{{t:الأرشيف|Archive}}</span><span class="caption">{{t:الطلبات المغلقة حسب السنة|Closed requests by year}}</span></a>
        <a href="#"><span class="label">{{t:كل المشاريع|All projects}}</span><span class="caption">{{t:قارن الحالة ومواعيد الاستحقاق|Compare status and due dates}}</span></a>
      </div></li>
    <li><a class="ak-topnav__link" href="#" data-ak-state="hover">{{t:المساعدة|Help}}</a></li>
    <li><a class="ak-topnav__link" href="#">{{t:تواصل معنا|Contact us}}</a></li>
  </ul></nav>
  <div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="primary" href="#">{{t:ابدأ طلبًا|Start a request}}</a><button type="button" class="ak-iconbtn ak-topnav__menu" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" popovertarget="{{id:m}}" commandfor="{{id:m}}" command="show-modal">{{icon:menu}}</button></div>
</header>
<dialog class="ak-drawer body-md" popover id="{{id:m}}" closedby="any" aria-label="{{t:القائمة|Menu}}">
  <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" popovertarget="{{id:m}}" popovertargetaction="hide" commandfor="{{id:m}}" command="close" autofocus>{{icon:close}}</button></div>
  <nav class="ak-drawer__body" aria-label="{{t:قائمة الموقع|Site menu}}"><ul class="ak-navlist">
    <li><a class="ak-navitem" href="#" aria-current="page">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
    <li><details><summary class="ak-navitem">{{icon:list}}<span>{{t:المشاريع|Projects}}</span>{{icon:chevron-down}}</summary>
      <ul class="ak-navlist"><li><a class="ak-navitem" href="#"><span>{{t:المشاريع النشطة|Active projects}}</span></a></li><li><a class="ak-navitem" href="#"><span>{{t:التقارير|Reports}}</span></a></li><li><a class="ak-navitem" href="#"><span>{{t:الأرشيف|Archive}}</span></a></li></ul></details></li>
    <li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    <li><a class="ak-navitem" href="#">{{icon:phone}}<span>{{t:تواصل معنا|Contact us}}</span></a></li>
  </ul></nav>
  <div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#">{{t:ابدأ طلبًا|Start a request}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
</dialog>
<div class="body-md" id="{{id:main}}" tabindex="-1"><h2 class="heading-md">{{t:طلباتك المفتوحة|Your open requests}}</h2><p>{{t:ثلاثة طلبات تنتظر ردًّا، وأقربها موعده الأحد.|Three requests wait for a reply; the nearest is due on Sunday.}}</p></div>
<p class="pv-label">{{t:لوحة الروابط مفتوحة|The panel, open}}</p>
<div class="ak-navpanel body-sm">
  <a href="#"><span class="label">{{t:المشاريع النشطة|Active projects}}</span><span class="caption">{{t:الطلبات المفتوحة ومالكوها|Open requests and their owners}}</span></a>
  <a href="#" data-ak-state="hover"><span class="label">{{t:التقارير|Reports}}</span><span class="caption">{{t:أسبوعية ومخصصة|Weekly and custom}}</span></a>
  <a href="#"><span class="label">{{t:الأرشيف|Archive}}</span><span class="caption">{{t:الطلبات المغلقة حسب السنة|Closed requests by year}}</span></a>
  <a href="#"><span class="label">{{t:كل المشاريع|All projects}}</span><span class="caption">{{t:قارن الحالة ومواعيد الاستحقاق|Compare status and due dates}}</span></a>
</div>
<!--/PANEL-->
