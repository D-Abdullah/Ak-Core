<!-- @dsCard group="Templates" height=1195 subtitle="Booking step 3 of 4: Stepper, payment form (fieldset, radios, terms checkbox), sticky summary; back keeps input" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب خطوات الحجز|Booking flow template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateBookingFlow" data-ak-variant="payment"><div></div>
  <main class="ak-shell__main">
    <p class="caption ak-field__hint">{{t:الخطوة 3 من 4|Step 3 of 4}}</p>
    <ol class="ak-steps caption" aria-label="{{t:خطوات الحجز|Booking steps}}"><li class="ak-step" data-state="complete"><span class="ak-step__label">{{icon:check-circle}}<span>{{t:التاريخ|Date}}</span></span></li><li class="ak-step" data-state="complete"><span class="ak-step__label">{{icon:check-circle}}<span>{{t:الباقة|Package}}</span></span></li><li class="ak-step" aria-current="step"><span class="ak-step__label">{{icon:card}}<span>{{t:الدفع|Payment}}</span></span></li><li class="ak-step" data-state="upcoming"><span class="ak-step__label">{{icon:receipt}}<span>{{t:التأكيد|Confirm}}</span></span></li></ol>
    <div class="ak-split">
      <form class="ak-form" aria-labelledby="{{id:h}}" novalidate>
        <h1 class="heading-lg" id="{{id:h}}">{{t:بيانات الدفع|Payment details}}</h1>
        <div class="ak-field"><label class="ak-field__label label" for="{{id:n}}">{{t:الاسم على الفاتورة|Name on invoice}}</label><div class="ak-control"><input id="{{id:n}}" autocomplete="name" value="{{t:منى السيد|Mona El-Sayed}}"></div></div>
        <fieldset class="ak-fieldset"><legend class="label">{{t:طريقة الدفع|Payment method}}</legend><label class="ak-check body-md"><input type="radio" name="{{id:p}}" checked><span>{{t:بطاقة بنكية|Bank card}}</span></label><label class="ak-check body-md"><input type="radio" name="{{id:p}}"><span>{{t:محفظة إلكترونية|Mobile wallet}}</span></label></fieldset>
        <label class="ak-check body-sm"><input type="checkbox"><span>{{t:أوافق على شروط الحجز وسياسة الإلغاء|I accept the booking terms and cancellation policy}}</span></label>
        <div class="ak-form__actions"><button class="ak-btn" data-variant="ghost">{{icon:arrow-left}}<span>{{t:رجوع|Back}}</span></button><button class="ak-btn" data-variant="primary">{{t:دفع 24,300 ج.م. الآن|Pay EGP 24,300 now}}</button></div>
      </form>
      <aside class="ak-summary body-sm"><h2 class="heading-sm">{{t:ملخص|Summary}}</h2><div class="ak-summary__row"><span>{{t:قاعة النيل الكبرى|Grand Nile Hall}}</span><span>{{t:14 مارس|14 Mar}}</span></div><div class="ak-summary__row"><span>{{t:الباقة الذهبية · 180 ضيفًا|Gold package · 180 guests}}</span><span>{{t:81,000 ج.م.|EGP 81,000}}</span></div><div class="ak-summary__row caption"><span>{{t:منها ضريبة القيمة المضافة <span class="ak-id">14%</span>|Includes VAT 14%}}</span><span>{{t:9,947 ج.م.|EGP 9,947}}</span></div><div class="ak-summary__row"><span>{{t:الدفعة الأولى (<span class="ak-id">30%</span>)|First payment (30%)}}</span><span>{{t:24,300 ج.م.|EGP 24,300}}</span></div><div class="ak-summary__total"><span>{{t:المتبقي قبل المناسبة|Balance before the event}}</span><span>{{t:56,700 ج.م.|EGP 56,700}}</span></div></aside>
    </div>
  </main><div></div>
</div>
<!--/PANEL-->
