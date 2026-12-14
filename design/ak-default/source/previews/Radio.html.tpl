<!-- @dsCard group="Forms" height=496 subtitle="Radio group in a fieldset: selected, with hints, invalid, disabled option" -->
<!--PANEL-->
<p class="pv-title overline">{{t:اختيار واحد|Radio}}</p>
<fieldset class="ak-fieldset" role="radiogroup" data-ak-component="Radio" data-ak-variant="group">
  <legend class="label">{{t:طريقة الدفع|Payment method}}</legend>
  <label class="ak-check body-md"><input type="radio" name="{{id:pay}}" checked><span class="ak-check__text"><span>{{t:بطاقة بنكية|Bank card}}</span><span class="ak-check__hint caption">{{t:بطاقات الخصم والائتمان المحلية والدولية|Local and international debit and credit cards}}</span></span></label>
  <label class="ak-check body-md"><input type="radio" name="{{id:pay}}"><span class="ak-check__text"><span>{{t:محفظة إلكترونية|Mobile wallet}}</span><span class="ak-check__hint caption">{{t:يصلك رمز تأكيد على جوالك|You'll get a confirmation code by SMS}}</span></span></label>
  <label class="ak-check body-md"><input type="radio" name="{{id:pay}}" disabled aria-describedby="{{id:ch}}"><span class="ak-check__text"><span>{{t:الدفع بفاتورة|Pay by invoice}}</span><span class="ak-check__hint caption" id="{{id:ch}}">{{t:غير متاح للطلبات فوق {{money:50000}}|Not available above {{money:50000}}}}</span></span></label>
</fieldset>
<fieldset class="ak-fieldset" role="radiogroup" aria-invalid="true" aria-describedby="{{id:se}}" data-ak-component="Radio" data-ak-variant="invalid">
  <legend class="label">{{t:حجم الفريق|Team size}}</legend>
  <label class="ak-check body-md"><input type="radio" name="{{id:seat}}" aria-invalid="true"><span>{{t:فريق صغير|Small team}}</span></label>
  <label class="ak-check body-md"><input type="radio" name="{{id:seat}}" aria-invalid="true"><span>{{t:فريق كبير|Large team}}</span></label>
  <p class="ak-field__error caption" id="{{id:se}}">{{icon:alert-octagon}}<span>{{t:اختر حجم الفريق لنحسب السعة|Choose a team size so we can check capacity}}</span></p>
</fieldset>
<!--/PANEL-->
