<!-- @dsCard group="Forms" height=812 subtitle="Autocomplete with listbox: open with active option and match highlight, loading, no results" -->
<!--PANEL-->
<p class="pv-title overline">{{t:إكمال تلقائي|Combobox}}</p>
<div class="ak-combobox" data-ak-component="Combobox" data-ak-variant="open">
  <label class="ak-field__label label" for="{{id:a}}">{{t:المستند|Document}}</label>
  <div class="ak-control" data-ak-state="focus">{{icon:file}}<input id="{{id:a}}" role="combobox" aria-expanded="true" aria-controls="{{id:l}}" aria-activedescendant="{{id:o2}}" aria-autocomplete="list" value="{{t:تق|Re}}"></div>
  <ul class="ak-listbox body-sm" role="listbox" id="{{id:l}}" aria-label="{{t:المستندات|Documents}}">
    <li class="ak-option" role="option" id="{{id:o1}}" aria-selected="false">{{icon:check}}<span><mark>{{t:تق|Re}}</mark>{{t:رير الربع الأول|port, first quarter}}</span><span class="ak-option__meta caption">{{t:فريق العمليات|Operations team}}</span></li>
    <li class="ak-option" role="option" id="{{id:o2}}" aria-selected="true" data-active>{{icon:check}}<span><mark>{{t:تق|Re}}</mark>{{t:رير المراجعة|view notes}}</span><span class="ak-option__meta caption">{{t:فريق الجودة|Quality team}}</span></li>
    <li class="ak-option" role="option" id="{{id:o3}}" aria-selected="false">{{icon:check}}<span>{{t:مسودة |Draft }}<mark>{{t:تق|re}}</mark>{{t:رير الإصدار|lease plan}}</span><span class="ak-option__meta caption">{{t:فريق المنتج|Product team}}</span></li>
  </ul>
</div>
<div class="pv-stack">
  <div class="ak-combobox" data-ak-component="Combobox" data-ak-variant="loading">
    <label class="ak-field__label label" for="{{id:b}}">{{t:العضو|Member}} <span class="pv-label">{{t:جارٍ التحميل|loading}}</span></label>
    <div class="ak-control">{{icon:user}}<input id="{{id:b}}" role="combobox" aria-expanded="true" aria-controls="{{id:bl}}" aria-busy="true" value="{{t:نا|Na}}"></div>
    <div class="ak-listbox body-sm" id="{{id:bl}}" aria-busy="true"><p class="ak-listbox__status" role="status"><span class="ak-skeleton"></span></p><p class="ak-listbox__status"><span class="ak-skeleton"></span></p><p class="ak-listbox__status caption">{{t:جارٍ البحث…|Searching…}}</p></div>
  </div>
  <div class="ak-combobox" data-ak-component="Combobox" data-ak-variant="no-results">
    <label class="ak-field__label label" for="{{id:c}}">{{t:العضو|Member}} <span class="pv-label">{{t:لا توجد نتائج|no results}}</span></label>
    <div class="ak-control">{{icon:user}}<input id="{{id:c}}" role="combobox" aria-expanded="true" aria-controls="{{id:cl}}" value="{{t:زيد مثال|Zaid Example}}"></div>
    <div class="ak-listbox body-sm" id="{{id:cl}}"><p class="ak-listbox__status" role="status">{{t:لا يوجد عضو بهذا الاسم.|No member with that name.}} <a class="ak-link" href="#">{{t:إضافة عضو جديد|Add a new member}}</a></p></div>
  </div>
</div>
<!--/PANEL-->
