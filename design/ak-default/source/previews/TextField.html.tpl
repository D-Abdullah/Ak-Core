<!-- @dsCard group="Forms" height=991 subtitle="Text input: default, hover, focus, filled, affixes, read-only, disabled, invalid; LTR islands in RTL" -->
<!--PANEL-->
<p class="pv-title overline">{{t:حقل نص|Text field}}</p>
<div class="pv-stack">
  <div class="ak-field"><label class="ak-field__label label" for="{{id:a}}">{{t:ابحث عن مشروع|Find a project}}</label>
    <div class="ak-control" data-ak-component="TextField" data-ak-variant="search">{{icon:search}}<input id="{{id:a}}" type="search" placeholder="{{t:الاسم أو المدينة|Name or city}}"></div></div>
  <div class="ak-field"><label class="ak-field__label label" for="{{id:b}}">{{t:عدد الوحدات|Units}} <span class="pv-label">hover</span></label>
    <div class="ak-control" data-ak-state="hover" data-ak-component="TextField" data-ak-variant="default"><input id="{{id:b}}" inputmode="numeric" value="240"></div></div>
  <div class="ak-field"><label class="ak-field__label label" for="{{id:c}}">{{t:رقم الجوال|Mobile number}} <span class="pv-label">focus</span></label>
    <div class="ak-control" data-ak-state="focus" data-ak-component="TextField" data-ak-variant="phone"><span class="ak-control__affix ak-ltr">+00</span><input id="{{id:c}}" type="tel" dir="ltr" autocomplete="tel-national" value="000 000 0000"></div></div>
  <div class="ak-field"><label class="ak-field__label label" for="{{id:d}}">{{t:الدفعة الأولى|First payment}}</label>
    <div class="ak-control" data-ak-component="TextField" data-ak-variant="amount"><input id="{{id:d}}" inputmode="decimal" dir="ltr" class="ak-num" value="1,248,500.00"><span class="ak-control__affix">{{t:¤|¤}}</span></div></div>
  <div class="ak-field"><label class="ak-field__label label" for="{{id:e}}">{{t:رقم الطلب|Request reference}}</label>
    <div class="ak-control" data-readonly data-ak-component="TextField" data-ak-variant="readonly"><input id="{{id:e}}" readonly dir="ltr" class="mono-md" value="REQ-2026-004812" aria-describedby="{{id:eh}}">{{icon:lock}}</div>
    <p class="ak-field__hint caption" id="{{id:eh}}">{{t:يُنشأ تلقائيًا ولا يمكن تعديله|Generated automatically; cannot be changed}}</p></div>
  <div class="ak-field"><label class="ak-field__label label" for="{{id:f}}">{{t:كود الخصم|Discount code}}</label>
    <div class="ak-control" data-disabled data-ak-component="TextField" data-ak-variant="disabled"><input id="{{id:f}}" disabled aria-describedby="{{id:fh}}"></div>
    <p class="ak-field__hint caption" id="{{id:fh}}">{{t:غير متاح لطلبات المجموعات|Not available for group requests}}</p></div>
  <div class="ak-field"><label class="ak-field__label label" for="{{id:g}}">{{t:تاريخ البدء|Start date}}</label>
    <div class="ak-control" data-invalid data-ak-component="TextField" data-ak-variant="invalid"><input id="{{id:g}}" dir="ltr" aria-invalid="true" aria-describedby="{{id:ge}}" value="31/02/2027">{{icon:calendar}}</div>
    <p class="ak-field__error caption" id="{{id:ge}}">{{icon:alert-octagon}}<span>{{t:فبراير لا يحتوي على 31 يومًا. اكتب التاريخ بصيغة يوم/شهر/سنة|February has no 31st. Use day/month/year}}</span></p></div>
</div>
<!--/PANEL-->
<!--MODES-->
<div class="ak-field"><label class="ak-field__label label" for="m-{{mode}}">Units</label><div class="ak-control" data-ak-component="TextField" data-ak-variant="default"><input id="m-{{mode}}" value="240"></div></div>
<div class="ak-control" data-invalid data-ak-component="TextField" data-ak-variant="invalid"><input aria-label="Invalid example" value="31/02/2027"></div>
<!--/MODES-->
