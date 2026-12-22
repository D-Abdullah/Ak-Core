<!-- @dsCard group="APP" height=778 subtitle="Grabber, title, short task, primary action within thumb reach; swipe down, scrim tap or Close dismiss; Close is always visible (drag never the only way)" -->
<!--PANEL-->
<p class="pv-title overline">{{t:لوحة سفلية|Bottom sheet}}</p>
<div class="pv-phone" data-ak-platform="app" data-ak-component="BottomSheet" data-ak-variant="task"><div class="ak-scaffold"><div><div class="ak-scaffold__status caption" aria-hidden="true"><span>10:42</span></div></div><main class="ak-scaffold__body"></main></div>
  <div class="pv-phone__overlay"><div class="pv-scrim"></div>
  <section class="ak-sheet body-md" role="dialog" aria-modal="true" aria-labelledby="{{id:t}}">
    <span class="ak-sheet__grabber" aria-hidden="true"></span>
    <div class="ak-sheet__head"><h2 class="heading-sm" id="{{id:t}}">{{t:تغيير عدد العناصر|Change item count}}</h2><button class="ak-iconbtn" data-variant="ghost" aria-label="{{t:إغلاق|Close}}">{{icon:close}}</button></div>
    <div class="pv-row"><div class="ak-control ak-numstep"><button type="button" tabindex="-1" aria-label="{{t:تقليل|Decrease}}">{{icon:minus}}</button><input inputmode="numeric" role="spinbutton" aria-label="{{t:عدد العناصر|Items}}" aria-valuemin="1" aria-valuemax="50" aria-valuenow="12" aria-describedby="{{id:h}}" value="12"><button type="button" tabindex="-1" aria-label="{{t:زيادة|Increase}}">{{icon:plus}}</button></div><span class="caption ak-field__hint" id="{{id:h}}">{{t:حتى 50 عنصرًا في الطلب الواحد|Up to 50 items in one request}}</span></div>
    <div class="ak-sheet__actions"><button class="ak-btn" data-variant="primary">{{t:حفظ العدد الجديد|Save new count}}</button></div>
  </section></div>
</div>
<!--/PANEL-->
