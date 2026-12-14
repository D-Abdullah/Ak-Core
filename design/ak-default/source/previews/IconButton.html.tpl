<!-- @dsCard group="Actions" height=432 subtitle="Icon-only actions with accessible names, toggle state, tooltips, RTL mirroring" -->
<!--PANEL-->
<p class="pv-title overline">{{t:زر أيقونة|Icon button}}</p>
<div class="pv-row">
  <button class="ak-iconbtn" aria-label="{{t:بحث|Search}}" data-ak-component="IconButton" data-ak-variant="ghost">{{icon:search}}</button>
  <button class="ak-iconbtn" aria-label="{{t:إجراءات أخرى|More actions}}" data-ak-component="IconButton" data-ak-variant="ghost">{{icon:more-horizontal}}</button>
  <button class="ak-iconbtn" aria-label="{{t:إغلاق|Close}}" data-ak-component="IconButton" data-ak-variant="ghost">{{icon:close}}</button>
  <button class="ak-iconbtn" data-variant="secondary" aria-label="{{t:تعديل الطلب|Edit request}}" data-ak-component="IconButton" data-ak-variant="secondary">{{icon:edit}}</button>
  <button class="ak-iconbtn" data-variant="secondary" aria-label="{{t:رجوع|Back}}" data-ak-component="IconButton" data-ak-variant="secondary">{{icon:arrow-left}}</button>
</div>
<div class="pv-grid">
  <div class="pv-cell"><span class="pv-label">hover</span><button class="ak-iconbtn" data-ak-state="hover" aria-label="{{t:بحث|Search}}" data-ak-component="IconButton" data-ak-variant="ghost">{{icon:search}}</button></div>
  <div class="pv-cell"><span class="pv-label">focus-visible</span><button class="ak-iconbtn" data-ak-state="focus" aria-label="{{t:بحث|Search}}" data-ak-component="IconButton" data-ak-variant="ghost">{{icon:search}}</button></div>
  <div class="pv-cell"><span class="pv-label">aria-pressed</span><button class="ak-iconbtn" aria-pressed="true" aria-label="{{t:عرض شبكي|Grid view}}" data-ak-component="IconButton" data-ak-variant="toggle">{{icon:grid}}</button></div>
  <div class="pv-cell"><span class="pv-label">disabled</span><button class="ak-iconbtn" aria-disabled="true" aria-label="{{t:مشاركة (غير متاح)|Share (unavailable)}}" data-ak-component="IconButton" data-ak-variant="ghost">{{icon:share}}</button></div>
</div>
<div class="pv-grid">
  <div class="pv-cell"><span class="pv-label">data-size="sm"</span><button class="ak-iconbtn" data-size="sm" data-variant="secondary" aria-label="{{t:نسخ رقم الطلب|Copy request number}}" data-ak-component="IconButton" data-ak-variant="secondary">{{icon:copy}}</button></div>
  <div class="pv-cell"><span class="pv-label">md (density)</span><button class="ak-iconbtn" data-variant="secondary" aria-label="{{t:نسخ رقم الطلب|Copy request number}}" data-ak-component="IconButton" data-ak-variant="secondary">{{icon:copy}}</button></div>
  <div class="pv-cell"><span class="pv-label">data-size="lg"</span><button class="ak-iconbtn" data-size="lg" data-variant="secondary" aria-label="{{t:نسخ رقم الطلب|Copy request number}}" data-ak-component="IconButton" data-ak-variant="secondary">{{icon:copy}}</button></div>
</div>
<div class="pv-row">
  <button class="ak-iconbtn" data-variant="secondary" aria-label="{{t:إضافة إلى التقويم|Add to calendar}}" aria-describedby="{{id:tip}}" data-ak-component="IconButton" data-ak-variant="secondary">{{icon:calendar-add}}</button>
  <p class="ak-tooltip caption" id="{{id:tip}}" role="tooltip" data-ak-component="Tooltip">{{t:إضافة إلى التقويم|Add to calendar}} <kbd>⌘ K</kbd></p>
</div>
<!--/PANEL-->
