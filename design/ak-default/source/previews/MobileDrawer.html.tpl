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
<script>
/* Phone menu in a browser without invoker commands: the menu button would open the drawer as a popover, and the page behind it
   would stay reachable. This opens it with showModal() instead, so the page is inert as in newer browsers. It does nothing where
   the browser has invoker commands. Copy it once into each page that has the menu button; it does not draw or fill the menu. */
(function () {
  if ('commandForElement' in HTMLButtonElement.prototype || window.akDrawerFallback) return;
  window.akDrawerFallback = true;
  var opener = null;
  function close(drawer) { if (drawer.open) drawer.close(); }
  document.addEventListener('click', function (e) {
    var target = e.target, button = target.closest('button[popovertarget]');
    if (button) {
      var drawer = document.getElementById(button.getAttribute('popovertarget'));
      if (!drawer || !drawer.matches('dialog.ak-drawer')) return;
      /* opened as a popover before this script ran: the browser closes it by itself */
      if (drawer.matches(':popover-open')) return;
      e.preventDefault();
      if (button.getAttribute('popovertargetaction') === 'hide') { close(drawer); return; }
      if (drawer.open) return;
      opener = button;
      drawer.showModal();
      /* not every browser gives a clicked button the focus, so closing sends it back by hand */
      drawer.addEventListener('close', function () { button.focus(); opener = null; }, { once: true });
    } else if (target.matches('dialog.ak-drawer:modal')) {
      /* a tap beside the panel lands on the dialog itself */
      var box = target.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) close(target);
    }
  });
  /* a wide window has no menu button, and a modal drawer left open there would keep the whole page inert */
  window.addEventListener('resize', function () {
    if (opener && !opener.getClientRects().length) close(document.getElementById(opener.getAttribute('popovertarget')));
  });
})();
</script>
