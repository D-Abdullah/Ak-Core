<!-- @dsCard group="Forms" height=581 subtitle="Drop zone + real file button, limits stated up front, per-file progress, error with fix, remove; drag is never the only way" -->
<!--PANEL-->
<p class="pv-title overline">{{t:رفع الملفات|File upload}}</p>
<div class="ak-field" data-ak-component="FileUpload" data-ak-variant="default">
  <span class="ak-field__label label" id="{{id:l}}">{{t:صور القاعة|Venue photos}}</span>
  <div class="ak-dropzone body-sm" data-ak-state="hover">{{icon:upload}}<p>{{t:اسحب الصور إلى هنا أو|Drag photos here or}} <label class="ak-link" for="{{id:f}}">{{t:اختر من جهازك|choose from your device}}</label></p><p class="caption">{{t:JPG أو PNG أو WebP، حتى 10 ميجابايت لكل صورة، 12 صورة كحد أقصى|JPG, PNG or WebP, up to 10 MB each, 12 photos max}}</p><input id="{{id:f}}" class="ak-sr-only" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-labelledby="{{id:l}}"></div>
  <ul class="ak-files body-sm" aria-label="{{t:الملفات المختارة|Selected files}}">
    <li class="ak-file" data-state="done">{{icon:check-circle}}<div class="ak-file__name"><p>hall-main-entrance.jpg</p><p class="caption">{{t:2.4 ميجابايت · تم الرفع|2.4 MB · Uploaded}}</p></div><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:حذف hall-main-entrance.jpg|Remove hall-main-entrance.jpg}}">{{icon:trash}}</button></li>
    <li class="ak-file" data-state="uploading">{{icon:image}}<div class="ak-file__name"><p>garden-evening-setup.png</p><p class="caption">{{t:6.1 ميجابايت · <span class="ak-id">64%</span>|6.1 MB · 64%}}</p></div><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:إلغاء رفع garden-evening-setup.png|Cancel upload of garden-evening-setup.png}}">{{icon:close}}</button><div class="ak-progress"><progress max="100" value="64" aria-label="{{t:تقدم الرفع|Upload progress}}">64%</progress></div></li>
    <li class="ak-file" data-state="error">{{icon:alert-octagon}}<div class="ak-file__name"><p>stage-lighting-raw.tiff</p><p class="caption">{{t:24.8 ميجابايت|24.8 MB}}</p></div><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:إزالة stage-lighting-raw.tiff|Remove stage-lighting-raw.tiff}}">{{icon:close}}</button><p class="ak-inline caption" data-tone="danger">{{icon:alert-octagon}}<span>{{t:صيغة TIFF غير مدعومة والحجم أكبر من 10 ميجابايت. صدّرها كـ JPG ثم أعد المحاولة.|TIFF isn't supported and it's over 10 MB. Export it as JPG, then try again.}}</span></p></li>
  </ul>
</div>
<!--/PANEL-->
