<!-- @dsCard group="Data" height=682 subtitle="AI assistant: labelled as AI, sources on answers, feedback, stop generating, suggestions, keyboard composer; log announces new messages politely" -->
<!--PANEL-->
<p class="pv-title overline">{{t:محادثة المساعد|Assistant chat}}</p>
<section class="ak-chat body-sm" aria-label="{{t:المساعد|Assistant}}" data-ak-component="AssistantChat" data-ak-variant="conversation">
  <div class="ak-chat__log" role="log" aria-live="polite" aria-relevant="additions">
    <div class="ak-msg" data-from="user"><div class="ak-msg__bubble"><p>{{t:ما الطلبات التي ما زالت تنتظر المراجعة؟|Which requests are still waiting for review?}}</p></div></div>
    <div class="ak-msg" data-from="assistant">
      <p class="ak-msg__who caption">{{icon:sparkle}}<span>{{t:المساعد (ذكاء اصطناعي)|Assistant (AI)}}</span></p>
      <div class="ak-msg__bubble"><p>{{t:طلب واحد ينتظر: <span class="ak-id">REQ-2026-004815</span>، تحديث السياسة في مشروع الأرز، أُرسل في 2 مارس ومعه مستندان. المراجع هو عمر نبيل.|One request is waiting: <span class="ak-id">REQ-2026-004815</span>, Policy update in Project Cedar, sent on 2 March with 2 documents. The reviewer is Omar Nabil.}}</p>
        <ul class="ak-msg__sources caption" aria-label="{{t:المصادر|Sources}}"><li><a href="#">{{icon:list}}<span>{{t:قائمة الطلبات|Requests list}}</span></a></li><li><a href="#">{{icon:file}}<span>{{t:قواعد المراجعة 2027|Review rules 2027}}</span></a></li></ul></div>
      <div class="ak-msg__tools"><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:نسخ الإجابة|Copy answer}}">{{icon:copy}}</button><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-pressed="false" aria-label="{{t:إجابة مفيدة|Helpful answer}}">{{icon:thumb-up}}</button><button class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-pressed="false" aria-label="{{t:إجابة غير مفيدة|Not helpful}}">{{icon:thumb-down}}</button></div>
    </div>
    <div class="ak-msg" data-from="user"><div class="ak-msg__bubble"><p>{{t:ذكّر عمر نبيل بهذا الطلب|Remind Omar Nabil about this request}}</p></div></div>
    <div class="ak-msg" data-from="assistant" aria-busy="true"><p class="ak-msg__who caption">{{icon:sparkle}}<span>{{t:المساعد يكتب…|Assistant is writing…}}</span></p><div class="ak-msg__bubble"><span class="ak-typing" aria-hidden="true"><i></i><i></i><i></i></span></div></div>
  </div>
  <form class="ak-chat__composer" aria-label="{{t:رسالة إلى المساعد|Message the assistant}}">
    <div class="ak-chat__suggest caption"><button type="button">{{t:اعرض طلباتي الأخرى|Show my other requests}}</button><button type="button">{{t:لخّص المستندين|Summarize both documents}}</button></div>
    <div class="ak-control" data-multiline data-ak-state="focus"><textarea rows="1" aria-label="{{t:رسالتك|Your message}}" placeholder="{{t:اسأل عن الطلبات أو المستندات|Ask about requests or documents}}"></textarea><button class="ak-iconbtn" data-variant="secondary" type="button" aria-label="{{t:إيقاف الكتابة|Stop generating}}">{{icon:stop}}</button></div>
    <p class="ak-chat__note caption">{{t:قد يخطئ المساعد. لا يرسل أي طلب أو رسالة إلا بعد تأكيدك.|The assistant can make mistakes. It never sends a request or a message without your confirmation.}}</p>
  </form>
</section>
<!--/PANEL-->
