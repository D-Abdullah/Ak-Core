<!-- @dsCard group="Forms" height=337 subtitle="One field, clear value and frequency, consent wording, double opt-in confirmation; error at the field" -->
<!--PANEL-->
<p class="pv-title overline">{{t:الاشتراك في النشرة|Newsletter signup}}</p>
<form class="ak-newsletter" data-ak-component="NewsletterSignup" data-ak-variant="default" novalidate>
  <h3 class="heading-sm">{{t:تحديثات المنتج وأدلة جديدة، مرة في الشهر|Product updates and new guides, once a month}}</h3>
  <div class="ak-newsletter__row"><div class="ak-control" data-invalid><label class="ak-sr-only" for="{{id:e}}">{{t:البريد الإلكتروني|Email address}}</label><input id="{{id:e}}" type="email" autocomplete="email" dir="ltr" value="mona@example" aria-invalid="true" aria-describedby="{{id:er}}"></div><button class="ak-btn" data-variant="primary">{{t:اشترك|Subscribe}}</button></div>
  <p class="ak-field__error caption" id="{{id:er}}">{{icon:alert-octagon}}<span>{{t:أكمل عنوان البريد (مثل <bdi>layla@example.com</bdi>)|Complete the email address (like <bdi>layla@example.com</bdi>)}}</span></p>
  <p class="caption ak-field__hint">{{t:يمكنك إلغاء الاشتراك من أي رسالة. لن نشارك بريدك.|Unsubscribe from any email. We never share your address.}}</p>
</form>
<p class="ak-inline caption" data-tone="success" role="status" data-ak-component="NewsletterSignup" data-ak-variant="sent">{{icon:mail}}<span>{{t:أرسلنا رابط تأكيد إلى بريدك. افتحه لتفعيل الاشتراك.|We sent a confirmation link to your inbox. Open it to start your subscription.}}</span></p>
<!--/PANEL-->
