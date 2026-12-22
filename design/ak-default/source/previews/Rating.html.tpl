<!-- @dsCard group="Data" height=278 subtitle="Display: number + count in text, stars decorative. Input: native radios, 5 → 1 for hover fill, labelled" -->
<!--PANEL-->
<p class="pv-title overline">{{t:التقييم|Rating}}</p>
<p class="ak-rating body-sm" data-ak-component="Rating" data-ak-variant="display"><span class="ak-rating__stars" aria-hidden="true">{{icon:star}}{{icon:star}}{{icon:star}}{{icon:star}}{{icon:star}}</span><strong>4.6</strong><span>{{t:من 5 · 128 تقييمًا|of 5 · 128 ratings}}</span></p>
<fieldset class="ak-fieldset" data-ak-component="Rating" data-ak-variant="input"><legend class="label">{{t:قيّم تجربتك|Rate your experience}}</legend>
  <div class="ak-rate">
    <input type="radio" name="{{id:r}}" id="{{id:r5}}" value="5"><label for="{{id:r5}}" title="{{t:ممتاز|Excellent}}">{{icon:star}}<span class="ak-sr-only">{{t:5 — ممتاز|5 — Excellent}}</span></label>
    <input type="radio" name="{{id:r}}" id="{{id:r4}}" value="4" checked><label for="{{id:r4}}">{{icon:star}}<span class="ak-sr-only">{{t:4 — جيد جدًا|4 — Very good}}</span></label>
    <input type="radio" name="{{id:r}}" id="{{id:r3}}" value="3"><label for="{{id:r3}}">{{icon:star}}<span class="ak-sr-only">{{t:3 — جيد|3 — Good}}</span></label>
    <input type="radio" name="{{id:r}}" id="{{id:r2}}" value="2"><label for="{{id:r2}}">{{icon:star}}<span class="ak-sr-only">{{t:2 — مقبول|2 — Fair}}</span></label>
    <input type="radio" name="{{id:r}}" id="{{id:r1}}" value="1"><label for="{{id:r1}}">{{icon:star}}<span class="ak-sr-only">{{t:1 — ضعيف|1 — Poor}}</span></label>
  </div>
  <p class="caption ak-field__hint">{{t:اخترت 4 من 5|You chose 4 out of 5}}</p>
</fieldset>
<!--/PANEL-->
<script>document.querySelectorAll('.ak-rating__stars').forEach(function (g) { g.lastElementChild.setAttribute('data-empty', ''); });</script>
