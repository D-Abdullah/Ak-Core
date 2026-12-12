<!-- @dsCard group="Forms" height=478 subtitle="Several values from a long list: chips with remove (long values end in an ellipsis, options wrap), checkbox options, count + clear, keyboard as Combobox" -->
<!--PANEL-->
<p class="pv-title overline">{{t:اختيار متعدد|Multi-select}}</p>
<div class="ak-combobox ak-multiselect" data-ak-component="MultiSelect" data-ak-variant="open">
  <label class="ak-field__label label" for="{{id:a}}">{{t:الخدمات المطلوبة|Services needed}}</label>
  <div class="ak-control" data-ak-state="focus">
    <span class="ak-chip caption"><span title="{{t:تصوير|Photography}}">{{t:تصوير|Photography}}</span><button type="button" aria-label="{{t:إزالة تصوير|Remove Photography}}">{{icon:close}}</button></span>
    <span class="ak-chip caption"><span title="{{t:ضيافة|Catering}}">{{t:ضيافة|Catering}}</span><button type="button" aria-label="{{t:إزالة ضيافة|Remove Catering}}">{{icon:close}}</button></span>
    <span class="ak-chip caption"><span title="{{t:تصوير فوتوغرافي وفيديو ليوم كامل مع طائرة مسيّرة|Full-day photography and videography with drone}}">{{t:تصوير فوتوغرافي وفيديو ليوم كامل مع طائرة مسيّرة|Full-day photography and videography with drone}}</span><button type="button" aria-label="{{t:إزالة تصوير فوتوغرافي وفيديو ليوم كامل مع طائرة مسيّرة|Remove Full-day photography and videography with drone}}">{{icon:close}}</button></span>
    <input id="{{id:a}}" role="combobox" aria-expanded="true" aria-controls="{{id:l}}" aria-activedescendant="{{id:o3}}" aria-autocomplete="list" aria-describedby="{{id:n}}">
  </div>
  <div class="ak-listbox body-sm"><ul class="ak-listbox__list" role="listbox" id="{{id:l}}" aria-multiselectable="true" aria-label="{{t:الخدمات|Services}}">
    <li class="ak-option" role="option" aria-selected="true"><span class="ak-check" aria-hidden="true"><span class="ak-check__box"></span></span><span>{{t:تصوير|Photography}}</span></li>
    <li class="ak-option" role="option" aria-selected="true"><span class="ak-check" aria-hidden="true"><span class="ak-check__box"></span></span><span>{{t:ضيافة|Catering}}</span></li>
    <li class="ak-option" role="option" aria-selected="false" id="{{id:o3}}" data-active><span class="ak-check" aria-hidden="true"><span class="ak-check__box"></span></span><span>{{t:تنسيق زهور|Floral design}}</span></li>
    <li class="ak-option" role="option" aria-selected="false"><span class="ak-check" aria-hidden="true"><span class="ak-check__box"></span></span><span>{{t:فرقة موسيقية|Live band}}</span></li>
    <li class="ak-option" role="option" aria-selected="true"><span class="ak-check" aria-hidden="true"><span class="ak-check__box"></span></span><span>{{t:تصوير فوتوغرافي وفيديو ليوم كامل مع طائرة مسيّرة|Full-day photography and videography with drone}}</span></li>
  </ul>
    <div class="ak-listbox__foot caption"><span id="{{id:n}}">{{t:تم اختيار 3|3 selected}}</span><button class="ak-btn" data-variant="link" data-size="sm">{{t:مسح الاختيار|Clear selection}}</button></div></div>
</div>
<!--/PANEL-->
