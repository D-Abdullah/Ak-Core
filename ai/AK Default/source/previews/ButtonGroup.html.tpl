<!-- @dsCard group="Actions" height=304 subtitle="Joined buttons for related actions; toggle group with aria-pressed; toolbar keyboard (arrows)" -->
<!--PANEL-->
<p class="pv-title overline">{{t:مجموعة أزرار|Button group}}</p>
<div class="pv-cell"><span class="pv-label">actions</span>
<div class="ak-btngroup" role="group" aria-label="{{t:تصدير الحجوزات|Export bookings}}" data-ak-component="ButtonGroup" data-ak-variant="actions">
  <button class="ak-btn" data-variant="secondary">{{icon:download}}<span>CSV</span></button><button class="ak-btn" data-variant="secondary">{{icon:download}}<span>PDF</span></button><button class="ak-btn" data-variant="secondary">{{icon:share}}<span>{{t:مشاركة|Share}}</span></button>
</div></div>
<div class="pv-cell"><span class="pv-label">toggle (toolbar)</span>
<div class="ak-btngroup" role="toolbar" aria-label="{{t:طريقة العرض|View}}" data-ak-component="ButtonGroup" data-ak-variant="toggle">
  <button class="ak-btn" data-variant="secondary" aria-pressed="true">{{icon:list}}<span>{{t:قائمة|List}}</span></button><button class="ak-btn" data-variant="secondary" aria-pressed="false" tabindex="-1">{{icon:grid}}<span>{{t:شبكة|Grid}}</span></button><button class="ak-btn" data-variant="secondary" aria-pressed="false" tabindex="-1" data-ak-state="hover">{{icon:calendar}}<span>{{t:تقويم|Calendar}}</span></button>
</div></div>
<!--/PANEL-->
