<!-- @dsCard group="Forms" height=542 subtitle="Native select styled with tokens (customizable select as progressive enhancement); placeholder, filled, invalid, disabled" -->
<!--PANEL-->
<p class="pv-title overline">{{t:قائمة اختيار|Select}}</p>
<div class="ak-field"><label class="ak-field__label label" for="{{id:a}}">{{t:نوع الطلب|Request type}}</label>
  <div class="ak-control" data-select data-ak-component="Select" data-ak-variant="default"><select id="{{id:a}}" autocomplete="off"><option value="" disabled selected>{{t:اختر النوع|Choose a type}}</option><option>{{t:مراجعة|Review}}</option><option>{{t:تحديث|Update}}</option><option>{{t:تصدير البيانات|Data export}}</option></select>{{icon:chevron-down}}</div></div>
<div class="ak-field"><label class="ak-field__label label" for="{{id:b}}">{{t:العملة|Currency}}</label>
  <div class="ak-control" data-select data-ak-component="Select" data-ak-variant="filled"><select id="{{id:b}}"><option>{{t:دولار أمريكي (USD)|US dollar (USD)}}</option><option>{{t:فرنك سويسري (CHF)|Swiss franc (CHF)}}</option><option>{{t:ين ياباني (JPY)|Japanese yen (JPY)}}</option><option>{{t:يورو (EUR)|Euro (EUR)}}</option><option>{{t:دولار كندي (CAD)|Canadian dollar (CAD)}}</option></select>{{icon:chevron-down}}</div></div>
<div class="ak-field"><label class="ak-field__label label" for="{{id:c}}">{{t:المشروع|Project}}</label>
  <div class="ak-control" data-select data-invalid data-ak-component="Select" data-ak-variant="invalid"><select id="{{id:c}}" aria-invalid="true" aria-describedby="{{id:ce}}"><option value="" selected>{{t:اختر مشروعًا|Choose a project}}</option></select>{{icon:chevron-down}}</div>
  <p class="ak-field__error caption" id="{{id:ce}}">{{icon:alert-octagon}}<span>{{t:اختر مشروعًا لعرض أنواع طلباته|Choose a project to see its request types}}</span></p></div>
<div class="ak-field"><label class="ak-field__label label" for="{{id:d}}">{{t:المنطقة الزمنية|Time zone}}</label>
  <div class="ak-control" data-select data-disabled data-ak-component="Select" data-ak-variant="disabled"><select id="{{id:d}}" disabled aria-describedby="{{id:dh}}"><option>{{t:التوقيت العالمي المنسق (UTC)|Coordinated Universal Time (UTC)}}</option></select>{{icon:chevron-down}}</div>
  <p class="ak-field__hint caption" id="{{id:dh}}">{{t:تُحدَّد حسب إعدادات المشروع|Set by the project settings}}</p></div>
<!--/PANEL-->
