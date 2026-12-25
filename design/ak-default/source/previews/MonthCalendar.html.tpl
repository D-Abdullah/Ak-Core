<!-- @dsCard group="Data" height=1400 subtitle="A month that says what each day holds: free, few left, full, closed, a price or a count; loading; nothing free with the next free day; limits; a week strip for phones; the DatePicker grid and keys" -->
<!--PANEL-->
<p class="pv-title overline">{{t:تقويم الشهر|Month calendar}}</p>
<div class="pv-compare">
  <div class="ak-month" data-ak-component="MonthCalendar" data-ak-variant="states">
    <div class="ak-calpop__head"><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-month-step="-1" aria-label="{{t:الشهر السابق|Previous month}}" disabled>{{icon:chevron-left}}</button><h3 class="heading-sm" id="{{id:avail}}" aria-live="polite">{{month:2027-03}}</h3><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-month-step="1" aria-label="{{t:الشهر التالي|Next month}}">{{icon:chevron-right}}</button></div>
    {{cal:2027-03|today=4|sel=16|info=free,1:past,2:past,3:past,8:full,9:full,14:left2,15:left1,22:full,23:left3,5:closed,12:closed,19:closed,26:closed@avail}}
    <p class="ak-month__note" role="status">{{t:اليوم المختار:|Chosen day:}} <bdi data-ak-month-chosen>{{date:2027-03-16}}{{t:، متاح|, free}}</bdi></p>
    <p class="ak-month__note">{{t:يمكن اختيار يوم من اليوم وحتى 3 أشهر. الأيام المشطوبة لا تُختار.|Days open from today, up to 3 months ahead. A struck day cannot be chosen.}}</p>
  </div>
  <div class="ak-month" data-ak-component="MonthCalendar" data-ak-variant="price">
    <div class="ak-calpop__head"><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-month-step="-1" aria-label="{{t:الشهر السابق|Previous month}}" disabled>{{icon:chevron-left}}</button><h3 class="heading-sm" id="{{id:price}}" aria-live="polite">{{month:2027-03}}</h3><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-month-step="1" aria-label="{{t:الشهر التالي|Next month}}">{{icon:chevron-right}}</button></div>
    {{cal:2027-03|today=4|sel=18|info=p450,1:past,2:past,3:past,8:full,9:full,13:p600,14:p600,20:p600,21:p600,27:p600,28:p600,22:full,5:closed,12:closed,19:closed,26:closed@price}}
    <p class="ak-month__note">{{t:الرقم هو سعر اليوم بالعملة ¤.|A number is the price of that day, in ¤.}}</p>
    <p class="ak-month__note" role="status">{{t:اليوم المختار:|Chosen day:}} <bdi data-ak-month-chosen>{{date:2027-03-18}}{{t:، |, }}{{money:450}}</bdi></p>
  </div>
  <div class="ak-month" data-ak-component="MonthCalendar" data-ak-variant="loading" aria-busy="true">
    <div class="ak-calpop__head"><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-month-step="-1" aria-label="{{t:الشهر السابق|Previous month}}">{{icon:chevron-left}}</button><h3 class="heading-sm" id="{{id:load}}" aria-live="polite">{{month:2027-04}}</h3><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-month-step="1" aria-label="{{t:الشهر التالي|Next month}}">{{icon:chevron-right}}</button></div>
    {{cal:2027-04|info=loading@load}}
    <p class="ak-month__note" role="status">{{t:جارٍ تحميل أيام الشهر|Loading the days of the month}}</p>
  </div>
  <div class="ak-month" data-ak-component="MonthCalendar" data-ak-variant="nothing-free">
    <div class="ak-calpop__head"><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-month-step="-1" aria-label="{{t:الشهر السابق|Previous month}}" disabled>{{icon:chevron-left}}</button><h3 class="heading-sm" id="{{id:none}}" aria-live="polite">{{month:2027-03}}</h3><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-month-step="1" aria-label="{{t:الشهر التالي|Next month}}">{{icon:chevron-right}}</button></div>
    {{cal:2027-03|today=4|info=full,1:past,2:past,3:past,5:closed,12:closed,19:closed,26:closed@none}}
    <div class="ak-month__empty" role="status"><p>{{t:لا يوجد يوم متاح في هذا الشهر.|No day is free in this month.}}</p>
      <button type="button" class="ak-btn" data-variant="secondary" data-size="sm" data-ak-month-date="2027-04-08"><span>{{t:اذهب إلى|Go to}} <bdi>{{date:2027-04-08}}</bdi></span></button></div>
  </div>
  <div class="ak-month" data-ak-component="MonthCalendar" data-ak-variant="week">
    <div class="ak-calpop__head"><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-month-step="-1" aria-label="{{t:الأسبوع السابق|Previous week}}">{{icon:chevron-left}}</button><h3 class="heading-sm" id="{{id:week}}" aria-live="polite">{{t:13–19 مارس 2027|15–21 March 2027}}</h3><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" data-ak-month-step="1" aria-label="{{t:الأسبوع التالي|Next week}}">{{icon:chevron-right}}</button></div>
    {{cal:2027-03|week=17|sel=17|info=c6,14:c2,15:c1,19:closed@week}}
    <p class="ak-month__note">{{t:الرقم هو عدد الأماكن المتاحة.|A number is the count of free places.}}</p>
    <p class="ak-month__note" role="status">{{t:اليوم المختار:|Chosen day:}} <bdi data-ak-month-chosen>{{date:2027-03-17}}{{t:، الأماكن المتاحة: 6|, free places: 6}}</bdi></p>
  </div>
</div>
<!--/PANEL-->
<script>
/* Month calendar behaviour: one tab stop in the grid; arrows move by day and week (mirrored right to left), Home and End go to the ends of the week,
   Page Up and Page Down ask for another month or week. A press on an available day chooses it and says so. The product loads and renders the days:
   the calendar only sends "ak-month" (detail: step, or date for the next free day) and "ak-day" (detail: date, as YYYY-MM-DD with no time zone,
   and label, the name of the day). */
document.querySelectorAll('[data-ak-component="MonthCalendar"]:not([data-ready])').forEach(function (root) {
  root.setAttribute('data-ready', '');
  var grid = root.querySelector('[role="grid"]'), days = [].slice.call(grid.querySelectorAll('.ak-cal__day'));
  var send = function (name, detail) { root.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail })); };
  var step = function (by) { var button = root.querySelector('[data-ak-month-step="' + by + '"]'); if (button && !button.disabled) button.click(); };
  var stop = function (day) { days.forEach(function (d) { d.tabIndex = d === day ? 0 : -1; }); };
  root.addEventListener('click', function (e) {
    var arrow = e.target.closest('[data-ak-month-step]'), jump = e.target.closest('[data-ak-month-date]'), day = e.target.closest('.ak-cal__day');
    if (arrow) send('ak-month', { step: Number(arrow.dataset.akMonthStep) });
    if (jump) send('ak-month', { date: jump.dataset.akMonthDate });
    if (!day || day.getAttribute('aria-disabled') === 'true') return;
    stop(day);
    grid.querySelectorAll('td[aria-selected]').forEach(function (cell) { cell.removeAttribute('aria-selected'); });
    day.closest('td').setAttribute('aria-selected', 'true');
    var chosen = root.querySelector('[data-ak-month-chosen]'); if (chosen) chosen.textContent = day.getAttribute('aria-label');
    send('ak-day', { date: day.dataset.date, label: day.getAttribute('aria-label') });
  });
  grid.addEventListener('keydown', function (e) {
    var at = days.indexOf(e.target), rtl = getComputedStyle(grid).direction === 'rtl';
    if (at < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    var by = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    var week = days.filter(function (d) { return e.target.closest('tr').contains(d); });
    var to = by !== undefined ? days[at + by] : e.key === 'Home' ? week[0] : e.key === 'End' ? week[week.length - 1] : undefined;
    var page = e.key === 'PageUp' ? -1 : e.key === 'PageDown' ? 1 : by !== undefined && !to ? Math.sign(by) : 0;
    if (!to && !page) return;
    e.preventDefault();
    if (page) step(page); else { stop(to); to.focus(); }
  });
});
</script>
