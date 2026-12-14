<!-- @dsCard group="Forms" height=636 subtitle="Country from locale, searchable list (the product's markets pinned first; samples use fictional countries and codes), LTR digits inside RTL, stored as E.164" -->
<!--PANEL-->
<p class="pv-title overline">{{t:رقم الجوال|Phone input}}</p>
<div class="ak-field" data-ak-component="PhoneInput" data-ak-variant="default">
  <label class="ak-field__label label" for="{{id:a}}">{{t:رقم الجوال|Mobile number}}</label>
  <div class="ak-control ak-phone"><button class="ak-phone__country" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="{{t:الدولة: دولة المثال أ +00|Country: Example country A +00}}"><span dir="ltr">XA</span><span class="ak-phone__code" dir="ltr">+00</span>{{icon:chevron-down}}</button><input id="{{id:a}}" type="tel" inputmode="tel" autocomplete="tel-national" value="000 000 0000" aria-describedby="{{id:ah}}"></div>
  <p class="ak-field__hint caption" id="{{id:ah}}">{{t:نرسل رمز التأكيد على هذا الرقم|We'll send the confirmation code to this number}}</p>
</div>
<div class="ak-combobox" data-ak-component="PhoneInput" data-ak-variant="country-open">
  <div class="ak-control ak-phone" data-ak-state="focus"><button class="ak-phone__country" type="button" aria-haspopup="listbox" aria-expanded="true" aria-controls="{{id:l}}" aria-label="{{t:الدولة: دولة المثال ج +02|Country: Example country C +02}}"><span dir="ltr">XC</span><span class="ak-phone__code" dir="ltr">+02</span>{{icon:chevron-up}}</button><input type="tel" inputmode="tel" autocomplete="tel-national" aria-label="{{t:رقم الجوال|Mobile number}}" value="000 000 0000"></div>
  <ul class="ak-listbox body-sm" role="listbox" id="{{id:l}}" aria-label="{{t:الدول|Countries}}">
    <li class="ak-option" role="option" aria-selected="false">{{icon:check}}<span>{{t:دولة المثال أ|Example country A}}</span><span class="ak-option__meta caption"><span class="ak-id">+00</span></span></li>
    <li class="ak-option" role="option" aria-selected="false">{{icon:check}}<span>{{t:دولة المثال ب|Example country B}}</span><span class="ak-option__meta caption"><span class="ak-id">+01</span></span></li>
    <li class="ak-option" role="option" aria-selected="true" data-active>{{icon:check}}<span>{{t:دولة المثال ج|Example country C}}</span><span class="ak-option__meta caption"><span class="ak-id">+02</span></span></li>
    <li class="ak-option" role="option" aria-selected="false">{{icon:check}}<span>{{t:دولة المثال د|Example country D}}</span><span class="ak-option__meta caption"><span class="ak-id">+03</span></span></li>
  </ul>
</div>
<div class="ak-field">
  <label class="ak-field__label label" for="{{id:c}}">{{t:رقم تطبيق المراسلة|Messaging app number}}</label>
  <div class="ak-control ak-phone" data-invalid><button class="ak-phone__country" type="button" aria-label="{{t:الدولة: دولة المثال أ +00|Country: Example country A +00}}"><span dir="ltr">XA</span><span class="ak-phone__code" dir="ltr">+00</span>{{icon:chevron-down}}</button><input id="{{id:c}}" type="tel" inputmode="tel" value="000 000" aria-invalid="true" aria-describedby="{{id:ce}}"></div>
  <p class="ak-field__error caption" id="{{id:ce}}">{{icon:alert-octagon}}<span>{{t:رقم الجوال في دولة المثال أ 10 أرقام بعد|A mobile number in Example country A has 10 digits after}} <span class="ak-id">+00</span> {{t:(مثل|(like}} <span class="ak-id">000 000 0000</span>)</span></p>
</div>
<!--/PANEL-->
