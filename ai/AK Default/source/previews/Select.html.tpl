<!-- @dsCard group="Forms" height=542 subtitle="Native select styled with tokens (customizable select as progressive enhancement); placeholder, filled, invalid, disabled" -->
<!--PANEL-->
<p class="pv-title overline">{{t:قائمة اختيار|Select}}</p>
<div class="ak-field"><label class="ak-field__label label" for="{{id:a}}">{{t:نوع الفعالية|Event type}}</label>
  <div class="ak-control" data-select data-ak-component="Select" data-ak-variant="default"><select id="{{id:a}}" autocomplete="off"><option value="" disabled selected>{{t:اختر النوع|Choose a type}}</option><option>{{t:حفل زفاف|Wedding}}</option><option>{{t:مؤتمر|Conference}}</option><option>{{t:عشاء خاص|Private dinner}}</option></select>{{icon:chevron-down}}</div></div>
<div class="ak-field"><label class="ak-field__label label" for="{{id:b}}">{{t:العملة|Currency}}</label>
  <div class="ak-control" data-select data-ak-component="Select" data-ak-variant="filled"><select id="{{id:b}}"><option>{{t:جنيه مصري (EGP)|Egyptian pound (EGP)}}</option><option>{{t:ريال سعودي (SAR)|Saudi riyal (SAR)}}</option><option>{{t:درهم إماراتي (AED)|UAE dirham (AED)}}</option><option>{{t:يورو (EUR)|Euro (EUR)}}</option><option>{{t:جنيه إسترليني (GBP)|Pound sterling (GBP)}}</option></select>{{icon:chevron-down}}</div></div>
<div class="ak-field"><label class="ak-field__label label" for="{{id:c}}">{{t:القاعة|Venue}}</label>
  <div class="ak-control" data-select data-invalid data-ak-component="Select" data-ak-variant="invalid"><select id="{{id:c}}" aria-invalid="true" aria-describedby="{{id:ce}}"><option value="" selected>{{t:اختر قاعة|Choose a venue}}</option></select>{{icon:chevron-down}}</div>
  <p class="ak-field__error caption" id="{{id:ce}}">{{icon:alert-octagon}}<span>{{t:اختر قاعة لعرض الأسعار المتاحة|Choose a venue to see available prices}}</span></p></div>
<div class="ak-field"><label class="ak-field__label label" for="{{id:d}}">{{t:المنطقة الزمنية|Time zone}}</label>
  <div class="ak-control" data-select data-disabled data-ak-component="Select" data-ak-variant="disabled"><select id="{{id:d}}" disabled aria-describedby="{{id:dh}}"><option>{{t:القاهرة (GMT+2)|Cairo (GMT+2)}}</option></select>{{icon:chevron-down}}</div>
  <p class="ak-field__hint caption" id="{{id:dh}}">{{t:تُحدَّد حسب موقع القاعة|Set by the venue location}}</p></div>
<!--/PANEL-->
