<!-- @dsCard group="Navigation" height=741 subtitle="Web header: disclosure panels (no ARIA menu), current page, language switch; below 1024px collapses to a menu button" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:شريط التنقل العلوي|Top navigation}}</p>
<header class="ak-topnav body-md" data-ak-component="TopNav" data-ak-variant="desktop">
  <a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a>
  <nav aria-label="{{t:الرئيسية|Main}}"><ul class="ak-topnav__list">
    <li><a class="ak-topnav__link" href="#" aria-current="page">{{t:الرئيسية|Home}}</a></li>
    <li><button class="ak-topnav__link" aria-expanded="true" aria-controls="{{id:p}}">{{t:القاعات|Venues}}{{icon:chevron-down}}</button></li>
    <li><a class="ak-topnav__link" href="#" data-ak-state="hover">{{t:الباقات|Packages}}</a></li>
    <li><a class="ak-topnav__link" href="#">{{t:تواصل معنا|Contact}}</a></li>
  </ul></nav>
  <div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="primary" href="#">{{t:احجز موعدًا|Book a visit}}</a><button class="ak-iconbtn ak-topnav__menu" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" aria-expanded="false">{{icon:menu}}</button></div>
</header>
<div class="ak-navpanel body-sm" id="{{id:p}}">
  <a href="#"><span class="label">{{t:قاعات الأفراح|Wedding venues}}</span><span class="caption">{{t:من 100 إلى 400 ضيف|100 to 400 guests}}</span></a>
  <a href="#" data-ak-state="hover"><span class="label">{{t:قاعات المؤتمرات|Conference rooms}}</span><span class="caption">{{t:تجهيزات صوت وعرض|Sound and projection included}}</span></a>
  <a href="#"><span class="label">{{t:حدائق خارجية|Outdoor gardens}}</span><span class="caption">{{t:متاحة من أكتوبر إلى مايو|Open October to May}}</span></a>
  <a href="#"><span class="label">{{t:كل القاعات|All venues}}</span><span class="caption">{{t:قارن السعة والأسعار|Compare capacity and prices}}</span></a>
</div>
<!--/PANEL-->
