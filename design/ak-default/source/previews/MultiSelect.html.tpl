<!-- @dsCard group="Forms" height=478 subtitle="Several values from a long list: chips with remove (long values end in an ellipsis, options wrap), checkbox options, count + clear, keyboard as Combobox" -->
<!--PANEL-->
<p class="pv-title overline">{{t:اختيار متعدد|Multi-select}}</p>
<div class="ak-combobox ak-multiselect" data-ak-component="MultiSelect" data-ak-variant="open">
  <label class="ak-field__label label" for="{{id:a}}">{{t:الخدمات المطلوبة|Services needed}}</label>
  <div class="ak-control" data-ak-state="focus">
    <span class="ak-chip caption"><span title="{{t:تصدير|Export}}">{{t:تصدير|Export}}</span><button type="button" aria-label="{{t:إزالة تصدير|Remove Export}}">{{icon:close}}</button></span>
    <span class="ak-chip caption"><span title="{{t:دعم|Support}}">{{t:دعم|Support}}</span><button type="button" aria-label="{{t:إزالة دعم|Remove Support}}">{{icon:close}}</button></span>
    <span class="ak-chip caption"><span title="{{t:ترحيل البيانات الكامل مع التحقق والتقرير النهائي|Full data migration with validation and a final report}}">{{t:ترحيل البيانات الكامل مع التحقق والتقرير النهائي|Full data migration with validation and a final report}}</span><button type="button" aria-label="{{t:إزالة ترحيل البيانات الكامل مع التحقق والتقرير النهائي|Remove Full data migration with validation and a final report}}">{{icon:close}}</button></span>
    <input id="{{id:a}}" role="combobox" aria-expanded="true" aria-controls="{{id:l}}" aria-activedescendant="{{id:o3}}" aria-autocomplete="list" aria-describedby="{{id:n}}">
  </div>
  <div class="ak-listbox body-sm"><ul class="ak-listbox__list" role="listbox" id="{{id:l}}" aria-multiselectable="true" aria-label="{{t:الخدمات|Services}}">
    <li class="ak-option" role="option" aria-selected="true"><span class="ak-check" aria-hidden="true"><span class="ak-check__box"></span></span><span>{{t:تصدير|Export}}</span></li>
    <li class="ak-option" role="option" aria-selected="true"><span class="ak-check" aria-hidden="true"><span class="ak-check__box"></span></span><span>{{t:دعم|Support}}</span></li>
    <li class="ak-option" role="option" aria-selected="false" id="{{id:o3}}" data-active><span class="ak-check" aria-hidden="true"><span class="ak-check__box"></span></span><span>{{t:ترجمة|Translation}}</span></li>
    <li class="ak-option" role="option" aria-selected="false"><span class="ak-check" aria-hidden="true"><span class="ak-check__box"></span></span><span>{{t:تدريب|Training}}</span></li>
    <li class="ak-option" role="option" aria-selected="true"><span class="ak-check" aria-hidden="true"><span class="ak-check__box"></span></span><span>{{t:ترحيل البيانات الكامل مع التحقق والتقرير النهائي|Full data migration with validation and a final report}}</span></li>
  </ul>
    <div class="ak-listbox__foot caption"><span id="{{id:n}}">{{t:تم اختيار 3|3 selected}}</span><button class="ak-btn" data-variant="link" data-size="sm">{{t:مسح الاختيار|Clear selection}}</button></div></div>
</div>
<!--/PANEL-->
