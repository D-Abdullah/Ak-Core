<!-- @dsCard group="Forms" height=680 subtitle="An amount with its currency: grouped while reading, plain digits while typing, limits with a message, currency choice, read-only and calculated" -->
<!--PANEL-->
<p class="pv-title overline">{{t:حقل المبلغ|Money field}}</p>
<div class="ak-field" data-ak-component="MoneyField" data-ak-variant="default">
  <label class="ak-field__label label" for="{{id:a}}">{{t:قيمة الدفعة|Payment amount}}</label>
  <div class="ak-control ak-money"><input id="{{id:a}}" type="text" inputmode="decimal" dir="ltr" autocomplete="off" value="1,250.00" data-ak-money data-min="10" data-max="5000" data-currency-name="{{t:وحدة من العملة النموذجية|sample currency units}}" aria-describedby="{{id:af}} {{id:ah}}"><span class="ak-money__currency ak-control__affix" aria-hidden="true">¤</span></div>
  <span class="ak-sr-only" id="{{id:af}}" data-ak-money-full>{{t:1,250.00 وحدة من العملة النموذجية|1,250.00 sample currency units}}</span>
  <p class="ak-field__hint caption" id="{{id:ah}}">{{t:بين 10 و5,000|Between 10 and 5,000}}</p>
  <p class="ak-field__error caption" hidden data-ak-money-error data-ak-money-limit="{{t:أدخل مبلغًا بين 10 و5,000|Enter an amount between 10 and 5,000}}" data-ak-money-format="{{t:اكتب المبلغ بالأرقام، وافصل الكسر العشري بنقطة (منزلتان على الأكثر)، مثل 1250.50|Write the amount in digits with a point before the decimals (two at most), like 1250.50}}">{{icon:alert-octagon}}<span>{{t:أدخل مبلغًا بين 10 و5,000|Enter an amount between 10 and 5,000}}</span></p>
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
  <p class="ak-field__error caption" hidden data-ak-money-error data-ak-money-limit="{{t:أدخل مبلغًا ضمن الحدود المسموحة|Enter an amount within the allowed limits}}" data-ak-money-format="{{t:اكتب المبلغ بالأرقام، وافصل الكسر العشري بنقطة (منزلتان على الأكثر)، مثل 1250.50|Write the amount in digits with a point before the decimals (two at most), like 1250.50}}">{{icon:alert-octagon}}<span>{{t:أدخل مبلغًا ضمن الحدود المسموحة|Enter an amount within the allowed limits}}</span></p>
</div>
<div class="ak-field" data-ak-component="MoneyField" data-ak-variant="calculated">
  <label class="ak-field__label label" for="{{id:d}}">{{t:الإجمالي المحسوب|Calculated total}}</label>
  <div class="ak-control ak-money" data-readonly><input id="{{id:d}}" type="text" dir="ltr" readonly value="1,450.00" aria-describedby="{{id:dh}}"><span class="ak-money__currency ak-control__affix" aria-hidden="true">¤</span></div>
  <p class="ak-field__hint caption" id="{{id:dh}}">{{t:يُحسب من الدفعة والخدمات الإضافية|Calculated from the payment and the extra services}}</p>
</div>
<script>
/* Money field behaviour. An amount is never changed in silence: what the field cannot read stays as typed, is marked invalid and says how to write it.
   What it reads (spaces around it are ignored):
     amount  = whole [ point [ digits ] ] | point digits
     whole   = digits | group of three: 1 to 3 digits not starting with 0, then (mark, 3 digits) once or more, with the same mark throughout
     digits  = 0-9, Arabic-Indic (٠–٩) or Persian (۰–۹)
     point   = "." or "٫"
     mark    = "," or "٬" or a space
   There is no sign, exponent, letter or currency sign. data-decimals says how many places the currency has (2 when it is not set; 0 and 3 work);
   more places are an error, never a rounding, and fewer are filled with zeros. data-min and data-max are plain numbers such as 10 or 0.5.
   Grouping, filling and comparing work on the text, so a long amount keeps every digit. It does not convert currencies or store anything,
   and it does not check a form that is sent with Enter before the field is left: the server checks every amount. */
document.querySelectorAll('input[data-ak-money]:not([data-ready])').forEach(function (input, n) {
  input.setAttribute('data-ready', '');
  var field = input.closest('.ak-field') || input.parentElement, full = field.querySelector('[data-ak-money-full]'), error = field.querySelector('[data-ak-money-error]'), box = input.closest('.ak-control');
  var GROUPED = /^([1-9]\d{0,2}([,٬ \u00a0\u2009\u202f])\d{3}(?:\2\d{3})*|\d*)(?:\.(\d*))?$/;
  // Both functions change each character on its own (one stays one or goes), so the caret keeps its place. Direction marks are invisible and carry no value.
  var ascii = function (s) { return s.replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
    .replace(/[\u06f0-\u06f9]/g, function (d) { return String(d.charCodeAt(0) - 0x06f0); }).replace(/\u066b/g, '.'); };
  var ungroup = function (s) { return s.replace(/[,٬ \u00a0\u2009\u202f]/g, ''); };
  var rewrite = function (change) {
    var v = input.value, next = change(v); if (next === v) return;
    var from = input.selectionStart, to = input.selectionEnd, direction = input.selectionDirection;
    input.value = next;
    if (document.activeElement === input) input.setSelectionRange(change(v.slice(0, from)).length, change(v.slice(0, to)).length, direction);
  };
  var places = function () { return /^\d$/.test(input.dataset.decimals) ? Number(input.dataset.decimals) : 2; };
  // the amount in a text, as its whole digits and its places; null when the text is not an amount
  var read = function (s) {
    var m = GROUPED.exec(ascii(s).trim());
    if (!m || !(m[1] + (m[3] || '')) || (m[3] || '').length > places()) return null;
    return { whole: ungroup(m[1]).replace(/^0+(?=\d)/, '') || '0', part: m[3] || '' };
  };
  var write = function (a) { return a.whole.replace(/\B(?=(\d{3})+$)/g, ',') + (places() ? '.' + a.part.padEnd(places(), '0') : ''); };
  // Below, equal to or above a limit (-1, 0, 1), compared digit by digit: a long amount does not fit in a JavaScript number.
  var against = function (a, limit) {
    var m = /^(\d+)(?:\.(\d+))?$/.exec(limit); if (!m) { console.warn('Money field: the limit "' + limit + '" is not a plain number'); return 0; }
    var whole = m[1].replace(/^0+(?=\d)/, ''), wide = Math.max(a.whole.length, whole.length), deep = Math.max(a.part.length, (m[2] || '').length);
    var x = a.whole.padStart(wide, '0') + a.part.padEnd(deep, '0'), y = whole.padStart(wide, '0') + (m[2] || '').padEnd(deep, '0');
    return x < y ? -1 : x > y ? 1 : 0;
  };
  // kind: null (fine), 'limit' or 'format'
  var show = function (kind) {
    if (box) box.toggleAttribute('data-invalid', !!kind);
    if (kind) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    if (!error) return;
    error.hidden = !kind;
    error.id = error.id || (input.id || 'ak-money-' + n) + '-error';
    var ids = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (id) { return id && id !== error.id; });
    if (kind) {
      var text = error.getAttribute('data-ak-money-' + kind), span = error.querySelector('span') || error; if (text) span.textContent = text;
      ids.push(error.id); input.setAttribute('aria-errormessage', error.id);
    } else input.removeAttribute('aria-errormessage');
    if (ids.length) input.setAttribute('aria-describedby', ids.join(' ')); else input.removeAttribute('aria-describedby');
  };
  // Without the grouping the caret would jump to the end; the whole amount is selected instead, so typing replaces it.
  input.addEventListener('focus', function () { if (!read(input.value)) return; var v = ungroup(ascii(input.value)); if (v !== input.value) { input.value = v; input.select(); } });
  input.addEventListener('input', function (e) {
    if (e.isComposing) return; // an input method is still building the character
    rewrite(ascii);
    // A pasted or dropped amount that reads well is shown plain, like a typed one. Typed group marks stay, the next digits are still to come.
    var chunk = e.inputType === 'insertFromPaste' || e.inputType === 'insertFromDrop' || (e.inputType === 'insertText' && e.data && e.data.length > 1);
    if (chunk && read(input.value)) rewrite(ungroup);
  });
  input.addEventListener('compositionend', function () { rewrite(ascii); });
  input.addEventListener('blur', function () {
    rewrite(ascii);
    var amount = read(input.value), kind = amount || !input.value.trim() ? null : 'format';
    if (amount) {
      input.value = write(amount);
      if ((input.dataset.min !== undefined && against(amount, input.dataset.min) < 0) || (input.dataset.max !== undefined && against(amount, input.dataset.max) > 0)) kind = 'limit';
    }
    if (full) full.textContent = amount ? input.value + ' ' + (input.dataset.currencyName || '') : '';
    show(kind);
  });
});
</script>
<!--/PANEL-->
