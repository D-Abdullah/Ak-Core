<!-- @dsCard group="Forms" height=636 subtitle="Country from locale, searchable list (Egypt + GCC pinned), LTR digits inside RTL, stored as E.164" -->
<!--PANEL-->
<p class="pv-title overline">{{t:رقم الجوال|Phone input}}</p>
<div class="ak-field" data-ak-component="PhoneInput" data-ak-variant="default">
  <label class="ak-field__label label" for="{{id:a}}">{{t:رقم الجوال|Mobile number}}</label>
  <div class="ak-control ak-phone"><button class="ak-phone__country" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="{{t:الدولة: مصر +20|Country: Egypt +20}}"><span dir="ltr">EG</span><span class="ak-phone__code" dir="ltr">+20</span>{{icon:chevron-down}}</button><input id="{{id:a}}" type="tel" inputmode="tel" autocomplete="tel-national" value="100 000 0000" aria-describedby="{{id:ah}}"></div>
  <p class="ak-field__hint caption" id="{{id:ah}}">{{t:نرسل رمز التأكيد على هذا الرقم|We'll send the confirmation code to this number}}</p>
</div>
<div class="ak-combobox" data-ak-component="PhoneInput" data-ak-variant="country-open">
  <div class="ak-control ak-phone" data-ak-state="focus"><button class="ak-phone__country" type="button" aria-haspopup="listbox" aria-expanded="true" aria-controls="{{id:l}}" aria-label="{{t:الدولة: الإمارات +971|Country: UAE +971}}"><span dir="ltr">AE</span><span class="ak-phone__code" dir="ltr">+971</span>{{icon:chevron-up}}</button><input type="tel" inputmode="tel" autocomplete="tel-national" aria-label="{{t:رقم الجوال|Mobile number}}" value="50 000 0000"></div>
  <ul class="ak-listbox body-sm" role="listbox" id="{{id:l}}" aria-label="{{t:الدول|Countries}}">
    <li class="ak-option" role="option" aria-selected="false">{{icon:check}}<span>{{t:مصر|Egypt}}</span><span class="ak-option__meta caption"><span class="ak-id">+20</span></span></li>
    <li class="ak-option" role="option" aria-selected="false">{{icon:check}}<span>{{t:السعودية|Saudi Arabia}}</span><span class="ak-option__meta caption"><span class="ak-id">+966</span></span></li>
    <li class="ak-option" role="option" aria-selected="true" data-active>{{icon:check}}<span>{{t:الإمارات|United Arab Emirates}}</span><span class="ak-option__meta caption"><span class="ak-id">+971</span></span></li>
    <li class="ak-option" role="option" aria-selected="false">{{icon:check}}<span>{{t:الكويت|Kuwait}}</span><span class="ak-option__meta caption"><span class="ak-id">+965</span></span></li>
  </ul>
</div>
<div class="ak-field">
  <label class="ak-field__label label" for="{{id:c}}">{{t:رقم تطبيق المراسلة|Messaging app number}}</label>
  <div class="ak-control ak-phone" data-invalid><button class="ak-phone__country" type="button" aria-label="{{t:الدولة: مصر +20|Country: Egypt +20}}"><span dir="ltr">EG</span><span class="ak-phone__code" dir="ltr">+20</span>{{icon:chevron-down}}</button><input id="{{id:c}}" type="tel" inputmode="tel" value="100 000" aria-invalid="true" aria-describedby="{{id:ce}}"></div>
  <p class="ak-field__error caption" id="{{id:ce}}">{{icon:alert-octagon}}<span>{{t:رقم الجوال المصري 10 أرقام بعد|An Egyptian mobile number has 10 digits after}} <span class="ak-id">+20</span> {{t:(مثل|(like}} <span class="ak-id">100 000 0000</span>)</span></p>
</div>
<!--/PANEL-->
