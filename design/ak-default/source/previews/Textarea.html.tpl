<!-- @dsCard group="Forms" height=643 subtitle="Multiline input that grows with content (field-sizing), counter, invalid and disabled" -->
<!--PANEL-->
<p class="pv-title overline">{{t:نص متعدد الأسطر|Textarea}}</p>
<div class="ak-field"><label class="ak-field__label label" for="{{id:a}}">{{t:تفاصيل الطلب|Request details}}</label>
  <div class="ak-control" data-multiline data-ak-component="Textarea" data-ak-variant="default"><textarea id="{{id:a}}" aria-describedby="{{id:ac}}" maxlength="500">{{t:ورشة عمل لـ 18 عضوًا يوم الخميس. نحتاج غرفة اجتماعات بشاشة، ونسخًا مطبوعة من التقرير، ورابطًا للحضور عن بُعد.|Workshop for 18 members on Thursday. We need a meeting room with a screen, printed copies of the report and a link for remote attendees.}}</textarea></div>
  <div class="ak-field__meta"><span></span><span class="ak-field__counter caption" id="{{id:ac}}">{{t:97 / 500|108 / 500}}</span></div></div>
<div class="ak-field"><label class="ak-field__label label" for="{{id:b}}">{{t:سبب الإلغاء|Reason for cancelling}}</label>
  <div class="ak-control" data-multiline data-invalid data-ak-component="Textarea" data-ak-variant="invalid"><textarea id="{{id:b}}" aria-invalid="true" aria-describedby="{{id:be}}"></textarea></div>
  <p class="ak-field__error caption" id="{{id:be}}">{{icon:alert-octagon}}<span>{{t:اكتب السبب في جملة واحدة على الأقل حتى نتمكن من مراجعة الاسترداد|Add at least one sentence so we can review the refund}}</span></p></div>
<div class="ak-field"><label class="ak-field__label label" for="{{id:c}}">{{t:ملاحظات داخلية|Internal notes}}</label>
  <div class="ak-control" data-multiline data-disabled data-ak-component="Textarea" data-ak-variant="disabled"><textarea id="{{id:c}}" disabled aria-describedby="{{id:ch}}"></textarea></div>
  <p class="ak-field__hint caption" id="{{id:ch}}">{{t:يحررها فريق العمليات فقط|Only the operations team can edit these}}</p></div>
<!--/PANEL-->
