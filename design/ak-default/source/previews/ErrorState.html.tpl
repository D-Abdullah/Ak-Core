<!-- @dsCard group="Feedback" height=443 subtitle="Page or section failed to load: reason in plain words, retry, a way back, reference id for support; filters kept" -->
<!--PANEL-->
<p class="pv-title overline">{{t:حالة خطأ|Error state}}</p>
<section class="ak-state" data-tone="danger" role="alert" data-ak-component="ErrorState" data-ak-variant="load-failed">
  <span class="ak-state__art" aria-hidden="true">{{icon:alert-octagon}}</span>
  <h3 class="heading-md">{{t:تعذّر تحميل الفواتير|Couldn't load invoices}}</h3>
  <p class="body-sm">{{t:الخادم لم يرد في الوقت المحدد. عوامل التصفية محفوظة، ولم يتغير أي شيء.|The server didn't respond in time. Your filters are kept and nothing was changed.}}</p>
  <div class="ak-state__actions"><button class="ak-btn" data-variant="primary">{{icon:refresh}}<span>{{t:إعادة التحميل|Reload}}</span></button><a class="ak-btn" data-variant="ghost" href="#">{{t:العودة إلى النظرة العامة|Back to overview}}</a></div>
  <p class="ak-state__ref caption">{{t:رقم المرجع للدعم:|Support reference:}} <span class="ak-id">ERR-7F3A-21</span></p>
</section>
<!--/PANEL-->
