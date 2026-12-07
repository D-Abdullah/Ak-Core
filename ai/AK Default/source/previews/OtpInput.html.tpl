<!-- @dsCard group="Forms" height=453 subtitle="One input with autocomplete=one-time-code (paste and SMS autofill work), resend timer, wrong-code error" -->
<!--PANEL-->
<p class="pv-title overline">{{t:رمز التحقق|One-time code}}</p>
<div class="ak-field" data-ak-component="OtpInput" data-ak-variant="default">
  <label class="ak-field__label label" for="{{id:a}}">{{t:أدخل الرمز المكوّن من 6 أرقام المرسل إلى|Enter the 6-digit code sent to}} <span class="ak-id">+20 100 ••• 0000</span></label>
  <div class="ak-control ak-otp" data-ak-state="focus"><input id="{{id:a}}" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" value="4829"></div>
  <p class="ak-otp__resend caption">{{t:لم يصلك الرمز؟ يمكنك طلب رمز جديد بعد|Didn't get it? You can request a new code in}} <span class="ak-id">0:45</span></p>
</div>
<div class="ak-field" data-ak-component="OtpInput" data-ak-variant="invalid">
  <label class="ak-field__label label" for="{{id:b}}">{{t:رمز التحقق|Verification code}}</label>
  <div class="ak-control ak-otp" data-invalid><input id="{{id:b}}" inputmode="numeric" autocomplete="one-time-code" maxlength="6" value="482917" aria-invalid="true" aria-describedby="{{id:be}}"></div>
  <p class="ak-field__error caption" id="{{id:be}}">{{icon:alert-octagon}}<span>{{t:الرمز غير صحيح أو منتهي. اطلب رمزًا جديدًا.|That code is wrong or has expired. Request a new one.}}</span></p>
  <p class="ak-otp__resend caption"><button class="ak-btn" data-variant="link" data-size="sm">{{t:إرسال رمز جديد|Send a new code}}</button></p>
</div>
<!--/PANEL-->
