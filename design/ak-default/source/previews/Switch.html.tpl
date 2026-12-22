<!-- @dsCard group="Forms" height=356 subtitle="Switch for settings that apply immediately; label names the effect and where it happens" -->
<!--PANEL-->
<p class="pv-title overline">{{t:مفتاح تشغيل|Switch}}</p>
<div class="pv-stack">
  <button class="ak-switch body-md" role="switch" aria-checked="true" data-ak-component="Switch" data-ak-variant="on"><span class="ak-switch__track"><span class="ak-switch__thumb"></span></span><span class="ak-check__text"><span>{{t:إظهار المشروع في نتائج البحث|Show project in search results}}</span><span class="ak-check__hint caption">{{t:يُطبَّق فورًا على الموقع العام|Applies immediately on the public website}}</span></span></button>
  <button class="ak-switch body-md" role="switch" aria-checked="false" data-ak-component="Switch" data-ak-variant="off"><span class="ak-switch__track"><span class="ak-switch__thumb"></span></span><span>{{t:إشعارات عبر الرسائل عند وصول طلبات جديدة|Message alerts for new requests}}</span></button>
  <button class="ak-switch body-md" role="switch" aria-checked="false" data-ak-state="focus" data-ak-component="Switch" data-ak-variant="focus"><span class="ak-switch__track"><span class="ak-switch__thumb"></span></span><span>{{t:الوضع الداكن|Dark mode}} <span class="pv-label">focus</span></span></button>
  <button class="ak-switch body-md" role="switch" aria-checked="true" aria-disabled="true" aria-describedby="{{id:dh}}" data-ak-component="Switch" data-ak-variant="disabled"><span class="ak-switch__track"><span class="ak-switch__thumb"></span></span><span class="ak-check__text"><span>{{t:التذكيرات التلقائية|Automatic reminders}}</span><span class="ak-check__hint caption" id="{{id:dh}}">{{t:تتطلب إعداد مرسل البريد أولًا|Needs an email sender to be set up first}}</span></span></button>
</div>
<!--/PANEL-->
<script>document.querySelectorAll('.ak-switch:not([aria-disabled="true"])').forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-checked', b.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); }); });</script>
