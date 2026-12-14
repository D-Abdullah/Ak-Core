<!-- @dsCard group="Forms" height=1536 subtitle="Error summary with links after submit, errors at fields, (optional) marker, preferred contact method, submit stays enabled" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:نموذج التواصل|Contact form}}</p>
<form class="ak-form" aria-labelledby="{{id:h}}" data-ak-component="ContactForm" data-ak-variant="errors" novalidate>
  <h2 class="heading-md" id="{{id:h}}">{{t:اطلب عرض سعر|Ask for a quote}}</h2>
  <div class="ak-errsum body-sm" role="alert" tabindex="-1"><strong>{{t:راجع حقلين قبل الإرسال|Check 2 fields before sending}}</strong><ul><li><a href="#{{id:p}}">{{t:رقم الجوال ناقص|Mobile number is incomplete}}</a></li><li><a href="#{{id:d}}">{{t:اختر تاريخ البدء|Choose the start date}}</a></li></ul></div>
  <div class="ak-form__row">
    <div class="ak-field"><label class="ak-field__label label" for="{{id:n}}">{{t:الاسم|Name}}</label><div class="ak-control"><input id="{{id:n}}" autocomplete="name" value="{{t:ليلى حسن|Layla Hassan}}"></div></div>
    <div class="ak-field"><label class="ak-field__label label" for="{{id:p}}">{{t:رقم الجوال|Mobile number}}</label><div class="ak-control ak-phone" data-invalid><button class="ak-phone__country" type="button" aria-label="{{t:الدولة: دولة المثال أ +00|Country: Example country A +00}}"><span dir="ltr">XA</span><span class="ak-phone__code" dir="ltr">+00</span>{{icon:chevron-down}}</button><input id="{{id:p}}" type="tel" inputmode="tel" value="000 000" aria-invalid="true" aria-describedby="{{id:pe}}"></div><p class="ak-field__error caption" id="{{id:pe}}">{{icon:alert-octagon}}<span>{{t:أكمل الرقم: 10 أرقام بعد|Complete the number: 10 digits after}} <span class="ak-id">+00</span></span></p></div>
  </div>
  <div class="ak-form__row">
    <div class="ak-field"><label class="ak-field__label label" for="{{id:d}}">{{t:تاريخ البدء|Start date}}</label><div class="ak-control" data-invalid><input id="{{id:d}}" inputmode="numeric" dir="ltr" placeholder="DD/MM/YYYY" aria-invalid="true" aria-describedby="{{id:dh}} {{id:de}}">{{icon:calendar}}</div><p class="ak-field__hint caption" id="{{id:dh}}">{{t:يوم/شهر/سنة|DD/MM/YYYY}}</p><p class="ak-field__error caption" id="{{id:de}}">{{icon:alert-octagon}}<span>{{t:اختر تاريخًا لنتحقق من التوفر|Choose a date so we can check availability}}</span></p></div>
    <div class="ak-field"><label class="ak-field__label label" for="{{id:g}}">{{t:عدد الوحدات|Units}} <span class="ak-field__optional">{{t:(اختياري)|(optional)}}</span></label><div class="ak-control"><input id="{{id:g}}" inputmode="numeric" value="180"></div></div>
  </div>
  <fieldset class="ak-fieldset"><legend class="label">{{t:كيف نتواصل معك؟|How should we contact you?}}</legend><div class="pv-row"><label class="ak-check body-md"><input type="radio" name="{{id:c}}" checked><span>{{t:تطبيق مراسلة|Messaging app}}</span></label><label class="ak-check body-md"><input type="radio" name="{{id:c}}"><span>{{t:مكالمة|Phone call}}</span></label><label class="ak-check body-md"><input type="radio" name="{{id:c}}"><span>{{t:بريد إلكتروني|Email}}</span></label></div></fieldset>
  <div class="ak-field"><label class="ak-field__label label" for="{{id:m}}">{{t:تفاصيل إضافية|More details}} <span class="ak-field__optional">{{t:(اختياري)|(optional)}}</span></label><div class="ak-control" data-multiline><textarea id="{{id:m}}" rows="3"></textarea></div></div>
  <div class="ak-form__actions"><button class="ak-btn" data-variant="primary">{{t:إرسال الطلب|Send request}}</button><span class="caption ak-field__hint">{{t:نرد خلال ساعتين في أوقات العمل.|We reply within 2 hours during working hours.}}</span></div>
</form>
<!--/PANEL-->
