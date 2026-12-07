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
</fieldset>
<!--/PANEL-->
<script>document.querySelectorAll('.ak-slider[data-from]').forEach(function (s) { s.style.setProperty('--ak-slider-from', s.dataset.from + '%'); s.style.setProperty('--ak-slider-to', s.dataset.to + '%'); });</script>
