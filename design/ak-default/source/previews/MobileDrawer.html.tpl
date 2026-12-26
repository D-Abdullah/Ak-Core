<!-- @dsCard group="Navigation" height=790 subtitle="Modal navigation for phones: slides from the inline start, focus trapped, Escape and scrim close, current page marked" -->
<!--PANEL-->
<p class="pv-title overline">{{t:قائمة الجوال|Mobile drawer}}</p>
<div class="pv-stage pv-stage--start"><div class="pv-scrim"></div>
<dialog open class="ak-drawer body-md" aria-label="{{t:القائمة|Menu}}" data-ak-component="MobileDrawer" data-ak-variant="open">
  <div class="ak-drawer__header"><span class="ak-topnav__brand" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</span><button class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق القائمة|Close menu}}" data-ak-state="focus">{{icon:close}}</button></div>
  <nav class="ak-drawer__body" aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-navlist">
    <li><a class="ak-navitem" href="#" aria-current="page">{{icon:home}}<span>{{t:الرئيسية|Home}}</span></a></li>
    <li><details open><summary class="ak-navitem">{{icon:list}}<span>{{t:المشاريع|Projects}}</span>{{icon:chevron-down}}</summary>
      <ul class="ak-navlist"><li><a class="ak-navitem" href="#"><span>{{t:المشاريع النشطة|Active projects}}</span></a></li><li><a class="ak-navitem" href="#"><span>{{t:التقارير|Reports}}</span></a></li></ul></details></li>
    <li><a class="ak-navitem" href="#">{{icon:help}}<span>{{t:المساعدة|Help}}</span></a></li>
    <li><a class="ak-navitem" href="#">{{icon:phone}}<span>{{t:تواصل معنا|Contact us}}</span></a></li>
  </ul></nav>
  <div class="ak-drawer__footer"><a class="ak-btn" data-variant="primary" data-full href="#">{{t:ابدأ طلبًا|Start a request}}</a><a class="ak-btn" data-variant="ghost" data-full href="#" lang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a></div>
</dialog></div>
<!--/PANEL-->
