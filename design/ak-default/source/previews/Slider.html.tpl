<!-- @dsCard group="Forms" height=334 subtitle="Single value and range (two native thumbs); value always shown as text; typed alternative for exact numbers" -->
<!--PANEL-->
<p class="pv-title overline">{{t:شريط تمرير|Slider}}</p>
<div class="ak-slider" data-ak-component="Slider" data-ak-variant="single" data-from="0" data-to="60">
  <div class="ak-slider__head"><label class="label" for="{{id:a}}">{{t:المسافة من وسط المدينة|Distance from city center}}</label><output class="ak-slider__value body-sm" for="{{id:a}}">{{t:حتى 15 كم|Up to 15 km}}</output></div>
  <div class="ak-slider__track"><span class="ak-slider__rail"></span><span class="ak-slider__fill"></span><input id="{{id:a}}" type="range" min="0" max="25" step="1" value="15" aria-valuetext="{{t:حتى 15 كيلومترًا|Up to 15 kilometres}}"></div>
  <div class="ak-slider__scale caption"><span>0</span><span>{{t:25 كم|25 km}}</span></div>
</div>
<fieldset class="ak-slider ak-fieldset" data-ak-component="Slider" data-ak-variant="range" data-from="25" data-to="60" aria-labelledby="{{id:bg}}">
  <div class="ak-slider__head"><span class="label" id="{{id:bg}}">{{t:الميزانية للضيف|Budget per guest}}</span><output class="ak-slider__value body-sm">{{t:250 – 600 ج.م.|EGP 250 – 600}}</output></div>
  <div class="ak-slider__track"><span class="ak-slider__rail"></span><span class="ak-slider__fill"></span><input type="range" min="0" max="1000" step="50" value="250" aria-label="{{t:الحد الأدنى|Minimum}}" aria-valuetext="{{t:250 جنيه|EGP 250}}"><input type="range" min="0" max="1000" step="50" value="600" aria-label="{{t:الحد الأقصى|Maximum}}" aria-valuetext="{{t:600 جنيه|EGP 600}}"></div>
  <div class="ak-slider__scale caption"><span>0</span><span>1,000</span></div>
  <div class="ak-slider__typed">
    <div class="ak-field"><label class="ak-field__label label" for="{{id:mn}}">{{t:الحد الأدنى (ج.م.)|Minimum (EGP)}}</label><div class="ak-control"><input id="{{id:mn}}" type="text" inputmode="numeric" dir="ltr" autocomplete="off" value="250" data-ak-slider-typed="0"></div></div>
    <div class="ak-field"><label class="ak-field__label label" for="{{id:mx}}">{{t:الحد الأقصى (ج.م.)|Maximum (EGP)}}</label><div class="ak-control"><input id="{{id:mx}}" type="text" inputmode="numeric" dir="ltr" autocomplete="off" value="600" data-ak-slider-typed="1"></div></div>
  </div>
</fieldset>
<!--/PANEL-->
<script>
/* Component behaviour (round 4, D-10, DD3-02): the filled part follows the thumbs; a tap on a range track moves the nearer thumb; the typed
   fields and the thumbs stay in step (values are clamped to the range and the step; min never passes max) */
document.querySelectorAll('.ak-slider[data-from]').forEach(function (s) { s.style.setProperty('--ak-slider-from', s.dataset.from + '%'); s.style.setProperty('--ak-slider-to', s.dataset.to + '%'); });
document.querySelectorAll('.ak-slider__track').forEach(function (t) {
  var s = t.closest('.ak-slider'), ins = [].slice.call(t.querySelectorAll('input[type=range]')), typed = [].slice.call(s.querySelectorAll('[data-ak-slider-typed]'));
  var pct = function (i) { return (i.value - i.min) / (i.max - i.min) * 100; };
  var fmt = function (i) { return Number(i.value).toLocaleString('en'); };
  var sync = function () {
    if (ins.length > 1) { s.style.setProperty('--ak-slider-from', pct(ins[0]) + '%'); s.style.setProperty('--ak-slider-to', pct(ins[1]) + '%'); } else { s.style.setProperty('--ak-slider-from', '0%'); s.style.setProperty('--ak-slider-to', pct(ins[0]) + '%'); }
    ins.forEach(function (i, k) { i.setAttribute('aria-valuetext', i.getAttribute('aria-valuetext').replace(/\d[\d,]*/, fmt(i))); if (typed[k]) typed[k].value = i.value; });
    var out = s.querySelector('output'), n = 0; if (out) out.textContent = out.textContent.replace(/\d[\d,]*/g, function (m) { var i = ins[n++]; return i ? fmt(i) : m; });
  };
  var put = function (i, v) { var st = Number(i.step) || 1, k = ins.indexOf(i); v = Math.min(Number(i.max), Math.max(Number(i.min), Math.round(v / st) * st));
    if (ins.length > 1) v = k === 0 ? Math.min(v, Number(ins[1].value)) : Math.max(v, Number(ins[0].value)); i.value = v; sync(); };
  ins.forEach(function (i) { i.addEventListener('input', function () { put(i, Number(i.value)); }); });
  typed.forEach(function (f, k) { f.addEventListener('change', function () { var v = Number(f.value.replace(/[^\d]/g, '')); if (f.value.trim() && !isNaN(v)) put(ins[k], v); else sync(); }); });
  if (ins.length > 1) t.addEventListener('pointerdown', function (e) { if (e.target.tagName === 'INPUT') return;
    var r = t.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; if (getComputedStyle(t).direction === 'rtl') f = 1 - f;
    var v = Number(ins[0].min) + f * (Number(ins[0].max) - Number(ins[0].min)), near = Math.abs(v - ins[0].value) <= Math.abs(v - ins[1].value) ? ins[0] : ins[1];
    put(near, v); near.focus(); });
});
</script>
