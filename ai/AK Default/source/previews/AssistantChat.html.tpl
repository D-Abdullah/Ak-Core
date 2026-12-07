<!-- @dsCard group="Data" height=682 subtitle="AI assistant: labelled as AI, sources on answers, feedback, stop generating, suggestions, keyboard composer; log announces new messages politely" -->
<!--PANEL-->
<p class="pv-title overline">{{t:المساعد الذكي|Assistant chat}}</p>
<section class="ak-chat body-sm" aria-label="{{t:المساعد|Assistant}}" data-ak-component="AssistantChat" data-ak-variant="conversation">
  <div class="ak-chat__log" role="log" aria-live="polite" aria-relevant="additions">
    <div class="ak-msg" data-from="user"><div class="ak-msg__bubble"><p>{{t:ما القاعات المتاحة يوم 14 مارس لـ 180 ضيفًا؟|Which venues are free on 14 March for 180 guests?}}</p></div></div>
    <div class="ak-msg" data-from="assistant">
      <p class="ak-msg__who caption">{{icon:sparkle}}<span>{{t:المساعد (ذكاء اصطناعي)|Assistant (AI)}}</span></p>
      <div class="ak-msg__bubble"><p>{{t:قاعتان متاحتان: قاعة النيل الكبرى (حتى 400 ضيف، من 280 ج.م. للضيف) وحديقة الزمالك (حتى 220 ضيفًا، من 380 ج.م.).|Two venues are free: Grand Nile Hall (up to 400 guests, from EGP 280 per guest) and Zamalek Garden (up to 220 guests, from EGP 380).}}</p>
        <ul class="ak-msg__sources caption" aria-label="{{t:المصادر|Sources}}"><li><a href="#">{{icon:calendar}}<span>{{t:تقويم التوفر|Availability calendar}}</span></a></li><li><a href="#">{{icon:file}}<span>{{t:قائمة أسعار 2027|2027 price list}}</span></a></li></ul></div>
      <div class="ak-msg__tools"><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:نسخ الإجابة|Copy answer}}">{{icon:copy}}</button><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-pressed="false" aria-label="{{t:إجابة مفيدة|Helpful answer}}">{{icon:thumb-up}}</button><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-pressed="false" aria-label="{{t:إجابة غير مفيدة|Not helpful}}">{{icon:thumb-down}}</button></div>
    </div>
    <div class="ak-msg" data-from="user"><div class="ak-msg__bubble"><p>{{t:احجز قاعة النيل مبدئيًا|Hold Grand Nile Hall for me}}</p></div></div>
    <div class="ak-msg" data-from="assistant" aria-busy="true"><p class="ak-msg__who caption">{{icon:sparkle}}<span>{{t:المساعد يكتب…|Assistant is writing…}}</span></p><div class="ak-msg__bubble"><span class="ak-typing" aria-hidden="true"><i></i><i></i><i></i></span></div></div>
  </div>
  <form class="ak-chat__composer" aria-label="{{t:رسالة إلى المساعد|Message the assistant}}">
    <div class="ak-chat__suggest caption"><button type="button">{{t:اعرض الأسعار مع الضيافة|Show prices with catering}}</button><button type="button">{{t:قارن القاعتين|Compare both venues}}</button></div>
    <div class="ak-control" data-multiline data-ak-state="focus"><textarea rows="1" aria-label="{{t:رسالتك|Your message}}" placeholder="{{t:اسأل عن الحجوزات أو القاعات|Ask about bookings or venues}}"></textarea><button class="ak-iconbtn" data-variant="secondary" type="button" aria-label="{{t:إيقاف الكتابة|Stop generating}}">{{icon:stop}}</button></div>
    <p class="ak-chat__note caption">{{t:قد يخطئ المساعد. لا يُنفّذ أي حجز أو دفع إلا بعد تأكيدك.|The assistant can make mistakes. It never books or pays without your confirmation.}}</p>
  </form>
</section>
<!--/PANEL-->
