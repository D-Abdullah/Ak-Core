<!-- @dsCard group="Navigation" height=570 subtitle="Steps of one task: complete, current (aria-current=step), error, upcoming; on phones only the current label shows" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:خطوات|Stepper}}</p>
<p class="caption ak-field__hint">{{t:الخطوة 3 من 4|Step 3 of 4}}</p>
<ol class="ak-steps body-sm" aria-label="{{t:خطوات الطلب|Request steps}}" data-ak-component="Stepper" data-ak-variant="default">
  <li class="ak-step" data-state="complete"><span class="ak-step__label">{{icon:check-circle}}<span>{{t:التاريخ والمشروع|Date and project}}</span></span><span class="ak-step__meta caption">{{t:مكتملة|Complete}}</span></li>
  <li class="ak-step" data-state="error"><span class="ak-step__label">{{icon:alert-octagon}}<span>{{t:الوحدات|Units}}</span></span><span class="ak-step__meta caption">{{t:ينقص رقم جوال واحد|One phone number missing}}</span></li>
  <li class="ak-step" aria-current="step"><span class="ak-step__label">{{icon:card}}<span>{{t:الدفع|Payment}}</span></span><span class="ak-step__meta caption">{{t:الحالية|Current}}</span></li>
  <li class="ak-step" data-state="upcoming"><span class="ak-step__label">{{icon:receipt}}<span>{{t:التأكيد|Confirmation}}</span></span><span class="ak-step__meta caption">{{t:لم تبدأ|Not started}}</span></li>
</ol>
<!--/PANEL-->
<!--MODES-->
<ol class="ak-steps caption"><li class="ak-step" data-state="complete"><span class="ak-step__label">{{icon:check-circle}}<span>1</span></span></li><li class="ak-step" data-state="error"><span class="ak-step__label">{{icon:alert-octagon}}<span>2</span></span></li><li class="ak-step" aria-current="step"><span class="ak-step__label">{{icon:card}}<span>3</span></span></li><li class="ak-step" data-state="upcoming"><span class="ak-step__label">{{icon:receipt}}<span>4</span></span></li></ol>
<!--/MODES-->
