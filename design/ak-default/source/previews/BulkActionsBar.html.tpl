<!-- @dsCard group="Data" height=420 subtitle="Appears on selection: count, scope ('select all 248'), 2–3 actions, destructive last, clear selection" -->
<!--PANEL-->
<p class="pv-title overline">{{t:شريط الإجراءات الجماعية|Bulk actions bar}}</p>
<div class="ak-bulkbar body-sm" role="region" aria-label="{{t:إجراءات على المحدد|Actions on selection}}" data-ak-component="BulkActionsBar" data-ak-variant="page">
  <span class="ak-bulkbar__count" role="status">{{t:تم تحديد 20 طلبًا في هذه الصفحة|20 requests selected on this page}}</span>
  <button class="ak-btn ak-bulkbar__scope" data-variant="link" data-size="sm">{{t:تحديد كل الطلبات (248)|Select all 248 requests}}</button>
  <button class="ak-btn" data-variant="ghost" data-size="sm">{{icon:mail}}<span>{{t:إرسال تذكير|Send reminder}}</span></button>
  <button class="ak-btn" data-variant="ghost" data-size="sm">{{icon:download}}<span>{{t:تصدير|Export}}</span></button>
  <button class="ak-btn" data-variant="ghost" data-size="sm">{{icon:trash}}<span>{{t:إلغاء الطلبات|Cancel requests}}</span></button>
  <button class="ak-iconbtn" data-variant="ghost" data-size="sm" aria-label="{{t:مسح التحديد|Clear selection}}">{{icon:close}}</button>
</div>
<div class="ak-bulkbar body-sm" role="region" aria-label="{{t:إجراءات على كل الطلبات|Actions on all requests}}" data-ak-component="BulkActionsBar" data-ak-variant="all">
  <span class="ak-bulkbar__count" role="status">{{t:تم تحديد كل الطلبات (248)|All 248 requests selected}}</span>
  <button class="ak-btn ak-bulkbar__scope" data-variant="link" data-size="sm">{{t:تحديد هذه الصفحة فقط|Select only this page}}</button>
  <button class="ak-btn" data-variant="ghost" data-size="sm" aria-busy="true" aria-disabled="true"><span class="ak-spinner" aria-hidden="true"></span><span>{{t:جارٍ إرسال التذكيرات…|Sending reminders…}}</span></button>
  <button class="ak-btn" data-variant="ghost" data-size="sm" aria-disabled="true">{{icon:trash}}<span>{{t:إلغاء الطلبات|Cancel requests}}</span></button>
  <button class="ak-iconbtn" data-variant="ghost" data-size="sm" aria-label="{{t:مسح التحديد|Clear selection}}">{{icon:close}}</button>
</div>
<div class="ak-bulkbar body-sm" role="region" aria-label="{{t:نتيجة الإجراء|Result of the action}}" data-ak-component="BulkActionsBar" data-ak-variant="partial-failure">
  <span class="ak-bulkbar__count" role="status">{{icon:alert-octagon}} {{t:أُرسل 18 تذكيرًا، وتعذّر إرسال 2. لم يتغير شيء في الطلبين.|18 reminders sent, 2 failed. Those 2 requests are unchanged.}}</span>
  <button class="ak-btn" data-variant="ghost" data-size="sm">{{t:إعادة المحاولة للطلبين|Try the 2 again}}</button>
  <button class="ak-iconbtn" data-variant="ghost" data-size="sm" aria-label="{{t:إغلاق الرسالة|Dismiss}}">{{icon:close}}</button>
</div>
<!--/PANEL-->
