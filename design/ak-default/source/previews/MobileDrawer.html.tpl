<!-- @dsCard group="Navigation" height=790 subtitle="Modal navigation for phones: slides from the inline start, focus trapped, Escape and scrim close, current page marked" -->
<!--PANEL-->
<p class="pv-title overline">{{t:قائمة الجوال|Mobile drawer}}</p>
<div class="pv-stage pv-stage--start"><div class="pv-scrim"></div>
<dialog open class="ak-drawer body-md" aria-label="{{t:القائمة|Menu}}" data-ak-component="MobileDrawer" data-ak-variant="open">
  <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" data-ak-state="focus">{{icon:close}}</button></div>
  <nav class="ak-drawer__body" aria-label="{{t:الرئيسية|Main}}"><ul class="ak-navlist">
    <li><a class="ak-navitem" href="#" aria-current="page">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
    <li><button class="ak-navitem" aria-expanded="true">{{icon:map-pin}}<span>{{t:القاعات|Venues}}</span>{{icon:chevron-down}}</button>
      <ul class="ak-navlist"><li><a class="ak-navitem" href="#"><span>{{t:قاعات الأفراح|Wedding venues}}</span></a></li><li><a class="ak-navitem" href="#"><span>{{t:قاعات المؤتمرات|Conference rooms}}</span></a></li></ul></li>
    <li><a class="ak-navitem" href="#">{{icon:star}}<span>{{t:الباقات|Packages}}</span></a></li>
    <li><a class="ak-navitem" href="#">{{icon:phone}}<span>{{t:تواصل معنا|Contact}}</span></a></li>
  </ul></nav>
  <div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#">{{t:احجز موعدًا|Book a visit}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
</dialog></div>
<!--/PANEL-->
