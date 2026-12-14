<!-- @dsCard group="Forms" height=482 subtitle="Checkbox: unchecked, checked, indeterminate (select all), hint, invalid, disabled with reason" -->
<!--PANEL-->
<p class="pv-title overline">{{t:مربع اختيار|Checkbox}}</p>
<fieldset class="ak-fieldset" data-ak-component="Checkbox" data-ak-variant="group">
  <legend class="label">{{t:فحوصات إضافية|Optional checks}}</legend>
  <label class="ak-check body-md"><input type="checkbox" class="pv-indeterminate" aria-checked="mixed"><span>{{t:الكل (2 من 4)|All (2 of 4)}}</span></label>
  <label class="ak-check body-md"><input type="checkbox" checked><span class="ak-check__text"><span>{{t:مراجع ثانٍ|Second reviewer}}</span><span class="ak-check__hint caption">{{t:يضيف يوم عمل واحدًا|Adds 1 working day}}</span></span></label>
  <label class="ak-check body-md"><input type="checkbox" checked><span>{{t:تدقيق قانوني|Legal check}}</span></label>
  <label class="ak-check body-md"><input type="checkbox"><span>{{t:نسخة للأرشيف|Archive copy}}</span></label>
  <label class="ak-check body-md"><input type="checkbox" disabled aria-describedby="{{id:dh}}"><span class="ak-check__text"><span>{{t:ترجمة المستندات|Document translation}}</span><span class="ak-check__hint caption" id="{{id:dh}}">{{t:غير متاح في هذا المشروع|Not available in this project}}</span></span></label>
</fieldset>
<div class="ak-field">
  <label class="ak-check body-md" data-ak-component="Checkbox" data-ak-variant="invalid"><input type="checkbox" aria-invalid="true" aria-describedby="{{id:te}}"><span>{{t:أوافق على شروط الخدمة|I accept the terms of service}}</span></label>
  <p class="ak-field__error caption" id="{{id:te}}">{{icon:alert-octagon}}<span>{{t:وافق على الشروط لإتمام الطلب|Accept the terms to complete the request}}</span></p>
</div>
<!--/PANEL-->
<script>document.querySelectorAll('.pv-indeterminate').forEach(function (el) { el.indeterminate = true; });</script>
