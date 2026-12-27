<!-- @dsCard group="Data" height=600 subtitle="Filter button with a neutral count, active filters as removable chips (a long value ends in an ellipsis; the remove button stays visible), Clear filters, result count announced, filter panel; state in the URL" -->
<!--PANEL-->
<p class="pv-title overline">{{t:عوامل التصفية|Filters}}</p>
<div class="ak-filterbar" data-ak-component="Filters" data-ak-variant="active">
  <button class="ak-btn" data-variant="secondary" aria-expanded="true" aria-controls="{{id:p}}">{{icon:filter}}<span>{{t:تصفية|Filter}}<span class="ak-sr-only">{{t:، 3 عوامل مفعّلة|, 3 active}}</span></span><span class="ak-badge caption" aria-hidden="true">3</span></button>
  <div class="ak-filterbar__chips" role="group" aria-label="{{t:عوامل التصفية النشطة|Active filters}}">
    <span class="ak-chip caption" data-tone="accent"><span title="{{t:الحالة: مؤكَّد|Status: Confirmed}}">{{t:الحالة: مؤكَّد|Status: Confirmed}}</span><button type="button" aria-label="{{t:إزالة الحالة: مؤكَّد|Remove Status: Confirmed}}">{{icon:close}}</button></span>
    <span class="ak-chip caption" data-tone="accent"><span title="{{t:مارس 2027|March 2027}}">{{t:مارس 2027|March 2027}}</span><button type="button" aria-label="{{t:إزالة مارس 2027|Remove March 2027}}">{{icon:close}}</button></span>
    <span class="ak-chip caption" data-tone="accent"><span title="{{t:المشروع: مشروع أطلس للتقارير السنوية ومراجعة البيانات المشتركة|Project: Project Atlas annual reporting and shared data review}}">{{t:المشروع: مشروع أطلس للتقارير السنوية ومراجعة البيانات المشتركة|Project: Project Atlas annual reporting and shared data review}}</span><button type="button" aria-label="{{t:إزالة المشروع: مشروع أطلس للتقارير السنوية ومراجعة البيانات المشتركة|Remove Project: Project Atlas annual reporting and shared data review}}">{{icon:close}}</button></span>
    <button class="ak-btn" data-variant="link" data-size="sm">{{t:مسح عوامل التصفية|Clear filters}}</button>
  </div>
  <p class="caption ak-field__hint" role="status">{{t:12 طلبًا|12 requests}}</p>
</div>
<div class="ak-popover ak-filterpanel body-sm" role="dialog" id="{{id:p}}" aria-labelledby="{{id:t}}">
  <div class="ak-popover__head"><h3 class="heading-sm" id="{{id:t}}">{{t:تصفية الطلبات|Filter requests}}</h3></div>
  <fieldset class="ak-fieldset"><legend class="label">{{t:الحالة|Status}}</legend>
    <label class="ak-check"><input type="checkbox" checked><span>{{t:مؤكَّد (12)|Confirmed (12)}}</span></label>
    <label class="ak-check"><input type="checkbox"><span>{{t:بانتظار الدفع (5)|Awaiting payment (5)}}</span></label>
    <label class="ak-check"><input type="checkbox"><span>{{t:ملغى (1)|Canceled (1)}}</span></label>
  </fieldset>
  <div class="ak-popover__actions"><button class="ak-btn" data-size="sm" data-variant="ghost">{{t:مسح عوامل التصفية|Clear filters}}</button><button class="ak-btn" data-size="sm" data-variant="primary">{{t:عرض 12 طلبًا|Show 12 requests}}</button></div>
</div>
<p class="label">{{t:من دون عوامل، وأثناء التحميل|Nothing active, and while loading}}</p>
<div class="ak-filterbar" data-ak-component="Filters" data-ak-variant="none">
  <button class="ak-btn" data-variant="secondary" aria-expanded="false">{{icon:filter}}<span>{{t:تصفية|Filter}}</span></button>
  <p class="caption ak-field__hint" role="status">{{t:248 طلبًا|248 requests}}</p>
</div>
<div class="ak-filterbar" data-ak-component="Filters" data-ak-variant="loading" aria-busy="true">
  <button class="ak-btn" data-variant="secondary" aria-expanded="false">{{icon:filter}}<span>{{t:تصفية|Filter}}<span class="ak-sr-only">{{t:، عامل واحد مفعّل|, 1 active}}</span></span><span class="ak-badge caption" aria-hidden="true">1</span></button>
  <div class="ak-filterbar__chips" role="group" aria-label="{{t:عوامل التصفية النشطة|Active filters}}">
    <span class="ak-chip caption" data-tone="accent"><span>{{t:الحالة: قيد المراجعة|Status: In review}}</span><button type="button" aria-label="{{t:إزالة الحالة: قيد المراجعة|Remove Status: In review}}">{{icon:close}}</button></span>
  </div>
  <p class="caption ak-field__hint" role="status">{{t:جارٍ تحديث النتائج…|Updating the results…}}</p>
</div>
<!--/PANEL-->
