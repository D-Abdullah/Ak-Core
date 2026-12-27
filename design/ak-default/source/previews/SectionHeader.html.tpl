<!-- @dsCard group="Marketing" height=1650 subtitle="Overline in signature color, heading, one-sentence lead, optional link; start-aligned by default; the three motion levels side by side, with a replay button" -->
<!--PANEL-->
<p class="pv-title overline">{{t:رأس القسم|Section header}}</p>
<header class="ak-sechead" data-ak-component="SectionHeader" data-ak-variant="start">
  <p class="ak-sechead__overline overline">{{t:المشاريع|Projects}}</p>
  <h2 class="heading-lg">{{t:كل مستند في مكان استخدامه|Every document where it is used}}</h2>
  <p class="ak-sechead__lead body-lg">{{t:الطلبات والملفات والقرارات تبقى معًا، فلا يبحث أحد في البريد.|Requests, files and decisions stay together, so nobody has to search their email.}}</p>
  <a class="ak-link body-md" data-standalone href="#">{{t:عرض كل المشاريع|See all projects}}</a>
</header>
<hr class="ak-divider">
<div class="ak-stack" data-ak-component="SectionHeader" data-ak-variant="motion">
  <div class="ak-sechead">
    <h3 class="heading-md">{{t:ثلاثة مستويات للحركة|Three motion levels}}</h3>
    <p class="ak-sechead__lead body-md">{{t:يدخل القسم ثم تتبعه عناصره. وإذا كان جهازك يطلب تقليل الحركة، يظهر كل شيء في مكانه فورًا.|The section comes in, then its items follow. If your device asks for less motion, everything is in place at once.}}</p>
  </div>
  <div><button type="button" class="ak-btn" data-variant="secondary" data-replay>{{t:إعادة العرض|Play again}}</button></div>
  <div class="ak-card-grid" data-stage>
  <div class="pv-stack" data-ak-motion="quiet">
    <p class="label">{{t:هادئ: للوحات الإدارة|Quiet: admin tools}}</p>
    <div class="ak-sechead ak-reveal" data-ak-play="load">
      <h4 class="heading-md">{{t:هذا الأسبوع في مشروع أطلس|This week in Project Atlas}}</h4>
      <ul class="ak-list ak-stagger" data-ak-play="load">
        <li class="ak-list__item"><span class="ak-list__text"><span class="body-md">{{t:اعتُمدت الرسومات النهائية|Final drawings approved}}</span></span><span class="ak-list__meta caption">{{t:اليوم|Today}}</span></li>
        <li class="ak-list__item"><span class="ak-list__text"><span class="body-md">{{t:أُضيف تعليقان على العقد|Two comments on the contract}}</span></span><span class="ak-list__meta caption">{{t:أمس|Yesterday}}</span></li>
        <li class="ak-list__item"><span class="ak-list__text"><span class="body-md">{{t:أُرسلت الفاتورة الأولى|First invoice sent}}</span></span><span class="ak-list__meta caption">{{t:الاثنين|Monday}}</span></li>
      </ul>
    </div>
  </div>
  <div class="pv-stack" data-ak-motion="standard">
    <p class="label">{{t:قياسي: للمنتج والتطبيق|Standard: product pages and app}}</p>
    <div class="ak-sechead ak-reveal" data-ak-play="load">
      <h4 class="heading-md">{{t:هذا الأسبوع في مشروع أطلس|This week in Project Atlas}}</h4>
      <ul class="ak-list ak-stagger" data-ak-play="load">
        <li class="ak-list__item"><span class="ak-list__text"><span class="body-md">{{t:اعتُمدت الرسومات النهائية|Final drawings approved}}</span></span><span class="ak-list__meta caption">{{t:اليوم|Today}}</span></li>
        <li class="ak-list__item"><span class="ak-list__text"><span class="body-md">{{t:أُضيف تعليقان على العقد|Two comments on the contract}}</span></span><span class="ak-list__meta caption">{{t:أمس|Yesterday}}</span></li>
        <li class="ak-list__item"><span class="ak-list__text"><span class="body-md">{{t:أُرسلت الفاتورة الأولى|First invoice sent}}</span></span><span class="ak-list__meta caption">{{t:الاثنين|Monday}}</span></li>
      </ul>
    </div>
  </div>
  <div class="pv-stack" data-ak-motion="expressive">
    <p class="label">{{t:تعبيري: لصفحات التسويق|Expressive: marketing pages}}</p>
    <div class="ak-sechead ak-reveal" data-ak-play="load">
      <h4 class="heading-md">{{t:هذا الأسبوع في مشروع أطلس|This week in Project Atlas}}</h4>
      <ul class="ak-list ak-stagger" data-ak-play="load">
        <li class="ak-list__item"><span class="ak-list__text"><span class="body-md">{{t:اعتُمدت الرسومات النهائية|Final drawings approved}}</span></span><span class="ak-list__meta caption">{{t:اليوم|Today}}</span></li>
        <li class="ak-list__item"><span class="ak-list__text"><span class="body-md">{{t:أُضيف تعليقان على العقد|Two comments on the contract}}</span></span><span class="ak-list__meta caption">{{t:أمس|Yesterday}}</span></li>
        <li class="ak-list__item"><span class="ak-list__text"><span class="body-md">{{t:أُرسلت الفاتورة الأولى|First invoice sent}}</span></span><span class="ak-list__meta caption">{{t:الاثنين|Monday}}</span></li>
      </ul>
    </div>
  </div>
  </div>
</div>
<!--/PANEL-->
<!--STACK-->
<script>document.querySelectorAll('[data-replay]').forEach(function (b) { b.addEventListener('click', function () { var stage = b.parentElement.parentElement.querySelector('[data-stage]'); stage.replaceWith(stage.cloneNode(true)); }); });</script>
