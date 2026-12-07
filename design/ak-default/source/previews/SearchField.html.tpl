<!-- @dsCard group="Forms" height=398 subtitle="Search landmark, clear button, shortcut hint, results count announced, no-results with a way out" -->
<!--PANEL-->
<p class="pv-title overline">{{t:حقل البحث|Search field}}</p>
<search class="pv-stack" data-ak-component="SearchField" data-ak-variant="empty">
  <div class="ak-control ak-search"><label class="ak-sr-only" for="{{id:a}}">{{t:البحث في الحجوزات|Search bookings}}</label>{{icon:search}}<input id="{{id:a}}" type="search" enterkeyhint="search" placeholder="{{t:اسم العميل أو رقم الحجز|Client name or booking number}}"><kbd class="ak-kbd">/</kbd></div>
</search>
<search class="pv-stack" data-ak-component="SearchField" data-ak-variant="filled">
  <div class="ak-control ak-search" data-ak-state="focus"><label class="ak-sr-only" for="{{id:b}}">{{t:البحث في الحجوزات|Search bookings}}</label>{{icon:search}}<input id="{{id:b}}" type="search" value="{{t:منى|Mona}}"><button class="ak-control__action" type="button" aria-label="{{t:مسح البحث|Clear search}}">{{icon:close}}</button></div>
  <p class="caption ak-field__hint" role="status">{{t:3 حجوزات|3 bookings}}</p>
</search>
<search class="pv-stack" data-ak-component="SearchField" data-ak-variant="no-results">
  <div class="ak-control ak-search"><label class="ak-sr-only" for="{{id:c}}">{{t:البحث في الحجوزات|Search bookings}}</label>{{icon:search}}<input id="{{id:c}}" type="search" value="BK-2031"><button class="ak-control__action" type="button" aria-label="{{t:مسح البحث|Clear search}}">{{icon:close}}</button></div>
  <p class="caption ak-field__hint" role="status">{{t:لا توجد نتائج لـ «BK-2031». تحقق من الرقم أو ابحث باسم العميل.|No results for "BK-2031". Check the number or search by client name.}}</p>
</search>
<!--/PANEL-->
