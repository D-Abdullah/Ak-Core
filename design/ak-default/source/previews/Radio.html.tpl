<!-- @dsCard group="Forms" height=496 subtitle="Radio group in a fieldset: selected, with hints, invalid, disabled option" -->
<!--PANEL-->
<p class="pv-title overline">{{t:اختيار واحد|Radio}}</p>
<fieldset class="ak-fieldset" role="radiogroup" data-ak-component="Radio" data-ak-variant="group">
  <legend class="label">{{t:قناة الرد|Reply channel}}</legend>
  <label class="ak-check body-md"><input type="radio" name="{{id:reply}}" checked><span class="ak-check__text"><span>{{t:البريد الإلكتروني|Email}}</span><span class="ak-check__hint caption">{{t:تصلك الردود والتذكيرات على بريدك|Replies and reminders go to your inbox}}</span></span></label>
  <label class="ak-check body-md"><input type="radio" name="{{id:reply}}"><span class="ak-check__text"><span>{{t:رسالة نصية|Text message}}</span><span class="ak-check__hint caption">{{t:تصلك رسالة قصيرة فيها رابط الطلب|You'll get a short message with a link to the request}}</span></span></label>
  <label class="ak-check body-md"><input type="radio" name="{{id:reply}}" disabled aria-describedby="{{id:ch}}"><span class="ak-check__text"><span>{{t:مكالمة هاتفية|Phone call}}</span><span class="ak-check__hint caption" id="{{id:ch}}">{{t:غير متاحة خارج ساعات العمل|Not available outside working hours}}</span></span></label>
</fieldset>
<fieldset class="ak-fieldset" role="radiogroup" aria-invalid="true" aria-describedby="{{id:se}}" data-ak-component="Radio" data-ak-variant="invalid">
  <legend class="label">{{t:الأولوية|Priority}}</legend>
  <label class="ak-check body-md"><input type="radio" name="{{id:prio}}" aria-invalid="true"><span>{{t:عادية|Normal}}</span></label>
  <label class="ak-check body-md"><input type="radio" name="{{id:prio}}" aria-invalid="true"><span>{{t:عاجلة|Urgent}}</span></label>
  <p class="ak-field__error caption" id="{{id:se}}">{{icon:alert-octagon}}<span>{{t:اختر الأولوية لنخطط للمراجعة|Choose a priority so we can plan the review}}</span></p>
</fieldset>
<!--/PANEL-->
