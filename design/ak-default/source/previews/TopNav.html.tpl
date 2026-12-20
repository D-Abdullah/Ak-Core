<!-- @dsCard group="Navigation" height=741 subtitle="Web header: disclosure panels (no ARIA menu), current page, language switch; below 1024px collapses to a menu button" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:شريط التنقل العلوي|Top navigation}}</p>
<header class="ak-topnav body-md" data-ak-component="TopNav" data-ak-variant="desktop">
  <a class="ak-topnav__brand" href="#" title="{{t:اسم العلامة|Brand name}}">{{t:اسم العلامة|Brand name}}</a>
  <nav aria-label="{{t:التنقل الرئيسي|Main}}"><ul class="ak-topnav__list">
    <li><a class="ak-topnav__link" href="#" aria-current="page">{{t:الرئيسية|Home}}</a></li>
    <li><button class="ak-topnav__link" aria-expanded="true" aria-controls="{{id:p}}">{{t:المشاريع|Projects}}{{icon:chevron-down}}</button></li>
    <li><a class="ak-topnav__link" href="#" data-ak-state="hover">{{t:المساعدة|Help}}</a></li>
    <li><a class="ak-topnav__link" href="#">{{t:تواصل معنا|Contact us}}</a></li>
  </ul></nav>
  <div class="ak-topnav__actions"><a class="ak-btn" data-variant="ghost" href="#" lang="{{t:en|ar}}" hreflang="{{t:en|ar}}">{{icon:globe}}<span>{{t:English|العربية}}</span></a><a class="ak-btn ak-topnav__keep" data-variant="primary" href="#">{{t:ابدأ طلبًا|Start a request}}</a><button class="ak-iconbtn ak-topnav__menu" data-variant="ghost" aria-label="{{t:القائمة|Menu}}" aria-expanded="false">{{icon:menu}}</button></div>
</header>
<div class="ak-navpanel body-sm" id="{{id:p}}">
  <a href="#"><span class="label">{{t:المشاريع النشطة|Active projects}}</span><span class="caption">{{t:الطلبات المفتوحة ومالكوها|Open requests and their owners}}</span></a>
  <a href="#" data-ak-state="hover"><span class="label">{{t:التقارير|Reports}}</span><span class="caption">{{t:أسبوعية ومخصصة|Weekly and custom}}</span></a>
  <a href="#"><span class="label">{{t:الأرشيف|Archive}}</span><span class="caption">{{t:الطلبات المغلقة حسب السنة|Closed requests by year}}</span></a>
  <a href="#"><span class="label">{{t:كل المشاريع|All projects}}</span><span class="caption">{{t:قارن الحالة ومواعيد الاستحقاق|Compare status and due dates}}</span></a>
</div>
<!--/PANEL-->
