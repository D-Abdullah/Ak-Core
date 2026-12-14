<!-- @dsCard group="Forms" height=482 subtitle="Checkbox: unchecked, checked, indeterminate (select all), hint, invalid, disabled with reason" -->
<!--PANEL-->
<p class="pv-title overline">{{t:مربع اختيار|Checkbox}}</p>
<fieldset class="ak-fieldset" data-ak-component="Checkbox" data-ak-variant="group">
  <legend class="label">{{t:خدمات إضافية|Add-on services}}</legend>
  <label class="ak-check body-md"><input type="checkbox" class="pv-indeterminate" aria-checked="mixed"><span>{{t:الكل (2 من 4)|All (2 of 4)}}</span></label>
  <label class="ak-check body-md"><input type="checkbox" checked><span class="ak-check__text"><span>{{t:مراجعة احترافية|Professional review}}</span><span class="ak-check__hint caption">{{t:6 ساعات، تقرير من 30 صفحة|6 hours, a 30-page report}}</span></span></label>
  <label class="ak-check body-md"><input type="checkbox" checked><span>{{t:تدريب الفريق بإشراف|Supervised team training}}</span></label>
  <label class="ak-check body-md"><input type="checkbox"><span>{{t:نسخة احتياطية يومية|Daily backup}}</span></label>
  <label class="ak-check body-md"><input type="checkbox" disabled aria-describedby="{{id:dh}}"><span class="ak-check__text"><span>{{t:ترجمة المستندات|Document translation}}</span><span class="ak-check__hint caption" id="{{id:dh}}">{{t:غير متاح في هذا المشروع|Not available in this project}}</span></span></label>
</fieldset>
<div class="ak-field">
  <label class="ak-check body-md" data-ak-component="Checkbox" data-ak-variant="invalid"><input type="checkbox" aria-invalid="true" aria-describedby="{{id:te}}"><span>{{t:أوافق على شروط الخدمة|I accept the terms of service}}</span></label>
  <p class="ak-field__error caption" id="{{id:te}}">{{icon:alert-octagon}}<span>{{t:وافق على الشروط لإتمام الطلب|Accept the terms to complete the request}}</span></p>
</div>
<!--/PANEL-->
<script>document.querySelectorAll('.pv-indeterminate').forEach(function (el) { el.indeterminate = true; });</script>
