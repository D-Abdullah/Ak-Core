<!-- @dsCard group="Templates" height=1195 subtitle="Flow step 3 of 4 (details, documents, review, confirmation): Stepper, review form (fieldset, radios, confirmation checkbox) with the submit action, sticky summary; back keeps input" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب الخطوات|Step flow template}}</p>
<div class="ak-shell" data-ak-platform="web" data-ak-component="TemplateFlow" data-ak-variant="review"><div></div>
  <main class="ak-shell__main">
    <p class="caption ak-field__hint">{{t:الخطوة 3 من 4|Step 3 of 4}}</p>
    <ol class="ak-steps caption" aria-label="{{t:خطوات الطلب|Request steps}}"><li class="ak-step" data-state="complete"><span class="ak-step__label">{{icon:check-circle}}<span>{{t:البيانات|Details}}</span></span></li><li class="ak-step" data-state="complete"><span class="ak-step__label">{{icon:check-circle}}<span>{{t:المستندات|Documents}}</span></span></li><li class="ak-step" aria-current="step"><span class="ak-step__label">{{icon:eye}}<span>{{t:المراجعة|Review}}</span></span></li><li class="ak-step" data-state="upcoming"><span class="ak-step__label">{{icon:receipt}}<span>{{t:التأكيد|Confirmation}}</span></span></li></ol>
    <div class="ak-split">
      <form class="ak-form" aria-labelledby="{{id:h}}" novalidate>
        <h1 class="heading-lg" id="{{id:h}}">{{t:راجع طلبك وأرسله|Review and submit your request}}</h1>
        <div class="ak-field"><label class="ak-field__label label" for="{{id:n}}">{{t:اسم جهة التواصل|Contact name}}</label><div class="ak-control"><input id="{{id:n}}" autocomplete="name" value="{{t:ليلى حسن|Layla Hassan}}"></div></div>
        <fieldset class="ak-fieldset"><legend class="label">{{t:كيف نرد عليك؟|How should we reply?}}</legend><label class="ak-check body-md"><input type="radio" name="{{id:p}}" checked><span>{{t:البريد الإلكتروني|Email}}</span></label><label class="ak-check body-md"><input type="radio" name="{{id:p}}"><span>{{t:رسالة نصية|Text message}}</span></label></fieldset>
        <label class="ak-check body-sm"><input type="checkbox"><span>{{t:أؤكد أن البيانات صحيحة وأوافق على شروط الخدمة|I confirm the details are correct and accept the terms of service}}</span></label>
        <div class="ak-form__actions"><button class="ak-btn" data-variant="ghost">{{icon:arrow-left}}<span>{{t:رجوع|Back}}</span></button><button class="ak-btn" data-variant="primary">{{icon:send}}<span>{{t:إرسال الطلب|Submit request}}</span></button></div>
      </form>
      <aside class="ak-summary body-sm"><h2 class="heading-sm">{{t:ملخص|Summary}}</h2><div class="ak-summary__row"><span>{{t:النوع|Type}}</span><span>{{t:مراجعة|Review}}</span></div><div class="ak-summary__row"><span>{{t:المستند|Document}}</span><span>{{t:التقرير السنوي 2026|Annual report 2026}}</span></div><div class="ak-summary__row"><span>{{t:المشروع|Project}}</span><span>{{t:مشروع أطلس|Project Atlas}}</span></div><div class="ak-summary__row caption"><span>{{t:المرفقات|Attachments}}</span><span>{{t:ملفان|2 files}}</span></div><div class="ak-summary__total"><span>{{t:الرد المتوقع|Expected reply}}</span><span>{{t:خلال يومَي عمل|Within 2 working days}}</span></div></aside>
    </div>
  </main><div></div>
</div>
<!--/PANEL-->
