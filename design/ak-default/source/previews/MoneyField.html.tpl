<!-- @dsCard group="Forms" height=680 subtitle="An amount with its currency: grouped while reading, plain digits while typing, limits with a message, currency choice, read-only and calculated" -->
<!--PANEL-->
<p class="pv-title overline">{{t:حقل المبلغ|Money field}}</p>
<div class="ak-field" data-ak-component="MoneyField" data-ak-variant="default">
  <label class="ak-field__label label" for="{{id:a}}">{{t:قيمة الدفعة|Payment amount}}</label>
  <div class="ak-control ak-money"><input id="{{id:a}}" type="text" inputmode="decimal" dir="ltr" autocomplete="off" value="1,250.00" data-ak-money data-min="10" data-max="5000" data-currency-name="{{t:وحدة من العملة النموذجية|sample currency units}}" aria-describedby="{{id:af}} {{id:ah}}"><span class="ak-money__currency ak-control__affix" aria-hidden="true">¤</span></div>
  <span class="ak-sr-only" id="{{id:af}}" data-ak-money-full>{{t:1,250.00 وحدة من العملة النموذجية|1,250.00 sample currency units}}</span>
  <p class="ak-field__hint caption" id="{{id:ah}}">{{t:بين 10 و5,000|Between 10 and 5,000}}</p>
  <p class="ak-field__error caption" hidden data-ak-money-error>{{icon:alert-octagon}}<span>{{t:أدخل مبلغًا بين 10 و5,000|Enter an amount between 10 and 5,000}}</span></p>
</div>
<div class="ak-field" data-ak-component="MoneyField" data-ak-variant="invalid">
  <label class="ak-field__label label" for="{{id:b}}">{{t:الدفعة الأولى|First payment}}</label>
  <div class="ak-control ak-money" data-invalid><input id="{{id:b}}" type="text" inputmode="decimal" dir="ltr" value="5.00" aria-invalid="true" aria-describedby="{{id:be}}"><span class="ak-money__currency ak-control__affix" aria-hidden="true">¤</span></div>
  <p class="ak-field__error caption" id="{{id:be}}">{{icon:alert-octagon}}<span>{{t:أقل دفعة أولى 10. أدخل مبلغًا أكبر.|The smallest first payment is 10. Enter a larger amount.}}</span></p>
</div>
<div class="ak-field" data-ak-component="MoneyField" data-ak-variant="currency-choice">
  <label class="ak-field__label label" for="{{id:c}}">{{t:الميزانية|Budget}}</label>
  <div class="ak-control ak-money"><input id="{{id:c}}" type="text" inputmode="decimal" dir="ltr" value="12,000.00" data-ak-money data-currency-name="{{t:وحدة من العملة المختارة|units of the chosen currency}}" aria-describedby="{{id:cf}}"><select class="ak-money__currency ak-money__select" aria-label="{{t:العملة|Currency}}"><option>XXX</option><option>XTS</option></select></div>
  <span class="ak-sr-only" id="{{id:cf}}" data-ak-money-full>{{t:12,000.00 وحدة من العملة المختارة|12,000.00 units of the chosen currency}}</span>
</div>
<div class="ak-field" data-ak-component="MoneyField" data-ak-variant="calculated">
  <label class="ak-field__label label" for="{{id:d}}">{{t:الإجمالي المحسوب|Calculated total}}</label>
  <div class="ak-control ak-money" data-readonly><input id="{{id:d}}" type="text" dir="ltr" readonly value="1,450.00" aria-describedby="{{id:dh}}"><span class="ak-money__currency ak-control__affix" aria-hidden="true">¤</span></div>
  <p class="ak-field__hint caption" id="{{id:dh}}">{{t:يُحسب من الدفعة والخدمات الإضافية|Calculated from the payment and the extra services}}</p>
</div>
<script>
/* Money field behaviour. While the field has focus it holds plain digits; on leaving it the amount is grouped with two decimals.
   Arabic-Indic (٠–٩) and Persian (۰–۹) digits, typed or pasted, become 0–9, ٫ becomes the decimal point and group marks are dropped.
   An amount outside data-min or data-max marks the field and shows its message. It does not round, convert currencies or store anything. */
document.querySelectorAll('input[data-ak-money]:not([data-ready])').forEach(function (input) {
  input.setAttribute('data-ready', '');
  var field = input.closest('.ak-field'), full = field.querySelector('[data-ak-money-full]'), error = field.querySelector('[data-ak-money-error]'), box = input.closest('.ak-control');
  var plain = function (s) { return String(s).replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }).replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
    .replace(/٫/g, '.').replace(/[^0-9.]/g, ''); };
  var amount = function () { var t = plain(input.value); return /^\d+(\.\d*)?$|^\.\d+$/.test(t) ? Number(t) : NaN; };
  // Without the grouping the caret would jump to the end; the whole amount is selected instead, so typing replaces it.
  input.addEventListener('focus', function () { var v = plain(input.value); if (v !== input.value) { input.value = v; input.select(); } });
  input.addEventListener('input', function () { var clean = plain(input.value); if (clean !== input.value) input.value = clean; });
  input.addEventListener('blur', function () {
    var empty = !plain(input.value), n = amount();
    var bad = !empty && (isNaN(n) || (input.dataset.min !== undefined && n < Number(input.dataset.min)) || (input.dataset.max !== undefined && n > Number(input.dataset.max)));
    if (!isNaN(n)) input.value = n.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (full) full.textContent = empty || isNaN(n) ? '' : input.value + ' ' + input.dataset.currencyName;
    if (!error) return;
    error.hidden = !bad; box.toggleAttribute('data-invalid', bad);
    if (bad) { input.setAttribute('aria-invalid', 'true'); error.id = input.id + '-error'; input.setAttribute('aria-errormessage', error.id); }
    else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-errormessage'); }
  });
});
</script>
<!--/PANEL-->
