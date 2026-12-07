<!-- @dsCard group="Forms" height=496 subtitle="Radio group in a fieldset: selected, with hints, invalid, disabled option" -->
<!--PANEL-->
<p class="pv-title overline">{{t:اختيار واحد|Radio}}</p>
<fieldset class="ak-fieldset" role="radiogroup" data-ak-component="Radio" data-ak-variant="group">
  <legend class="label">{{t:طريقة الدفع|Payment method}}</legend>
  <label class="ak-check body-md"><input type="radio" name="{{id:pay}}" checked><span class="ak-check__text"><span>{{t:بطاقة بنكية|Bank card}}</span><span class="ak-check__hint caption">{{t:بطاقات الخصم والائتمان المحلية والدولية|Local and international debit and credit cards}}</span></span></label>
  <label class="ak-check body-md"><input type="radio" name="{{id:pay}}"><span class="ak-check__text"><span>{{t:محفظة إلكترونية|Mobile wallet}}</span><span class="ak-check__hint caption">{{t:يصلك رمز تأكيد على جوالك|You'll get a confirmation code by SMS}}</span></span></label>
  <label class="ak-check body-md"><input type="radio" name="{{id:pay}}" disabled aria-describedby="{{id:ch}}"><span class="ak-check__text"><span>{{t:الدفع عند الحضور|Pay at the venue}}</span><span class="ak-check__hint caption" id="{{id:ch}}">{{t:غير متاح للحجوزات فوق 50,000 ج.م.|Not available above EGP 50,000}}</span></span></label>
</fieldset>
<fieldset class="ak-fieldset" role="radiogroup" aria-invalid="true" aria-describedby="{{id:se}}" data-ak-component="Radio" data-ak-variant="invalid">
  <legend class="label">{{t:مستوى الجلوس|Seating}}</legend>
  <label class="ak-check body-md"><input type="radio" name="{{id:seat}}" aria-invalid="true"><span>{{t:موائد مستديرة|Round tables}}</span></label>
  <label class="ak-check body-md"><input type="radio" name="{{id:seat}}" aria-invalid="true"><span>{{t:صفوف مسرح|Theatre rows}}</span></label>
  <p class="ak-field__error caption" id="{{id:se}}">{{icon:alert-octagon}}<span>{{t:اختر ترتيب الجلوس لنحسب السعة|Choose a seating layout so we can check capacity}}</span></p>
</fieldset>
<!--/PANEL-->
