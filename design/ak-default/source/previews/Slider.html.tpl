<!-- @dsCard group="Forms" height=334 subtitle="Single value and range (two native thumbs); value always shown as text; typed alternative for exact numbers" -->
<!--PANEL-->
<p class="pv-title overline">{{t:شريط تمرير|Slider}}</p>
<div class="ak-slider" data-ak-component="Slider" data-ak-variant="single" data-ak-unit="days-before" data-from="0" data-to="60">
  <div class="ak-slider__head"><label class="label" for="{{id:a}}">{{t:التذكير قبل تاريخ الاستحقاق|Reminder before the due date}}</label><output class="ak-slider__value body-sm" for="{{id:a}}">{{t:قبل 15 يومًا|15 days before}}</output></div>
  <div class="ak-slider__track"><span class="ak-slider__rail"></span><span class="ak-slider__fill"></span><input id="{{id:a}}" type="range" min="0" max="25" step="1" value="15" aria-valuetext="{{t:قبل 15 يومًا|15 days before}}"></div>
  <div class="ak-slider__scale caption"><span>0</span><span>{{t:25 يومًا|25 days}}</span></div>
</div>
<fieldset class="ak-slider ak-fieldset" data-ak-component="Slider" data-ak-variant="range" data-from="25" data-to="60" aria-labelledby="{{id:bg}}">
  <div class="ak-slider__head"><span class="label" id="{{id:bg}}">{{t:الميزانية|Budget}}</span><output class="ak-slider__value body-sm">{{t:250 – 600 ¤|¤250 – 600}}</output></div>
  <div class="ak-slider__track"><span class="ak-slider__rail"></span><span class="ak-slider__fill"></span><input type="range" min="0" max="1000" step="50" value="250" aria-label="{{t:الحد الأدنى|Minimum}}" aria-valuetext="{{t:{{money:250}}|{{money:250}}}}"><input type="range" min="0" max="1000" step="50" value="600" aria-label="{{t:الحد الأقصى|Maximum}}" aria-valuetext="{{t:{{money:600}}|{{money:600}}}}"></div>
  <div class="ak-slider__scale caption"><span>0</span><span>1,000</span></div>
  <div class="ak-slider__typed">
    <div class="ak-field"><label class="ak-field__label label" for="{{id:mn}}">{{t:الحد الأدنى (¤)|Minimum (¤)}}</label><div class="ak-control"><input id="{{id:mn}}" type="text" inputmode="numeric" dir="ltr" autocomplete="off" value="250" data-ak-slider-typed="0"></div><p class="ak-field__error caption" id="{{id:mne}}" hidden>{{icon:alert-octagon}}<span data-ak-msg="number">{{t:أدخل رقمًا، مثل 250|Enter a number, for example 250}}</span><span data-ak-msg="range" hidden>{{t:أدخل قيمة من 0 إلى 1,000|Enter a value from 0 to 1,000}}</span><span data-ak-msg="step" hidden>{{t:أدخل قيمة من مضاعفات 50|Enter a multiple of 50}}</span><span data-ak-msg="order" hidden>{{t:أدخل حدًا أدنى لا يتجاوز الحد الأقصى|Enter a minimum that is not above the maximum}}</span></p></div>
    <div class="ak-field"><label class="ak-field__label label" for="{{id:mx}}">{{t:الحد الأقصى (¤)|Maximum (¤)}}</label><div class="ak-control"><input id="{{id:mx}}" type="text" inputmode="numeric" dir="ltr" autocomplete="off" value="600" data-ak-slider-typed="1"></div><p class="ak-field__error caption" id="{{id:mxe}}" hidden>{{icon:alert-octagon}}<span data-ak-msg="number">{{t:أدخل رقمًا، مثل 600|Enter a number, for example 600}}</span><span data-ak-msg="range" hidden>{{t:أدخل قيمة من 0 إلى 1,000|Enter a value from 0 to 1,000}}</span><span data-ak-msg="step" hidden>{{t:أدخل قيمة من مضاعفات 50|Enter a multiple of 50}}</span><span data-ak-msg="order" hidden>{{t:أدخل حدًا أقصى لا يقل عن الحد الأدنى|Enter a maximum that is not below the minimum}}</span></p></div>
  </div>
</fieldset>
<!--/PANEL-->
<script>
/* Component behaviour (D-10 round-3 review fixes, DD3-02; round-4 review fixes, DD4-01/DD4-03/DT4-02; round-5 review fixes, DD5-02…DD5-05): the
   filled part follows the thumbs; the typed fields and the thumbs stay in step (thumb values are snapped to the step).
   Typed fields: Arabic-Indic (٠–٩) and Persian (۰–۹) digits are read as 0–9, the Arabic decimal separator (٫) and a point as decimals,
   thousands separators (, ٬) are ignored; anything else, a value outside the range, a value off the step (never rounded) or a minimum above
   the maximum is a field error (aria-invalid, the message in aria-describedby) and leaves the thumbs where they are: typed text never
   becomes 0 or the minimum.
   Range track: a tap moves the nearer thumb and the pointer keeps dragging it (pointer capture); the tap keeps focus on that thumb. When the
   two thumb hit boxes overlap (equal or close values), the thumbs stop taking pointer events: a tap beside them moves the thumb on that side
   and focuses it; on them, the first movement picks the thumb (lower values move the minimum, higher values the maximum) and a tap without
   movement focuses the thumb on the tapped side, so neither thumb is ever stuck under the other on touch. */
document.querySelectorAll('.ak-slider[data-from]').forEach(function (s) { s.style.setProperty('--ak-slider-from', s.dataset.from + '%'); s.style.setProperty('--ak-slider-to', s.dataset.to + '%'); });
var akNum = function (raw) { var t = String(raw).trim().replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }).replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
  .replace(/[٫]/g, '.').replace(/[,٬   ]/g, ''); return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; };
document.querySelectorAll('.ak-slider__track').forEach(function (t) {
  var s = t.closest('.ak-slider'), ins = [].slice.call(t.querySelectorAll('input[type=range]')), typed = [].slice.call(s.querySelectorAll('[data-ak-slider-typed]'));
  var pct = function (i) { return (i.value - i.min) / (i.max - i.min) * 100; };
  var px = function (n) { return parseFloat(getComputedStyle(s).getPropertyValue(n)) || 0; };
  // thumb hit boxes overlap when their centres are closer than one box (the box is max(thumb, pointer target, --ak-hit), as in the CSS; centres travel width - box)
  var overlap = function () { var box = Math.max(px('--size-slider-thumb'), px('--size-target-pointer'), px('--ak-hit')), w = t.getBoundingClientRect().width;
    return Math.abs(pct(ins[1]) - pct(ins[0])) / 100 * Math.max(0, w - box) < box; };
  var fmt = function (i) { return Number(i.value).toLocaleString('en'); };
  // a value with a counted noun is a whole phrase per plural form (glossary rule 4), never a number swapped inside a fixed text (1.0.1, K06-M-01)
  var host = s.closest('[lang]'), ar = !!host && host.lang.slice(0, 2) === 'ar';
  var DAYS = ar ? { zero: 'في يوم الاستحقاق', one: 'قبل يوم واحد', two: 'قبل يومين', few: 'قبل # أيام', many: 'قبل # يومًا', other: 'قبل # يوم' } : { zero: 'On the due date', one: '1 day before', other: '# days before' };
  var phrase = function (i) { var v = Number(i.value); return DAYS[v === 0 ? 'zero' : new Intl.PluralRules(ar ? 'ar' : 'en').select(v)].replace('#', fmt(i)); };
  var sync = function () {
    var days = s.dataset.akUnit === 'days-before';
    if (ins.length > 1) { s.style.setProperty('--ak-slider-from', pct(ins[0]) + '%'); s.style.setProperty('--ak-slider-to', pct(ins[1]) + '%'); s.toggleAttribute('data-ak-thumbs-met', overlap()); } else { s.style.setProperty('--ak-slider-from', '0%'); s.style.setProperty('--ak-slider-to', pct(ins[0]) + '%'); }
    ins.forEach(function (i, k) { i.setAttribute('aria-valuetext', days ? phrase(i) : i.getAttribute('aria-valuetext').replace(/\d[\d,]*/, fmt(i))); if (typed[k] && typed[k].getAttribute('aria-invalid') !== 'true') typed[k].value = i.value; });
    var out = s.querySelector('output'), n = 0; if (out) out.textContent = days ? phrase(ins[0]) : out.textContent.replace(/\d[\d,]*/g, function (m) { var i = ins[n++]; return i ? fmt(i) : m; });
  };
  var snap = function (i, v) { var st = Number(i.step) || 1; return Math.min(Number(i.max), Math.max(Number(i.min), Math.round(v / st) * st)); };
  var put = function (i, v) { var k = ins.indexOf(i); v = snap(i, v);
    if (ins.length > 1) v = k === 0 ? Math.min(v, Number(ins[1].value)) : Math.max(v, Number(ins[0].value)); i.value = v; sync(); };
  var error = function (f, why) { var e = document.getElementById(f.dataset.akErr); f.closest('.ak-control').toggleAttribute('data-invalid', !!why);
    if (why) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', e.id); [].forEach.call(e.querySelectorAll('[data-ak-msg]'), function (m) { m.hidden = m.dataset.akMsg !== why; }); e.hidden = false; }
    else { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); e.hidden = true; } };
  // a typed value is checked as a whole; after any valid change the other field is checked again, so its error clears (and its value applies) or stays (DT5-02)
  var check = function (k) { var f = typed[k], v = akNum(f.value), i = ins[k];
    if (isNaN(v)) return ['number'];
    if (v < Number(i.min) || v > Number(i.max)) return ['range'];
    var st = Number(i.step) || 1, q = (v - Number(i.min)) / st; if (Math.abs(q - Math.round(q)) > 1e-9) return ['step']; // off the step: an error, never rounded (DD5-04)
    var w = snap(i, v); if (ins.length > 1 && (k === 0 ? w > Number(ins[1].value) : w < Number(ins[0].value))) return ['order'];
    return ['', w]; };
  var apply = function (k) { var r = check(k); error(typed[k], r[0]); if (r[0]) return false; put(ins[k], r[1]); return true; };
  var recheck = function (k) { var o = typed[1 - k]; if (ins.length > 1 && o && o.getAttribute('aria-invalid') === 'true') apply(1 - k); };
  typed.forEach(function (f, k) { f.dataset.akErr = f.closest('.ak-field').querySelector('.ak-field__error').id;
    f.addEventListener('change', function () { if (apply(k)) recheck(k); }); });
  ins.forEach(function (i, k) { i.addEventListener('input', function () { if (typed[k]) error(typed[k], ''); put(i, Number(i.value)); recheck(k); }); }); // moving a thumb replaces a wrong typed value
  if (ins.length > 1) { var drag = null, x0 = 0;
    var at = function (e) { var r = t.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; if (getComputedStyle(t).direction === 'rtl') f = 1 - f;
      return Number(ins[0].min) + Math.min(1, Math.max(0, f)) * (Number(ins[0].max) - Number(ins[0].min)); };
    var side = null;
    t.addEventListener('pointerdown', function (e) { sync(); if (e.target.tagName === 'INPUT' && !s.hasAttribute('data-ak-thumbs-met')) return; // a thumb drags itself
      e.preventDefault(); t.setPointerCapture(e.pointerId); x0 = e.clientX; var v = at(e), lo = Number(ins[0].value), hi = Number(ins[1].value);
      if (s.hasAttribute('data-ak-thumbs-met')) { var st = Number(ins[0].step) || 1;
        if (v < lo - st / 2) { drag = ins[0]; put(drag, v); drag.focus(); return; } // beside the overlapping thumbs: the thumb on that side (DD5-03)
        if (v > hi + st / 2) { drag = ins[1]; put(drag, v); drag.focus(); return; }
        drag = 'pending'; side = v <= (lo + hi) / 2 ? ins[0] : ins[1]; return; }
      drag = Math.abs(v - ins[0].value) <= Math.abs(v - ins[1].value) ? ins[0] : ins[1]; put(drag, v); drag.focus(); });
    t.addEventListener('pointermove', function (e) { if (!drag) return;
      if (drag === 'pending') { if (Math.abs(e.clientX - x0) < 4) return; var down = (e.clientX < x0) !== (getComputedStyle(t).direction === 'rtl'); drag = down ? ins[0] : ins[1]; drag.focus(); }
      put(drag, at(e)); });
    var stop = function () { if (drag === 'pending' && side) side.focus(); drag = null; side = null; }; t.addEventListener('pointerup', stop); t.addEventListener('pointercancel', function () { drag = null; side = null; });
    addEventListener('resize', sync); }
});
</script>
