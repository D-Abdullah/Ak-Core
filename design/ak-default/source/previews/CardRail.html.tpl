<!-- @dsCard group="Data" height=760 subtitle="A row of cards that scrolls sideways and snaps: the next card peeks in, buttons and keys move one card, the position is announced; on wide screens it can be a grid; it never moves by itself" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:شريط البطاقات|Card rail}}</p>
<section class="ak-rail" data-ak-component="CardRail" data-ak-variant="scroll" aria-labelledby="{{id:r}}">
  <div class="ak-rail__head">
    <h3 class="heading-sm" id="{{id:r}}">{{t:المستندات الأخيرة|Recent documents}}</h3>
    <div class="ak-rail__controls">
      <p class="ak-rail__count caption" role="status" data-ak-count="{{t:البطاقة #n من #total|Card #n of #total}}">{{t:البطاقة 1 من 8|Card 1 of 8}}</p>
      <button type="button" class="ak-iconbtn" data-variant="secondary" data-ak-rail-step="-1" aria-controls="{{id:rt}}" aria-disabled="true" aria-label="{{t:البطاقة السابقة|Previous card}}">{{icon:chevron-left}}</button>
      <button type="button" class="ak-iconbtn" data-variant="secondary" data-ak-rail-step="1" aria-controls="{{id:rt}}" aria-label="{{t:البطاقة التالية|Next card}}">{{icon:chevron-right}}</button>
    </div>
  </div>
  <ul class="ak-rail__track" id="{{id:rt}}" tabindex="0" aria-labelledby="{{id:r}}">
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:التقرير السنوي 2026|Annual report 2026}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع أطلس|Project Atlas}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:3 طلبات مفتوحة|3 open requests}}</span><span class="ak-status caption" data-tone="success">{{t:نشط|Active}}</span></div>
    </article></li>
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:قائمة فحص الجودة|Quality checklist}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع الأرز|Project Cedar}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:طلب واحد مفتوح|1 open request}}</span><span class="ak-status caption" data-tone="success">{{t:نشط|Active}}</span></div>
    </article></li>
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:تحديث سياسة المشتريات|Purchasing policy update}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع الأرز|Project Cedar}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:ينتظر المراجعة|Waiting for review}}</span><span class="ak-status caption" data-tone="warning">{{t:قيد المراجعة|In review}}</span></div>
    </article></li>
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:دليل استقبال الزوار|Visitor reception guide}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع دلتا|Project Delta}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:لا طلبات مفتوحة|No open requests}}</span><span class="ak-status caption" data-tone="info">{{t:مسودة|Draft}}</span></div>
    </article></li>
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:خطة الصيانة الربعية|Quarterly maintenance plan}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع أطلس|Project Atlas}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:طلبان مفتوحان|2 open requests}}</span><span class="ak-status caption" data-tone="success">{{t:نشط|Active}}</span></div>
    </article></li>
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:محضر اجتماع مارس|March meeting notes}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع دلتا|Project Delta}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:وُقّع في 9 مارس|Signed 9 March}}</span><span class="ak-status caption" data-tone="success">{{t:نهائي|Final}}</span></div>
    </article></li>
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:استمارة طلب زيارة|Visit request form}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع أطلس|Project Atlas}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:14 ردًا هذا الشهر|14 replies this month}}</span><span class="ak-status caption" data-tone="success">{{t:نشط|Active}}</span></div>
    </article></li>
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:أرشيف عقود 2025|2025 contracts archive}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع الأرز|Project Cedar}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:للقراءة فقط|Read only}}</span><span class="ak-status caption" data-tone="info">{{t:مؤرشف|Archived}}</span></div>
    </article></li>
  </ul>
</section>
<section class="ak-rail" data-ak-component="CardRail" data-ak-variant="grid" aria-labelledby="{{id:g}}">
  <div class="ak-rail__head">
    <h3 class="heading-sm" id="{{id:g}}">{{t:مثبّتة على صفحتك|Pinned to your page}}</h3>
    <div class="ak-rail__controls">
      <p class="ak-rail__count caption" role="status" data-ak-count="{{t:البطاقة #n من #total|Card #n of #total}}">{{t:البطاقة 1 من 4|Card 1 of 4}}</p>
      <button type="button" class="ak-iconbtn" data-variant="secondary" data-ak-rail-step="-1" aria-controls="{{id:gt}}" aria-disabled="true" aria-label="{{t:البطاقة السابقة|Previous card}}">{{icon:chevron-left}}</button>
      <button type="button" class="ak-iconbtn" data-variant="secondary" data-ak-rail-step="1" aria-controls="{{id:gt}}" aria-label="{{t:البطاقة التالية|Next card}}">{{icon:chevron-right}}</button>
    </div>
  </div>
  <ul class="ak-rail__track" id="{{id:gt}}" tabindex="0" aria-labelledby="{{id:g}}">
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:التقرير السنوي 2026|Annual report 2026}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع أطلس|Project Atlas}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:3 طلبات مفتوحة|3 open requests}}</span><span class="ak-status caption" data-tone="success">{{t:نشط|Active}}</span></div>
    </article></li>
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:تحديث سياسة المشتريات|Purchasing policy update}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع الأرز|Project Cedar}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:ينتظر المراجعة|Waiting for review}}</span><span class="ak-status caption" data-tone="warning">{{t:قيد المراجعة|In review}}</span></div>
    </article></li>
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:خطة الصيانة الربعية|Quarterly maintenance plan}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع أطلس|Project Atlas}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:طلبان مفتوحان|2 open requests}}</span><span class="ak-status caption" data-tone="success">{{t:نشط|Active}}</span></div>
    </article></li>
    <li><article class="ak-card">
      <h4 class="heading-sm"><a class="ak-card__link" href="#">{{t:استمارة طلب زيارة|Visit request form}}</a></h4>
      <p class="ak-card__meta caption">{{icon:file}}<span>{{t:مشروع أطلس|Project Atlas}}</span></p>
      <div class="ak-card__foot"><span class="body-sm">{{t:14 ردًا هذا الشهر|14 replies this month}}</span><span class="ak-status caption" data-tone="success">{{t:نشط|Active}}</span></div>
    </article></li>
  </ul>
</section>
<!--/PANEL-->
<script>
/* Card rail behaviour: the two buttons, the Left, Right, Home and End keys, and the position "Card n of total". The row scrolls and snaps without any of it.
   At the end the last cards cannot reach the start edge, so the position is then the last card. Where every card fits (the grid) the row is no tab stop and takes no keys. */
document.querySelectorAll('[data-ak-component="CardRail"]:not([data-ready])').forEach(function (root) {
  root.setAttribute('data-ready', '');
  var track = root.querySelector('.ak-rail__track'), items = [].slice.call(track.children), count = root.querySelector('[data-ak-count]');
  var back = root.querySelector('[data-ak-rail-step="-1"]'), on = root.querySelector('[data-ak-rail-step="1"]');
  var rtl = function () { return getComputedStyle(track).direction === 'rtl'; };
  /* how far a card's start edge is from the start of the visible row: a negative number has been scrolled past */
  var offset = function (item) {
    var t = track.getBoundingClientRect(), i = item.getBoundingClientRect(), pad = parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
    return (rtl() ? t.right - i.right : i.left - t.left) - pad;
  };
  var go = function (item) { if (item) track.scrollBy({ left: (rtl() ? -1 : 1) * offset(item) }); };
  var step = function (by) {
    go(by > 0 ? items.find(function (i) { return offset(i) > 2; }) : items.slice().reverse().find(function (i) { return offset(i) < -2; }));
  };
  var fits = function () { return track.scrollWidth - track.clientWidth <= 2; };
  var update = function () {
    if (!fits()) track.setAttribute('tabindex', '0'); else if (document.activeElement !== track) track.removeAttribute('tabindex');
    var start = Math.abs(track.scrollLeft) <= 2, end = Math.abs(track.scrollLeft) >= track.scrollWidth - track.clientWidth - 2;
    var n = end && !start ? items.length : items.findIndex(function (i) { return offset(i) > -i.offsetWidth / 2; }) + 1;
    var text = count.getAttribute('data-ak-count').replace('#n', n).replace('#total', items.length);
    if (count.textContent !== text) count.textContent = text;
    back.setAttribute('aria-disabled', String(start)); on.setAttribute('aria-disabled', String(end));
  };
  back.addEventListener('click', function () { step(-1); });
  on.addEventListener('click', function () { step(1); });
  track.addEventListener('keydown', function (e) {
    if (fits() || e.target !== track || e.altKey || e.ctrlKey || e.metaKey) return;
    var by = { ArrowLeft: rtl() ? 1 : -1, ArrowRight: rtl() ? -1 : 1 }[e.key];
    if (by) step(by); else if (e.key === 'Home') go(items[0]); else if (e.key === 'End') go(items[items.length - 1]); else return;
    e.preventDefault();
  });
  track.addEventListener('scroll', update, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(update).observe(track); else update();
});
</script>
