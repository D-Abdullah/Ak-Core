<!-- @dsCard group="Forms" height=308 subtitle="Spin button: typed or stepped value, min/max with reason, large-step keys, unit shown beside" -->
<!--PANEL-->
<p class="pv-title overline">{{t:عدّاد رقمي|Number stepper}}</p>
<div class="ak-field" data-ak-component="NumberStepper" data-ak-variant="default">
  <label class="ak-field__label label" for="{{id:a}}">{{t:عدد الوحدات|Number of units}}</label>
  <div class="pv-row"><div class="ak-control ak-numstep"><button type="button" tabindex="-1" aria-label="{{t:تقليل الوحدات|Decrease units}}">{{icon:minus}}</button><input id="{{id:a}}" type="text" inputmode="numeric" role="spinbutton" aria-valuemin="20" aria-valuemax="400" aria-valuenow="180" value="180" aria-describedby="{{id:ah}}"><button type="button" tabindex="-1" aria-label="{{t:زيادة الوحدات|Increase units}}">{{icon:plus}}</button></div><span class="caption ak-field__hint" id="{{id:ah}}">{{t:من 20 إلى 400 وحدة في هذا المشروع|20 to 400 units in this project}}</span></div>
</div>
<div class="ak-field" data-ak-component="NumberStepper" data-ak-variant="at-max">
  <label class="ak-field__label label" for="{{id:b}}">{{t:الأيام|Days}}</label>
  <div class="pv-row"><div class="ak-control ak-numstep"><button type="button" tabindex="-1" aria-label="{{t:تقليل الأيام|Decrease days}}">{{icon:minus}}</button><input id="{{id:b}}" type="text" inputmode="numeric" role="spinbutton" aria-valuemin="1" aria-valuemax="14" aria-valuenow="14" value="14" aria-describedby="{{id:bh}}"><button type="button" tabindex="-1" aria-disabled="true" aria-label="{{t:زيادة الأيام|Increase days}}">{{icon:plus}}</button></div><span class="caption ak-field__hint" id="{{id:bh}}">{{t:الحد الأقصى 14 يومًا للطلب الواحد|Up to 14 days per request}}</span></div>
</div>
<!--/PANEL-->
