<!-- @dsCard group="Data" height=682 subtitle="AI assistant: labelled as AI, sources on answers, feedback, stop generating, suggestions, keyboard composer; log announces new messages politely" -->
<!--PANEL-->
<p class="pv-title overline">{{t:المساعد الذكي|Assistant chat}}</p>
<section class="ak-chat body-sm" aria-label="{{t:المساعد|Assistant}}" data-ak-component="AssistantChat" data-ak-variant="conversation">
  <div class="ak-chat__log" role="log" aria-live="polite" aria-relevant="additions">
    <div class="ak-msg" data-from="user"><div class="ak-msg__bubble"><p>{{t:ما المشاريع التي تتسع لـ 180 وحدة يوم 14 مارس؟|Which projects have room for 180 units on 14 March?}}</p></div></div>
    <div class="ak-msg" data-from="assistant">
      <p class="ak-msg__who caption">{{icon:sparkle}}<span>{{t:المساعد (ذكاء اصطناعي)|Assistant (AI)}}</span></p>
      <div class="ak-msg__bubble"><p>{{t:مشروعان متاحان: مشروع أطلس (حتى 400 وحدة، من {{money:280}} للوحدة) ومشروع الأرز (حتى 220 وحدة، من {{money:380}}).|Two projects have room: Project Atlas (up to 400 units, from {{money:280}} per unit) and Project Cedar (up to 220 units, from {{money:380}}).}}</p>
        <ul class="ak-msg__sources caption" aria-label="{{t:المصادر|Sources}}"><li><a href="#">{{icon:calendar}}<span>{{t:تقويم التوفر|Availability calendar}}</span></a></li><li><a href="#">{{icon:file}}<span>{{t:قائمة أسعار 2027|2027 price list}}</span></a></li></ul></div>
      <div class="ak-msg__tools"><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:نسخ الإجابة|Copy answer}}">{{icon:copy}}</button><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-pressed="false" aria-label="{{t:إجابة مفيدة|Helpful answer}}">{{icon:thumb-up}}</button><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-pressed="false" aria-label="{{t:إجابة غير مفيدة|Not helpful}}">{{icon:thumb-down}}</button></div>
    </div>
    <div class="ak-msg" data-from="user"><div class="ak-msg__bubble"><p>{{t:خصّص لي مكانًا في مشروع أطلس|Reserve Project Atlas for me}}</p></div></div>
    <div class="ak-msg" data-from="assistant" aria-busy="true"><p class="ak-msg__who caption">{{icon:sparkle}}<span>{{t:المساعد يكتب…|Assistant is writing…}}</span></p><div class="ak-msg__bubble"><span class="ak-typing" aria-hidden="true"><i></i><i></i><i></i></span></div></div>
  </div>
  <form class="ak-chat__composer" aria-label="{{t:رسالة إلى المساعد|Message the assistant}}">
    <div class="ak-chat__suggest caption"><button type="button">{{t:اعرض الأسعار مع الدعم|Show prices with support}}</button><button type="button">{{t:قارن المشروعين|Compare both projects}}</button></div>
    <div class="ak-control" data-multiline data-ak-state="focus"><textarea rows="1" aria-label="{{t:رسالتك|Your message}}" placeholder="{{t:اسأل عن الطلبات أو المشاريع|Ask about requests or projects}}"></textarea><button class="ak-iconbtn" data-variant="secondary" type="button" aria-label="{{t:إيقاف الكتابة|Stop generating}}">{{icon:stop}}</button></div>
    <p class="ak-chat__note caption">{{t:قد يخطئ المساعد. لا يُنفّذ أي طلب أو دفع إلا بعد تأكيدك.|The assistant can make mistakes. It never submits or pays without your confirmation.}}</p>
  </form>
</section>
<!--/PANEL-->
