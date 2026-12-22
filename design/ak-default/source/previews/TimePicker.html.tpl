<!-- @dsCard group="Forms" height=500 subtitle="Typed time with suggestions every 30 min; 12-hour with ص/م in Arabic, AM/PM in English; zone only when it differs" -->
<!--PANEL-->
<p class="pv-title overline">{{t:منتقي الوقت|Time picker}}</p>
<div class="ak-combobox" data-ak-component="TimePicker" data-ak-variant="open">
  <label class="ak-field__label label" for="{{id:a}}">{{t:وقت البدء|Start time}}</label>
  <div class="ak-control" data-ak-state="focus">{{icon:clock}}<input id="{{id:a}}" role="combobox" aria-expanded="true" aria-controls="{{id:l}}" aria-activedescendant="{{id:o2}}" value="{{t:8:00 م|8:00 PM}}" aria-describedby="{{id:h}}"></div>
  <ul class="ak-listbox ak-timelist body-sm" role="listbox" id="{{id:l}}" aria-label="{{t:الأوقات المقترحة|Suggested times}}">
    <li class="ak-option" role="option" aria-selected="false">{{icon:check}}<span>{{t:7:00 م|7:00 PM}}</span></li>
    <li class="ak-option" role="option" aria-selected="false">{{icon:check}}<span>{{t:7:30 م|7:30 PM}}</span></li>
    <li class="ak-option" role="option" aria-selected="true" id="{{id:o2}}" data-active>{{icon:check}}<span>{{t:8:00 م|8:00 PM}}</span></li>
    <li class="ak-option" role="option" aria-disabled="true">{{icon:check}}<span>{{t:8:30 م|8:30 PM}}</span><span class="ak-option__meta caption">{{t:خارج ساعات العمل|Outside working hours}}</span></li>
    <li class="ak-option" role="option" aria-disabled="true">{{icon:check}}<span>{{t:9:00 م|9:00 PM}}</span><span class="ak-option__meta caption">{{t:خارج ساعات العمل|Outside working hours}}</span></li>
  </ul>
  <p class="ak-field__hint caption" id="{{id:h}}">{{t:بالتوقيت العالمي المنسق (UTC). يعادل 9:00 م بتوقيت UTC+1.|Coordinated Universal Time (UTC). Same as 9:00 PM at UTC+1.}}</p>
</div>
<!--/PANEL-->
