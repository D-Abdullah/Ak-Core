<!-- @dsCard group="Forms" height=626 subtitle="Label, optional marker, hint, inline error with the fix, counter — the wrapper every input uses" -->
<!--PANEL-->
<p class="pv-title overline">{{t:غلاف الحقل|Form field}}</p>
<div class="ak-field" data-ak-component="FormField" data-ak-variant="default">
  <label class="ak-field__label label" for="{{id:a}}">{{t:الاسم الكامل|Full name}}</label>
  <div class="ak-control"><input id="{{id:a}}" autocomplete="name" value="{{t:عبد الرحمن محمد عبد العزيز الشريف|Alexandra Montgomery-Whitfield}}"></div>
</div>
<div class="ak-field" data-ak-component="FormField" data-ak-variant="optional-hint">
  <label class="ak-field__label label" for="{{id:b}}">{{t:اسم الشركة|Company name}} <span class="ak-field__optional">{{t:(اختياري)|(optional)}}</span></label>
  <div class="ak-control"><input id="{{id:b}}" aria-describedby="{{id:bh}}" autocomplete="organization"></div>
  <p class="ak-field__hint caption" id="{{id:bh}}">{{t:يظهر على الفاتورة فقط|Shown on the invoice only}}</p>
</div>
<div class="ak-field" data-ak-component="FormField" data-ak-variant="error">
  <label class="ak-field__label label" for="{{id:c}}">{{t:البريد الإلكتروني|Email}}</label>
  <div class="ak-control" data-invalid><input id="{{id:c}}" type="email" dir="ltr" aria-invalid="true" aria-describedby="{{id:ce}}" value="nadia.hassan@example"></div>
  <p class="ak-field__error caption" id="{{id:ce}}">{{icon:alert-octagon}}<span>{{t:أكمل نطاق البريد، مثل <bdi>name@example.com</bdi>|Add the domain, for example <bdi>name@example.com</bdi>}}</span></p>
</div>
<div class="ak-field" data-ak-component="FormField" data-ak-variant="counter">
  <label class="ak-field__label label" for="{{id:d}}">{{t:ملاحظة للمنظّم|Note to the organizer}}</label>
  <div class="ak-control" data-multiline><textarea id="{{id:d}}" maxlength="280" aria-describedby="{{id:dc}}">{{t:نحتاج نسخة بخط كبير من التقرير لعضو يستخدم قارئ شاشة.|We need a large-print copy of the report for a member who uses a screen reader.}}</textarea></div>
  <div class="ak-field__meta"><span class="caption ak-field__hint">{{t:لا تكتب بيانات بطاقة الدفع هنا|Never add card details here}}</span><span class="ak-field__counter caption" id="{{id:dc}}">{{t:63 / 280|63 / 280}}</span></div>
</div>
<!--/PANEL-->
