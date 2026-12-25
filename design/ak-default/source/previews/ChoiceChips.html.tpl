<!-- @dsCard group="Forms" height=560 subtitle="Short choices in a row, one or several, wrapping or scrolling; native radios and checkboxes; for quick answers and quick filters" -->
<!--PANEL-->
<p class="pv-title overline">{{t:شرائح الاختيار|Choice chips}}</p>
<fieldset class="ak-fieldset" data-ak-component="ChoiceChips" data-ak-variant="single">
  <legend class="label">{{t:متى يناسبك الاتصال؟|When should we call?}}</legend>
  <div class="ak-chips">
    <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:w}}" checked>{{icon:check}}<span>{{t:اليوم|Today}}</span></label>
    <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:w}}">{{icon:check}}<span>{{t:غدًا|Tomorrow}}</span></label>
    <label class="ak-chip ak-choicechip body-sm" data-ak-state="hover"><input type="radio" name="{{id:w}}">{{icon:check}}<span>{{t:هذا الأسبوع|This week}}</span></label>
    <label class="ak-chip ak-choicechip body-sm" aria-disabled="true"><input type="radio" name="{{id:w}}" disabled>{{icon:check}}<span>{{t:عطلة نهاية الأسبوع (مغلق)|Weekend (closed)}}</span></label>
  </div>
</fieldset>
<fieldset class="ak-fieldset" data-ak-component="ChoiceChips" data-ak-variant="multiple-scroll">
  <legend class="label">{{t:أنواع المستندات|Document types}}</legend>
  <div class="ak-chips" data-scroll>
    <label class="ak-chip ak-choicechip body-sm"><input type="checkbox" checked data-ak-state="focus">{{icon:check}}<span>{{t:عقود (12)|Contracts (12)}}</span></label>
    <label class="ak-chip ak-choicechip body-sm"><input type="checkbox" checked>{{icon:check}}<span>{{t:فواتير (8)|Invoices (8)}}</span></label>
    <label class="ak-chip ak-choicechip body-sm"><input type="checkbox">{{icon:check}}<span>{{t:محاضر (3)|Minutes (3)}}</span></label>
  </div>
</fieldset>
<fieldset class="ak-fieldset" aria-invalid="true" aria-describedby="{{id:e}}" data-ak-component="ChoiceChips" data-ak-variant="invalid">
  <legend class="label">{{t:هل وصلك الملف؟|Did the file arrive?}}</legend>
  <div class="ak-chips">
    <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:y}}" aria-invalid="true">{{icon:check}}<span>{{t:نعم|Yes}}</span></label>
    <label class="ak-chip ak-choicechip body-sm"><input type="radio" name="{{id:y}}" aria-invalid="true">{{icon:check}}<span>{{t:لا، لم يصل بعد|No, not yet}}</span></label>
  </div>
  <p class="ak-field__error caption" id="{{id:e}}">{{icon:alert-octagon}}<span>{{t:اختر إجابة للمتابعة|Choose an answer to continue}}</span></p>
</fieldset>
<!--/PANEL-->
