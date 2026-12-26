<!-- @dsCard group="Overlays" height=1720 subtitle="A large view over the page, built on the dialog: previous and next, zoom, counter and caption, keys and swipe in the reading direction, loading and error state; closing returns to the picture that opened it" -->
<!--PANEL-->
<p class="pv-title overline">{{t:عارض الوسائط|Media viewer}}</p>
<ul class="ak-gallery caption" data-ak-component="Gallery" data-ak-variant="openers" aria-label="{{t:صور دليل البداية: اضغط صورة لتكبيرها|Getting started pictures: press one to enlarge it}}">
  <li><figure><button type="button" data-ak-view="{{id:v}}" data-ak-view-at="0" aria-label="{{t:فتح الصورة 1 من 4: إرسال الطلب: الورقة تدخل إلى نافذة الاستلام|Open picture 1 of 4: Sending a request: the sheet goes into the counter}}"><span class="ak-media">{{illustration:onboarding-send}}</span><span class="ak-gallery__label">{{t:إرسال الطلب|Sending a request}}</span></button></figure></li>
  <li><figure><button type="button" data-ak-view="{{id:v}}" data-ak-view-at="1" aria-label="{{t:فتح الصورة 2 من 4: متابعة الطلب: الكبسولة تمر على ثلاث محطات|Open picture 2 of 4: Following it: the capsule passes three stations}}"><span class="ak-media">{{illustration:onboarding-follow}}</span><span class="ak-gallery__label">{{t:متابعة الطلب|Following it}}</span></button></figure></li>
  <li><figure><button type="button" data-ak-view="{{id:v}}" data-ak-view-at="2" aria-label="{{t:فتح الصورة 3 من 4: استلام الرد في الصينية مع ختمه|Open picture 3 of 4: The sealed reply arrives in the tray}}"><span class="ak-media">{{illustration:onboarding-answer}}</span><span class="ak-gallery__label">{{t:استلام الرد في الصينية مع ختمه|The sealed reply arrives in the tray}}</span></button></figure></li>
  <li><figure><button type="button" data-ak-view="{{id:v}}" data-ak-view-at="3" aria-label="{{t:فتح الصورة 4 من 4: الغرفة كاملة: الإرسال والحفظ والرد|Open picture 4 of 4: The whole room: sending, keeping and answering}}"><span class="ak-media">{{illustration:landing-hero}}</span><span class="ak-gallery__label">{{t:الغرفة كاملة|The whole room}}</span></button></figure></li>
</ul>
  <dialog class="ak-dialog ak-viewer" id="{{id:v}}" aria-labelledby="{{id:vt}}" data-ak-component="MediaViewer" data-ak-variant="pictures" data-zoom="1">
    <div class="ak-viewer__bar">
      <h2 class="heading-sm" id="{{id:vt}}">{{t:صور دليل البداية|Getting started pictures}}</h2>
      <p class="ak-viewer__count caption" role="status" data-ak-count="{{t:#n من #total|#n of #total}}">{{t:1 من 4|1 of 4}}</p>
      <p class="ak-sr-only" role="status" data-ak-viewer-live></p>
      <div class="ak-viewer__tools">
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="zoom-out" aria-disabled="true" aria-label="{{t:تصغير|Zoom out}}">{{icon:minus}}</button>
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="zoom-in" aria-label="{{t:تكبير|Zoom in}}">{{icon:plus}}</button>
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="close" aria-label="{{t:إغلاق|Close}}">{{icon:close}}</button>
      </div>
    </div>
    <div class="ak-viewer__stage" tabindex="0" role="region" aria-label="{{t:الصورة المعروضة|Picture on show}}">
      <figure class="ak-viewer__slide">
        <div class="ak-viewer__media">{{illustration:onboarding-send|{{t:إرسال الطلب: الورقة تدخل إلى نافذة الاستلام|Sending a request: the sheet goes into the counter}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:إرسال الطلب: الورقة تدخل إلى نافذة الاستلام|Sending a request: the sheet goes into the counter}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:onboarding-follow|{{t:متابعة الطلب: الكبسولة تمر على ثلاث محطات|Following it: the capsule passes three stations}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:متابعة الطلب: الكبسولة تمر على ثلاث محطات|Following it: the capsule passes three stations}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:onboarding-answer|{{t:استلام الرد في الصينية مع ختمه|The sealed reply arrives in the tray}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:استلام الرد في الصينية مع ختمه|The sealed reply arrives in the tray}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:landing-hero|{{t:الغرفة كاملة: الإرسال والحفظ والرد|The whole room: sending, keeping and answering}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:الغرفة كاملة: الإرسال والحفظ والرد|The whole room: sending, keeping and answering}}</figcaption>
      </figure>
    </div>
    <div class="ak-viewer__nav">
      <button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="previous" aria-disabled="true">{{icon:chevron-left}}<span>{{t:السابقة|Previous}}</span></button>
      <button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="next"><span>{{t:التالية|Next}}</span>{{icon:chevron-right}}</button>
    </div>
  </dialog>
<div class="pv-stage">
  <dialog class="ak-dialog ak-viewer" open aria-labelledby="{{id:at}}" data-ak-component="MediaViewer" data-ak-variant="pictures" data-zoom="1">
    <div class="ak-viewer__bar">
      <h2 class="heading-sm" id="{{id:at}}">{{t:صور دليل البداية|Getting started pictures}}</h2>
      <p class="ak-viewer__count caption" role="status" data-ak-count="{{t:#n من #total|#n of #total}}">{{t:2 من 4|2 of 4}}</p>
      <p class="ak-sr-only" role="status" data-ak-viewer-live></p>
      <div class="ak-viewer__tools">
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="zoom-out" aria-disabled="true" aria-label="{{t:تصغير|Zoom out}}">{{icon:minus}}</button>
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="zoom-in" aria-label="{{t:تكبير|Zoom in}}">{{icon:plus}}</button>
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="close" aria-label="{{t:إغلاق|Close}}">{{icon:close}}</button>
      </div>
    </div>
    <div class="ak-viewer__stage" tabindex="0" role="region" aria-label="{{t:الصورة المعروضة|Picture on show}}">
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:onboarding-send|{{t:إرسال الطلب: الورقة تدخل إلى نافذة الاستلام|Sending a request: the sheet goes into the counter}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:إرسال الطلب: الورقة تدخل إلى نافذة الاستلام|Sending a request: the sheet goes into the counter}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide">
        <div class="ak-viewer__media">{{illustration:onboarding-follow|{{t:متابعة الطلب: الكبسولة تمر على ثلاث محطات|Following it: the capsule passes three stations}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:متابعة الطلب: الكبسولة تمر على ثلاث محطات|Following it: the capsule passes three stations}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:onboarding-answer|{{t:استلام الرد في الصينية مع ختمه|The sealed reply arrives in the tray}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:استلام الرد في الصينية مع ختمه|The sealed reply arrives in the tray}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:landing-hero|{{t:الغرفة كاملة: الإرسال والحفظ والرد|The whole room: sending, keeping and answering}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:الغرفة كاملة: الإرسال والحفظ والرد|The whole room: sending, keeping and answering}}</figcaption>
      </figure>
    </div>
    <div class="ak-viewer__nav">
      <button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="previous">{{icon:chevron-left}}<span>{{t:السابقة|Previous}}</span></button>
      <button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="next"><span>{{t:التالية|Next}}</span>{{icon:chevron-right}}</button>
    </div>
  </dialog>
</div>
<div class="pv-stage">
  <dialog class="ak-dialog ak-viewer" open aria-labelledby="{{id:bt}}" data-ak-component="MediaViewer" data-ak-variant="loading" data-zoom="1">
    <div class="ak-viewer__bar">
      <h2 class="heading-sm" id="{{id:bt}}">{{t:صور دليل البداية|Getting started pictures}}</h2>
      <p class="ak-viewer__count caption" role="status" data-ak-count="{{t:#n من #total|#n of #total}}">{{t:3 من 4|3 of 4}}</p>
      <p class="ak-sr-only" role="status" data-ak-viewer-live></p>
      <div class="ak-viewer__tools">
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="zoom-out" aria-disabled="true" aria-label="{{t:تصغير|Zoom out}}">{{icon:minus}}</button>
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="zoom-in" aria-label="{{t:تكبير|Zoom in}}">{{icon:plus}}</button>
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="close" aria-label="{{t:إغلاق|Close}}">{{icon:close}}</button>
      </div>
    </div>
    <div class="ak-viewer__stage" tabindex="0" role="region" aria-label="{{t:الصورة المعروضة|Picture on show}}">
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:onboarding-send|{{t:إرسال الطلب: الورقة تدخل إلى نافذة الاستلام|Sending a request: the sheet goes into the counter}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:إرسال الطلب: الورقة تدخل إلى نافذة الاستلام|Sending a request: the sheet goes into the counter}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:onboarding-follow|{{t:متابعة الطلب: الكبسولة تمر على ثلاث محطات|Following it: the capsule passes three stations}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:متابعة الطلب: الكبسولة تمر على ثلاث محطات|Following it: the capsule passes three stations}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide" data-state="loading">
        <div class="ak-viewer__media">{{illustration:onboarding-answer|{{t:استلام الرد في الصينية مع ختمه|The sealed reply arrives in the tray}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:استلام الرد في الصينية مع ختمه|The sealed reply arrives in the tray}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:landing-hero|{{t:الغرفة كاملة: الإرسال والحفظ والرد|The whole room: sending, keeping and answering}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:الغرفة كاملة: الإرسال والحفظ والرد|The whole room: sending, keeping and answering}}</figcaption>
      </figure>
    </div>
    <div class="ak-viewer__nav">
      <button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="previous">{{icon:chevron-left}}<span>{{t:السابقة|Previous}}</span></button>
      <button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="next"><span>{{t:التالية|Next}}</span>{{icon:chevron-right}}</button>
    </div>
  </dialog>
</div>
<div class="pv-stage">
  <dialog class="ak-dialog ak-viewer" open aria-labelledby="{{id:ct}}" data-ak-component="MediaViewer" data-ak-variant="error" data-zoom="1">
    <div class="ak-viewer__bar">
      <h2 class="heading-sm" id="{{id:ct}}">{{t:صور دليل البداية|Getting started pictures}}</h2>
      <p class="ak-viewer__count caption" role="status" data-ak-count="{{t:#n من #total|#n of #total}}">{{t:4 من 4|4 of 4}}</p>
      <p class="ak-sr-only" role="status" data-ak-viewer-live></p>
      <div class="ak-viewer__tools">
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="zoom-out" aria-disabled="true" aria-label="{{t:تصغير|Zoom out}}">{{icon:minus}}</button>
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="zoom-in" aria-label="{{t:تكبير|Zoom in}}">{{icon:plus}}</button>
        <button type="button" class="ak-iconbtn" data-variant="ghost" data-ak-viewer="close" aria-label="{{t:إغلاق|Close}}">{{icon:close}}</button>
      </div>
    </div>
    <div class="ak-viewer__stage" tabindex="0" role="region" aria-label="{{t:الصورة المعروضة|Picture on show}}">
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:onboarding-send|{{t:إرسال الطلب: الورقة تدخل إلى نافذة الاستلام|Sending a request: the sheet goes into the counter}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:إرسال الطلب: الورقة تدخل إلى نافذة الاستلام|Sending a request: the sheet goes into the counter}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:onboarding-follow|{{t:متابعة الطلب: الكبسولة تمر على ثلاث محطات|Following it: the capsule passes three stations}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:متابعة الطلب: الكبسولة تمر على ثلاث محطات|Following it: the capsule passes three stations}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide" hidden>
        <div class="ak-viewer__media">{{illustration:onboarding-answer|{{t:استلام الرد في الصينية مع ختمه|The sealed reply arrives in the tray}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:استلام الرد في الصينية مع ختمه|The sealed reply arrives in the tray}}</figcaption>
      </figure>
      <figure class="ak-viewer__slide" data-state="error">
        <div class="ak-viewer__media">{{illustration:landing-hero|{{t:الغرفة كاملة: الإرسال والحفظ والرد|The whole room: sending, keeping and answering}}}}</div>
        <div class="ak-viewer__state" data-for="loading"><span class="ak-spinner" aria-hidden="true"></span><p class="body-sm">{{t:جارٍ تحميل الصورة…|Loading the picture…}}</p></div>
        <div class="ak-viewer__state" data-for="error">{{icon:alert-octagon}}<p class="body-sm">{{t:تعذّر تحميل الصورة. تحقق من الاتصال.|The picture did not load. Check the connection.}}</p><button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="retry">{{t:إعادة المحاولة|Try again}}</button></div>
        <figcaption class="body-sm">{{t:الغرفة كاملة: الإرسال والحفظ والرد|The whole room: sending, keeping and answering}}</figcaption>
      </figure>
    </div>
    <div class="ak-viewer__nav">
      <button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="previous">{{icon:chevron-left}}<span>{{t:السابقة|Previous}}</span></button>
      <button type="button" class="ak-btn" data-variant="secondary" data-ak-viewer="next" aria-disabled="true"><span>{{t:التالية|Next}}</span>{{icon:chevron-right}}</button>
    </div>
  </dialog>
</div>
<!--/PANEL-->
<script>
/* Media viewer behaviour: it opens from any element with data-ak-view="<id of the dialog>" at item data-ak-view-at, and closing gives the focus back to that
   element. Previous, next, Home, End, the arrow keys and a swipe follow the reading direction; + and - zoom. A zoomed picture is moved, not changed.
   An <img> sets its own loading and error state; for a video or any other content the product sets data-state="loading" or "error" on the item and takes it away.
   The words of the state are announced. Try again sends "ak-retry" (detail: index); an <img> is loaded again by itself, the rest is loaded by the product.
   The dialog itself keeps the focus inside and closes with Escape. */
document.querySelectorAll('dialog[data-ak-component="MediaViewer"]:not([data-ready])').forEach(function (root) {
  root.setAttribute('data-ready', '');
  var slides = [].slice.call(root.querySelectorAll('.ak-viewer__slide')), stage = root.querySelector('.ak-viewer__stage'), count = root.querySelector('[data-ak-count]'), live = root.querySelector('[data-ak-viewer-live]');
  var part = function (name) { return root.querySelector('[data-ak-viewer="' + name + '"]'); };
  var at = Math.max(0, slides.findIndex(function (s) { return !s.hidden; })), opener = null, from = null;
  var zoomed = function () { return root.getAttribute('data-zoom') === '2'; };
  var zoom = function (on) {
    root.setAttribute('data-zoom', on ? '2' : '1');
    part('zoom-in').setAttribute('aria-disabled', String(on)); part('zoom-out').setAttribute('aria-disabled', String(!on));
  };
  var tell = function () {
    var state = slides[at].getAttribute('data-state'), words = state && slides[at].querySelector('.ak-viewer__state[data-for="' + state + '"] p');
    live.textContent = root.open && words ? words.textContent : '';
  };
  var show = function (to) {
    /* the button that has the focus may leave with its picture; the keys go on from the picture area */
    if (to !== at && stage.contains(document.activeElement)) stage.focus();
    at = Math.max(0, Math.min(slides.length - 1, to));
    slides.forEach(function (s, i) { s.hidden = i !== at; });
    root.querySelectorAll('video').forEach(function (v) { v.pause(); });
    zoom(false); stage.scrollTop = 0;
    count.textContent = count.getAttribute('data-ak-count').replace('#n', at + 1).replace('#total', slides.length);
    part('previous').setAttribute('aria-disabled', String(at === 0)); part('next').setAttribute('aria-disabled', String(at === slides.length - 1));
    tell();
  };
  var forward = function () { return getComputedStyle(root).direction === 'rtl' ? -1 : 1; };
  slides.forEach(function (slide) {
    new MutationObserver(tell).observe(slide, { attributes: true, attributeFilter: ['data-state'] });
    var img = slide.querySelector('img'); if (!img) return;
    var settle = function () { if (img.naturalWidth) slide.removeAttribute('data-state'); else slide.setAttribute('data-state', 'error'); };
    if (img.complete) settle(); else slide.setAttribute('data-state', 'loading');
    img.addEventListener('load', settle); img.addEventListener('error', settle);
  });
  root.addEventListener('click', function (e) {
    var button = e.target.closest('[data-ak-viewer]'); if (!button || button.getAttribute('aria-disabled') === 'true') return;
    var what = button.getAttribute('data-ak-viewer');
    if (what === 'previous') show(at - 1);
    if (what === 'next') show(at + 1);
    if (what === 'zoom-in') zoom(true);
    if (what === 'zoom-out') zoom(false);
    if (what === 'close') root.close();
    if (what === 'retry') {
      var slide = button.closest('.ak-viewer__slide'), img = slide.querySelector('img');
      stage.focus(); /* the button goes away with the error */
      if (img) { slide.setAttribute('data-state', 'loading'); img.src = img.src; }
      root.dispatchEvent(new CustomEvent('ak-retry', { bubbles: true, detail: { index: at } }));
    }
  });
  root.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('video, input, textarea')) return;
    if (e.key === '+' || e.key === '=') zoom(true);
    else if (e.key === '-' || e.key === '0') zoom(false);
    else if (zoomed() && e.target === stage) return; /* the keys scroll the zoomed picture */
    else if (e.key === 'ArrowRight') show(at + forward());
    else if (e.key === 'ArrowLeft') show(at - forward());
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(slides.length - 1);
    else return;
    e.preventDefault();
  });
  stage.addEventListener('pointerdown', function (e) { from = e.isPrimary && !zoomed() && !e.target.closest('button, a, video') ? { x: e.clientX, y: e.clientY } : null; });
  stage.addEventListener('pointercancel', function () { from = null; });
  stage.addEventListener('pointerup', function (e) {
    if (!from) return;
    var x = e.clientX - from.x, y = e.clientY - from.y; from = null;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y)) show(at + (x < 0 ? 1 : -1) * forward());
  });
  stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
  root.addEventListener('close', function () { root.querySelectorAll('video').forEach(function (v) { v.pause(); }); tell(); if (opener) opener.focus(); });
  if (root.id) document.querySelectorAll('[data-ak-view="' + root.id + '"]').forEach(function (button) {
    button.addEventListener('click', function () { opener = button; show(Number(button.getAttribute('data-ak-view-at')) || 0); root.showModal(); stage.focus(); tell(); });
  });
  show(at);
});
</script>
