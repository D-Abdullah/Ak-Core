<!-- @dsCard group="Foundations" height=720 subtitle="Text size, less motion and more contrast, kept in this browser; skip link" -->
<!--PANEL-->
<a class="ak-skip-link ak-sr-only label" href="#{{id:main}}">{{t:انتقل إلى المحتوى|Skip to content}}</a>
<p class="pv-title overline">{{t:تفضيلات العرض|Display preferences}}</p>
<div id="{{id:main}}" tabindex="-1">
<form class="ak-preferences" data-ak-preferences data-ak-component="Preferences" data-ak-msg-unsaved="{{t:لن يُحفظ هذا الاختيار لأن المتصفح يمنع التخزين.|This browser blocks storage, so the choice is not saved.}}" onsubmit="return false">
  <fieldset class="ak-fieldset" role="radiogroup" disabled>
    <legend class="label">{{t:حجم الخط|Text size}}</legend>
    <label class="ak-check body-md"><input type="radio" name="{{id:text}}" value="default" data-ak-pref="text" data-ak-msg-on="{{t:عاد الخط إلى حجمه المعتاد.|Text is back to the default size.}}" checked><span>{{t:عادي|Default}}</span></label>
    <label class="ak-check body-md"><input type="radio" name="{{id:text}}" value="large" data-ak-pref="text" data-ak-msg-on="{{t:صار الخط كبيرًا.|Text is now large.}}"><span>{{t:كبير|Large}}</span></label>
    <label class="ak-check body-md"><input type="radio" name="{{id:text}}" value="larger" data-ak-pref="text" data-ak-msg-on="{{t:صار الخط بأكبر حجم.|Text is now at the largest size.}}"><span>{{t:أكبر|Larger}}</span></label>
  </fieldset>
  <fieldset class="ak-fieldset" disabled>
    <legend class="label">{{t:الحركة والتباين|Motion and contrast}}</legend>
    <label class="ak-check body-md"><input type="checkbox" value="reduce" data-ak-pref="motion" data-ak-msg-on="{{t:قلّلنا الحركة.|Motion is reduced.}}" data-ak-msg-off="{{t:عادت الحركة إلى المعتاد.|Motion is back to normal.}}" data-ak-msg-device="{{t:ستبقى الحركة قليلة لأن جهازك يطلب ذلك.|Motion stays reduced because your device asks for it.}}"><span class="ak-check__text"><span>{{t:حركة أقل|Less motion}}</span><span class="ak-check__hint caption">{{t:يظهر المحتوى دون انزلاق أو دوران|Content appears without sliding or spinning}}</span></span></label>
    <label class="ak-check body-md"><input type="checkbox" value="more" data-ak-pref="contrast" data-ak-msg-on="{{t:صار التباين أعلى.|Contrast is higher.}}" data-ak-msg-off="{{t:عاد التباين إلى المعتاد.|Contrast is back to normal.}}" data-ak-msg-device="{{t:سيبقى التباين عاليًا لأن جهازك يطلب ذلك.|Contrast stays high because your device asks for it.}}"><span class="ak-check__text"><span>{{t:تباين أعلى|More contrast}}</span><span class="ak-check__hint caption">{{t:ألوان أوضح وحدود أسمك|Stronger colours and thicker borders}}</span></span></label>
  </fieldset>
  <p class="ak-preferences__note body-sm" role="status" data-ak-pref-status></p>
  <noscript><p class="ak-preferences__note body-sm">{{t:تحتاج هذه الإعدادات إلى JavaScript. وتبقى إعدادات جهازك سارية.|These settings need JavaScript. Your device settings still apply.}}</p></noscript>
  <p class="ak-preferences__note caption">{{t:يبقى اختيارك في هذا المتصفح فقط.|Your choice stays in this browser only.}}</p>
</form>
</div>
<!--/PANEL-->
<script src="../../exports/web/ak-preferences.js"></script>
