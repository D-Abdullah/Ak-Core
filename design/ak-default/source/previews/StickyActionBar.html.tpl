<!-- @dsCard group="Overlays" height=1180 subtitle="The page's main action with its amount, kept in reach at the bottom of a phone screen; a side column on wide screens; never covers content or focus" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:شريط الإجراء الرئيسي|Sticky action bar}}</p>
<div class="pv-phones">
<div class="pv-phone" data-ak-platform="app"><div class="ak-scaffold">
  <header class="ak-apphead"><h3 class="ak-apphead__title heading-md">{{t:تأكيد الزيارة|Confirm visit}}</h3></header>
  <div class="ak-scaffold__body body-md">
    <div class="ak-actionlayout" data-ak-component="StickyActionBar" data-ak-variant="bottom"><div class="ak-actionlayout__grid">
      <div class="ak-actionlayout__main">
        <dl class="ak-dl"><dt>{{t:الخدمة|Service}}</dt><dd>{{t:زيارة ميدانية لغرفة القراءة|Site visit to the reading room}}</dd><dt>{{t:الموعد|When}}</dt><dd>{{t:الخميس 18 مارس 2027، 10:00 ص|Thu 18 Mar 2027, 10:00 AM}}</dd><dt>{{t:المكان|Where}}</dt><dd>{{t:المبنى الرئيسي، الطابق الثاني|Main building, second floor}}</dd><dt>{{t:المدة|Length}}</dt><dd>{{t:ساعتان تقريبًا|About two hours}}</dd></dl>
        <p><a class="ak-link" data-standalone href="#">{{t:شروط الزيارات|Visit terms}}</a></p>
        <p>{{t:يمكنك تغيير الموعد أو إلغاؤه مجانًا حتى 24 ساعة قبل الزيارة.|You can move or cancel the visit free of charge up to 24 hours before it.}}</p>
        <p>{{t:بعد ذلك تُحتسب رسوم الزيارة كاملة، ويصلك الإيصال بالبريد فور الدفع.|After that the full visit fee applies. The receipt arrives by email as soon as you pay.}}</p>
      </div>
      <div class="ak-actionbar" role="group" aria-label="{{t:المبلغ والتأكيد|Amount and confirmation}}">
        <div class="ak-actionbar__info" aria-live="polite" aria-atomic="true"><p class="ak-actionbar__label caption">{{t:تدفع الآن|To pay now}}</p><p class="ak-actionbar__value heading-sm"><bdi>{{money:450.00}}</bdi></p></div>
        <div class="ak-actionbar__actions"><button type="button" class="ak-btn" data-variant="primary">{{t:تأكيد الزيارة|Confirm visit}}</button></div>
      </div>
    </div></div>
  </div>
</div></div>
<div class="pv-phone" data-ak-platform="app"><div class="ak-scaffold">
  <header class="ak-apphead"><h3 class="ak-apphead__title heading-md">{{t:ملخص الطلب|Request summary}}</h3></header>
  <div class="ak-scaffold__body body-md">
    <div class="ak-actionlayout"><div class="ak-actionlayout__grid">
      <div class="ak-actionlayout__main"><p>{{t:ملفان مرفقان، وسيصل الرد خلال يومَي عمل.|Two files attached. The reply arrives within two working days.}}</p><p>{{t:اختر يوم الزيارة أولًا لتظهر الرسوم.|Choose a visit day first to see the fee.}}</p></div>
      <div class="ak-actionbar" role="group" aria-label="{{t:حالة الطلب والإرسال|Request status and sending}}">
        <div class="ak-actionbar__info"><p class="ak-actionbar__label caption">{{t:المسودة|Draft}}</p><p class="ak-actionbar__value heading-sm">{{t:حُفظت 10:42 ص|Saved 10:42 AM}}</p></div>
        <div class="ak-actionbar__actions"><button type="button" class="ak-btn" data-variant="primary" aria-disabled="true" aria-describedby="{{id:why}}">{{t:إرسال الطلب|Send request}}</button></div>
        <p class="ak-actionbar__note caption" id="{{id:why}}">{{t:لإرسال الطلب اختر يوم الزيارة.|To send the request, choose a visit day.}}</p>
      </div>
    </div></div>
  </div>
</div></div>
</div>
<p class="pv-label">{{t:في العمود العريض: لوحة جانبية|In a wide column: a side panel}}</p>
<div class="ak-actionlayout" data-ak-component="StickyActionBar" data-ak-variant="side"><div class="ak-actionlayout__grid">
  <div class="ak-actionlayout__main body-md"><h3 class="heading-md">{{t:طباعة التقرير السنوي|Annual report printing}}</h3><p>{{t:80 نسخة بتجليد حلزوني، تُسلَّم في مكتب المشروع.|80 copies, spiral bound, delivered to the project office.}}</p><p>{{t:نرسل نسخة تجريبية للمراجعة قبل الطباعة النهائية.|We send a proof for review before the final print.}}</p></div>
  <div class="ak-actionbar" role="group" aria-label="{{t:المبلغ وأمر الطباعة|Amount and print order}}">
    <div class="ak-actionbar__info"><p class="ak-actionbar__label caption">{{t:الإجمالي شاملًا الضريبة|Total including tax}}</p><p class="ak-actionbar__value heading-md"><bdi>{{money:1280.00}}</bdi></p></div>
    <div class="ak-actionbar__actions"><button type="button" class="ak-btn" data-variant="primary">{{t:إرسال أمر الطباعة|Send print order}}</button><button type="button" class="ak-btn" data-variant="ghost">{{t:حفظ كمسودة|Save draft}}</button></div>
    <p class="ak-actionbar__note caption">{{t:لا يُخصم أي مبلغ قبل موافقتك على النسخة التجريبية.|Nothing is charged before you approve the proof.}}</p>
  </div>
</div></div>
<p class="pv-label">{{t:أثناء حساب المبلغ|While the total is calculated}}</p>
<div class="ak-actionbar" role="group" aria-label="{{t:حساب المبلغ|Calculating the total}}" data-ak-component="StickyActionBar" data-ak-variant="loading">
  <div class="ak-actionbar__info" aria-busy="true"><p class="ak-actionbar__label caption">{{t:جارٍ حساب المبلغ|Calculating the total}}</p><p class="ak-actionbar__value heading-sm"><span class="ak-skeleton" aria-hidden="true"></span></p></div>
  <div class="ak-actionbar__actions"><button type="button" class="ak-btn" data-variant="primary" aria-disabled="true">{{t:تأكيد الزيارة|Confirm visit}}</button></div>
</div>
<!--/PANEL-->
