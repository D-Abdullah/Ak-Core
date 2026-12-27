<!-- @dsCard group="Templates" height=2000 subtitle="One email frame for a receipt, a code and a reminder: tables, 600 px at most, no picture, no script. The build writes each message in Arabic and English to exports/email/; not tried in a real email program" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:قالب البريد|Email template}}</p>
  <main class="ak-com-mails">
    <h1 class="ak-sr-only">{{t:رسائل البريد|Email messages}}</h1>
    <section class="ak-com-mailbox" aria-labelledby="{{id:receipt}}">
      <h2 class="label" id="{{id:receipt}}">{{t:إيصال دفع|Payment receipt}}</h2>
      <table class="ak-com-mail body-md" role="presentation" data-ak-mail="receipt" data-ak-component="TemplateEmail" data-ak-variant="receipt">
          <tbody>
            <tr><td class="ak-com-mail__cell ak-com-mail__top"><strong class="ak-com-mail__brand">{{t:اسم العلامة|Brand name}}</strong></td></tr>
            <tr><td class="ak-com-mail__cell"><h3 class="heading-md">{{t:وصلتنا دفعتك للطلب 1051|We received your payment for request 1051}}</h3></td></tr>
            <tr><td class="ak-com-mail__cell"><p>{{t:مرحبًا ليلى، هذا إيصال «مراجعة التقرير السنوي»، بتاريخ {{date:2027-04-04}}.|Hello Layla, this is your receipt for “Annual report review”, dated {{date:2027-04-04}}.}}</p></td></tr>
            <tr><td class="ak-com-mail__cell"><table class="ak-com-mail__lines body-sm"><tbody><tr><th scope="row">{{t:مراجعة التقرير السنوي|Annual report review}}</th><td data-com-row><bdi>{{money:450}}</bdi></td></tr><tr><th scope="row">{{t:مراجعة ثانية|Second review}}</th><td data-com-row><bdi>{{money:300}}</bdi></td></tr><tr><th scope="row">{{t:تصدير البيانات|Data export}}</th><td data-com-row><bdi>{{money:150}}</bdi></td></tr><tr><th scope="row">{{t:خصم العضوية|Member discount}}</th><td data-com-row><bdi>{{money:-90}}</bdi></td></tr><tr><th scope="row">{{t:الضريبة|Tax}}</th><td data-com-row><bdi>{{money:121.50}}</bdi></td></tr><tr><th scope="row">{{t:رسوم المعالجة|Processing fee}}</th><td data-com-row><bdi>{{money:18}}</bdi></td></tr><tr class="ak-com-mail__sum"><th scope="row">{{t:المدفوع|Paid}}</th><td data-com-total><bdi>{{money:949.50}}</bdi></td></tr></tbody></table></td></tr>
            <tr><td class="ak-com-mail__cell"><table class="ak-com-mail__action" role="presentation"><tbody><tr><td class="label"><a href="https://example.com/invoices/INV-2027-0042">{{t:عرض الفاتورة|View the invoice}}</a></td></tr></tbody></table></td></tr>
            <tr><td class="ak-com-mail__cell"><p class="body-sm">{{t:إن لم يعمل الزر، انسخ هذا العنوان:|If the button does not work, copy this address:}} <bdi dir="ltr">https://example.com/invoices/INV-2027-0042</bdi></p></td></tr>
            <tr><td class="ak-com-mail__cell ak-com-mail__foot"><p class="caption">{{t:وصلتك هذه الرسالة لأنك دفعت من حسابك. الأسعار للعرض.|You get this message because you paid from your account. Sample prices.}}</p><p class="caption">{{t:اسم العلامة، عنوان تجريبي، المدينة|Brand name, sample address, City}}</p></td></tr>
          </tbody>
      </table>
    </section>
    <section class="ak-com-mailbox" aria-labelledby="{{id:code}}">
      <h2 class="label" id="{{id:code}}">{{t:رمز الدخول|Sign-in code}}</h2>
      <table class="ak-com-mail body-md" role="presentation" data-ak-mail="code" data-ak-component="TemplateEmail" data-ak-variant="code">
          <tbody>
            <tr><td class="ak-com-mail__cell ak-com-mail__top"><strong class="ak-com-mail__brand">{{t:اسم العلامة|Brand name}}</strong></td></tr>
            <tr><td class="ak-com-mail__cell"><h3 class="heading-md">{{t:رمز الدخول إلى حسابك|Your sign-in code}}</h3></td></tr>
            <tr><td class="ak-com-mail__cell"><p>{{t:أدخل هذا الرمز في صفحة الدخول خلال 10 دقائق.|Type this code on the sign-in page within 10 minutes.}}</p></td></tr>
            <tr><td class="ak-com-mail__cell"><p class="ak-com-mail__code heading-xl"><bdi dir="ltr">482 917</bdi></p></td></tr>
            <tr><td class="ak-com-mail__cell"><p>{{t:لم تطلب الرمز؟ تجاهل الرسالة، فلا يدخل أحد إلى حسابك من دونه. ولن نطلبه منك أبدًا.|Did not ask for it? Ignore this message: nobody gets into your account without the code. We never ask you for it.}}</p></td></tr>
            <tr><td class="ak-com-mail__cell ak-com-mail__foot"><p class="caption">{{t:رمز تجريبي لمرة واحدة.|A sample one-time code.}}</p><p class="caption">{{t:اسم العلامة، عنوان تجريبي، المدينة|Brand name, sample address, City}}</p></td></tr>
          </tbody>
      </table>
    </section>
    <section class="ak-com-mailbox" aria-labelledby="{{id:reminder}}">
      <h2 class="label" id="{{id:reminder}}">{{t:تذكير بموعد|Due date reminder}}</h2>
      <table class="ak-com-mail body-md" role="presentation" data-ak-mail="reminder" data-ak-component="TemplateEmail" data-ak-variant="reminder">
          <tbody>
            <tr><td class="ak-com-mail__cell ak-com-mail__top"><strong class="ak-com-mail__brand">{{t:اسم العلامة|Brand name}}</strong></td></tr>
            <tr><td class="ak-com-mail__cell"><h3 class="heading-md">{{t:الطلب 1039 مستحق يوم {{date:2027-03-07}}|Request 1039 is due on {{date:2027-03-07}}}}</h3></td></tr>
            <tr><td class="ak-com-mail__cell"><p>{{t:جواب «قائمة فحص الجودة» ينتظر مراجعتك قبل إرساله. الموعد آخر يوم {{date:2027-03-07}} بتوقيت <bdi dir="ltr">UTC+02:00</bdi>.|The answer on “Quality checklist” is waiting for your review before it is sent. It is due by the end of {{date:2027-03-07}}, <bdi dir="ltr">UTC+02:00</bdi>.}}</p></td></tr>
            <tr><td class="ak-com-mail__cell"><table class="ak-com-mail__action" role="presentation"><tbody><tr><td class="label"><a href="https://example.com/requests/1039">{{t:فتح الطلب|Open the request}}</a></td></tr></tbody></table></td></tr>
            <tr><td class="ak-com-mail__cell"><p class="body-sm">{{t:إن لم يعمل الزر، انسخ هذا العنوان:|If the button does not work, copy this address:}} <bdi dir="ltr">https://example.com/requests/1039</bdi></p></td></tr>
            <tr><td class="ak-com-mail__cell ak-com-mail__foot"><p class="caption">{{t:تصلك التذكيرات لأنك مسؤول عن الطلب. يمكنك إيقافها من الإعدادات.|You get reminders because the request is assigned to you. You can turn them off in settings.}}</p><p class="caption">{{t:اسم العلامة، عنوان تجريبي، المدينة|Brand name, sample address, City}}</p></td></tr>
          </tbody>
      </table>
    </section>
  </main>
<!--/PANEL-->
