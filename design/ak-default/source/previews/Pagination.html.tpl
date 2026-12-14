<!-- @dsCard group="Navigation" height=978 subtitle="Admin: numbered + range + page size. Web: load more with count. APP: infinite scroll with end marker. State lives in the URL" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:ترقيم الصفحات|Pagination}}</p>
<span class="pv-label">Admin — numbered</span>
<nav class="ak-pagination body-sm" aria-label="{{t:صفحات الطلبات|Requests pages}}" data-ak-component="Pagination" data-ak-variant="numbered">
  <span>{{t:عرض 21–40 من 248|Showing 21–40 of 248}}</span>
  <ol>
    <li><a class="ak-page" href="#" aria-label="{{t:الصفحة السابقة|Previous page}}">{{icon:chevron-left}}</a></li>
    <li data-far><a class="ak-page" href="#" aria-label="{{t:الصفحة 1|Page 1}}">1</a></li>
    <li><a class="ak-page" href="#" aria-current="page" aria-label="{{t:الصفحة 2|Page 2}}">2</a></li>
    <li><a class="ak-page" href="#" aria-label="{{t:الصفحة 3|Page 3}}" data-ak-state="hover">3</a></li>
    <li data-far><span class="ak-page__gap" aria-hidden="true">…</span></li>
    <li data-far><a class="ak-page" href="#" aria-label="{{t:الصفحة 13|Page 13}}">13</a></li>
    <li><a class="ak-page" href="#" aria-label="{{t:الصفحة التالية|Next page}}">{{icon:chevron-right}}</a></li>
  </ol>
  <div class="pv-row"><label class="caption" for="{{id:ps}}">{{t:لكل صفحة|Per page}}</label><div class="ak-control" data-select><select id="{{id:ps}}"><option>20</option><option>50</option><option>100</option></select>{{icon:chevron-down}}</div></div>
</nav>
<span class="pv-label">Web — load more</span>
<div class="ak-loadmore body-sm" data-ak-component="Pagination" data-ak-variant="load-more">
  <p role="status">{{t:تعرض 24 من 180 مشروعًا|Showing 24 of 180 projects}}</p>
  <button class="ak-btn" data-variant="secondary">{{t:عرض 24 مشروعًا آخر|Show 24 more projects}}</button>
</div>
<span class="pv-label">APP — end of list</span>
<div class="ak-loadmore caption" data-ak-component="Pagination" data-ak-variant="end"><p>{{t:هذه كل الطلبات (180)|That's all 180 requests}}</p></div>
<!--/PANEL-->
