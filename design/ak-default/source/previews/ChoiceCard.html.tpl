<!-- @dsCard group="Forms" height=1100 subtitle="A choice shown as a card: title, explanation, price, badge or icon, an extra field for the chosen one; one or several; native radios and checkboxes" -->
<!--PANEL-->
<p class="pv-title overline">{{t:بطاقة اختيار|Choice card}}</p>
<fieldset class="ak-fieldset" data-ak-component="ChoiceCard" data-ak-variant="single">
  <legend class="label">{{t:طريقة استلام المستندات|How to receive the documents}}</legend>
  <div class="ak-choices__list">
    <div class="ak-choice">
      <label class="ak-check ak-choice__card"><input type="radio" name="{{id:d}}" checked aria-labelledby="{{id:a}} {{id:ap}}" aria-describedby="{{id:ah}}"><span class="ak-choice__body"><span class="ak-choice__title" id="{{id:a}}">{{t:نسخة رقمية|Digital copy}}</span><span class="ak-check__hint caption" id="{{id:ah}}">{{t:رابط آمن على بريدك خلال دقائق|A secure link in your inbox within minutes}}</span></span><span class="ak-choice__side"><span class="ak-status caption" data-tone="accent">{{t:الأكثر اختيارًا|Most chosen}}</span><span class="ak-choice__price body-sm" id="{{id:ap}}">{{money:0}}</span></span></label>
    </div>
    <div class="ak-choice">
      <label class="ak-check ak-choice__card"><input type="radio" name="{{id:d}}" aria-labelledby="{{id:b}} {{id:bp}}" aria-describedby="{{id:bh}}" data-ak-state="focus"><span class="ak-choice__body"><span class="ak-choice__title" id="{{id:b}}">{{t:نسخة مطبوعة بالبريد|Printed copy by post}}</span><span class="ak-check__hint caption" id="{{id:bh}}">{{t:تصل خلال 3 إلى 5 أيام عمل|Arrives in 3 to 5 working days}}</span></span><span class="ak-choice__side"><span class="ak-choice__price body-sm" id="{{id:bp}}">{{money:45.00}}</span></span></label>
      <div class="ak-choice__extra"><div class="ak-field"><label class="ak-field__label label" for="{{id:ad}}">{{t:عنوان التسليم|Delivery address}}</label><div class="ak-control"><input id="{{id:ad}}" type="text" autocomplete="street-address"></div></div></div>
    </div>
    <div class="ak-choice">
      <label class="ak-check ak-choice__card"><input type="radio" name="{{id:d}}" aria-labelledby="{{id:c}} {{id:cp}}" aria-describedby="{{id:ch}}"><span class="ak-choice__body"><span class="ak-choice__title" id="{{id:c}}">{{t:استلام من المكتب|Pick up at the office}}</span><span class="ak-check__hint caption" id="{{id:ch}}">{{t:خلال ساعات العمل، مع إثبات هوية|During working hours, with proof of identity}}</span></span><span class="ak-choice__side"><span class="ak-choice__price body-sm" id="{{id:cp}}"><span class="ak-spinner" aria-hidden="true"></span><span class="ak-sr-only">{{t:جارٍ حساب السعر|Calculating the price}}</span></span></span></label>
    </div>
    <div class="ak-choice">
      <label class="ak-check ak-choice__card"><input type="radio" name="{{id:d}}" disabled aria-labelledby="{{id:e}}" aria-describedby="{{id:eh}}"><span class="ak-choice__body"><span class="ak-choice__title" id="{{id:e}}">{{t:التسليم في اليوم نفسه|Same-day delivery}}</span><span class="ak-check__hint caption" id="{{id:eh}}">{{t:غير متاح للطلبات بعد الساعة 12 ظهرًا|Not available for requests after 12:00}}</span></span></label>
    </div>
  </div>
</fieldset>
<fieldset class="ak-fieldset" data-ak-component="ChoiceCard" data-ak-variant="multiple">
  <legend class="label">{{t:خدمات إضافية|Extra services}}</legend>
  <div class="ak-choices__list">
    <div class="ak-choice"><label class="ak-check ak-choice__card"><input type="checkbox" checked aria-labelledby="{{id:r}} {{id:rp}}" aria-describedby="{{id:rh}}"><span class="ak-choice__icon" aria-hidden="true">{{icon:shield}}</span><span class="ak-choice__body"><span class="ak-choice__title" id="{{id:r}}">{{t:مراجعة قانونية|Legal review}}</span><span class="ak-check__hint caption" id="{{id:rh}}">{{t:يقرأ محامٍ المستند قبل إرساله ويشرح لك أي بند غير واضح|A lawyer reads the document before it is sent and explains any unclear clause}}</span></span><span class="ak-choice__side"><span class="ak-choice__price body-sm" id="{{id:rp}}">{{money:120.00}}</span></span></label></div>
    <div class="ak-choice"><label class="ak-check ak-choice__card"><input type="checkbox" aria-labelledby="{{id:t}} {{id:tp}}" aria-describedby="{{id:th}}"><span class="ak-choice__icon" aria-hidden="true">{{icon:globe}}</span><span class="ak-choice__body"><span class="ak-choice__title" id="{{id:t}}">{{t:ترجمة معتمدة|Certified translation}}</span><span class="ak-check__hint caption" id="{{id:th}}">{{t:إلى الإنجليزية أو العربية|Into English or Arabic}}</span></span><span class="ak-choice__side"><span class="ak-choice__price body-sm" id="{{id:tp}}">{{money:80.00}}</span></span></label></div>
  </div>
</fieldset>
<fieldset class="ak-fieldset" aria-invalid="true" aria-describedby="{{id:err}}" data-ak-component="ChoiceCard" data-ak-variant="invalid">
  <legend class="label">{{t:وقت المراجعة|Review time}}</legend>
  <div class="ak-choices__list">
    <div class="ak-choice"><label class="ak-check ak-choice__card"><input type="radio" name="{{id:w}}" aria-invalid="true"><span class="ak-choice__body"><span class="ak-choice__title">{{t:صباحًا|Morning}}</span></span></label></div>
    <div class="ak-choice"><label class="ak-check ak-choice__card"><input type="radio" name="{{id:w}}" aria-invalid="true"><span class="ak-choice__body"><span class="ak-choice__title">{{t:بعد الظهر|Afternoon}}</span></span></label></div>
  </div>
  <p class="ak-field__error caption" id="{{id:err}}">{{icon:alert-octagon}}<span>{{t:حدد وقت المراجعة للمتابعة|Choose a review time to continue}}</span></p>
</fieldset>
<!--/PANEL-->
