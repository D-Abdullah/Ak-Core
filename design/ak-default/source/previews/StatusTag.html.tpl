<!-- @dsCard group="Feedback" height=620 subtitle="Status tag: text always, color only in addition; dot or icon; six tones in four modes" -->
<!--PANEL-->
<p class="pv-title overline">{{t:وسم الحالة|Status tag}}</p>
<div class="pv-row">
  <span class="ak-status caption" data-tone="success" data-ak-component="StatusTag" data-ak-variant="success">{{t:مؤكَّد|Confirmed}}</span>
  <span class="ak-status caption" data-tone="warning" data-ak-component="StatusTag" data-ak-variant="warning">{{t:بانتظار الدفع|Awaiting payment}}</span>
  <span class="ak-status caption" data-tone="danger" data-ak-component="StatusTag" data-ak-variant="danger">{{t:ملغى|Canceled}}</span>
  <span class="ak-status caption" data-tone="info" data-ak-component="StatusTag" data-ak-variant="info">{{t:قيد المراجعة|In review}}</span>
  <span class="ak-status caption" data-tone="accent" data-ak-component="StatusTag" data-ak-variant="accent">{{t:جديد|New}}</span>
  <span class="ak-status caption" data-tone="premium" data-ak-component="StatusTag" data-ak-variant="premium">{{icon:star}}{{t:أولوية عالية|High priority}}</span>
  <span class="ak-status caption" data-ak-component="StatusTag" data-ak-variant="neutral">{{t:مسودة|Draft}}</span>
</div>
<div class="pv-row">
  <span class="ak-status caption" data-tone="success">{{icon:check}}{{t:مدفوع بالكامل|Paid in full}}</span>
  <span class="ak-status caption" data-tone="danger">{{icon:alert-octagon}}{{t:فشل الدفع|Payment failed}}</span>
  <span class="ak-status caption" data-tone="warning">{{icon:offline}}{{t:غير متزامن|Not synced}}</span>
</div>
<p class="label">{{t:نص طويل، وجارٍ التحميل، وغير معروف|Long text, loading, unknown}}</p>
<div class="pv-row">
  <span class="ak-status caption" data-wrap data-tone="warning" data-ak-component="StatusTag" data-ak-variant="long">{{t:بانتظار رد مقدّم الطلب على سؤال المراجع قبل 7 مارس 2027|Waiting for the requester to answer the reviewer’s question before 7 March 2027}}</span>
  <span class="ak-status caption" aria-busy="true" data-ak-component="StatusTag" data-ak-variant="loading"><span class="ak-sr-only">{{t:جارٍ تحميل الحالة|Loading the status}}</span><span class="ak-skeleton" aria-hidden="true"></span></span>
  <span class="ak-status caption">{{t:الحالة غير معروفة|Status unknown}}</span>
</div>
<!--/PANEL-->
<!--MODES-->
<div class="pv-row"><span class="ak-status caption" data-tone="success">Confirmed</span><span class="ak-status caption" data-tone="warning">Awaiting payment</span><span class="ak-status caption" data-tone="danger">Canceled</span><span class="ak-status caption" data-tone="info">In review</span><span class="ak-status caption" data-tone="premium">Advanced</span></div>
<!--/MODES-->
