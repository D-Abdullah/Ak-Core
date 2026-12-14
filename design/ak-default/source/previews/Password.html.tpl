<!-- @dsCard group="Forms" height=436 subtitle="Show/hide toggle, paste and password managers allowed, live requirement checklist, caps-lock warning" -->
<!--PANEL-->
<p class="pv-title overline">{{t:كلمة المرور|Password}}</p>
<div class="ak-field" data-ak-component="Password" data-ak-variant="new">
  <label class="ak-field__label label" for="{{id:a}}">{{t:كلمة مرور جديدة|New password}}</label>
  <div class="ak-control" data-ak-state="focus"><input id="{{id:a}}" type="password" autocomplete="new-password" value="Atlas2027" aria-describedby="{{id:r}}"><button class="ak-control__action" type="button" aria-pressed="false" aria-label="{{t:إظهار كلمة المرور|Show password}}">{{icon:eye}}</button></div>
  <ul class="ak-reqs caption" id="{{id:r}}" aria-live="polite">
    <li data-met>{{icon:check-circle}}<span>{{t:8 أحرف على الأقل|At least 8 characters}}</span></li>
    <li data-met>{{icon:check-circle}}<span>{{t:رقم واحد على الأقل|At least one number}}</span></li>
    <li>{{icon:info}}<span>{{t:رمز واحد على الأقل (مثل ! أو #)|At least one symbol (like ! or #)}}</span></li>
  </ul>
</div>
<div class="ak-field" data-ak-component="Password" data-ak-variant="current-shown">
  <label class="ak-field__label label" for="{{id:b}}">{{t:كلمة المرور الحالية|Current password}}</label>
  <div class="ak-control"><input id="{{id:b}}" type="text" autocomplete="current-password" value="example-Pass-01" dir="ltr" aria-describedby="{{id:bh}}"><button class="ak-control__action" type="button" aria-pressed="true" aria-label="{{t:إخفاء كلمة المرور|Hide password}}">{{icon:eye-off}}</button></div>
  <p class="ak-field__hint caption" id="{{id:bh}}">{{icon:alert-triangle}}<span>{{t:مفتاح الأحرف الكبيرة (Caps Lock) مفعّل|Caps Lock is on}}</span></p>
  <a class="ak-link caption" data-standalone href="#">{{t:نسيت كلمة المرور؟|Forgot your password?}}</a>
</div>
<!--/PANEL-->
