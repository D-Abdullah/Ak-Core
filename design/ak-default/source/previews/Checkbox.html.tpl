<!-- @dsCard group="Forms" height=482 subtitle="Checkbox: unchecked, checked, indeterminate (select all), hint, invalid, disabled with reason" -->
<!--PANEL-->
<p class="pv-title overline">{{t:مربع اختيار|Checkbox}}</p>
<fieldset class="ak-fieldset" data-ak-component="Checkbox" data-ak-variant="group">
  <legend class="label">{{t:خدمات إضافية|Add-on services}}</legend>
  <label class="ak-check body-md"><input type="checkbox" class="pv-indeterminate" aria-checked="mixed"><span>{{t:الكل (2 من 4)|All (2 of 4)}}</span></label>
  <label class="ak-check body-md"><input type="checkbox" checked><span class="ak-check__text"><span>{{t:تصوير احترافي|Professional photography}}</span><span class="ak-check__hint caption">{{t:6 ساعات، 300 صورة معدّلة|6 hours, 300 edited photos}}</span></span></label>
  <label class="ak-check body-md"><input type="checkbox" checked><span>{{t:ركن أطفال بإشراف|Supervised children's corner}}</span></label>
  <label class="ak-check body-md"><input type="checkbox"><span>{{t:نقل الضيوف من الفندق|Hotel shuttle for guests}}</span></label>
  <label class="ak-check body-md"><input type="checkbox" disabled aria-describedby="{{id:dh}}"><span class="ak-check__text"><span>{{t:عرض ألعاب نارية|Fireworks display}}</span><span class="ak-check__hint caption" id="{{id:dh}}">{{t:غير مسموح في هذه القاعة|Not allowed at this venue}}</span></span></label>
</fieldset>
<div class="ak-field">
  <label class="ak-check body-md" data-ak-component="Checkbox" data-ak-variant="invalid"><input type="checkbox" aria-invalid="true" aria-describedby="{{id:te}}"><span>{{t:أوافق على شروط الحجز|I accept the booking terms}}</span></label>
  <p class="ak-field__error caption" id="{{id:te}}">{{icon:alert-octagon}}<span>{{t:وافق على الشروط لإتمام الحجز|Accept the terms to complete the booking}}</span></p>
</div>
<!--/PANEL-->
<script>document.querySelectorAll('.pv-indeterminate').forEach(function (el) { el.indeterminate = true; });</script>
