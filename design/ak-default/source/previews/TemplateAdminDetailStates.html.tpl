<!-- @dsCard group="Templates" height=2400 subtitle="Admin record states inside the breadcrumb (sidebar omitted for space): loading in the shape of the record, load failed with reference, record not found, no access" -->
<!--STACK-->
<!--PANEL-->
<p class="pv-title overline">{{t:حالات تفاصيل الإدارة|Admin detail states}}</p>
<div class="pv-stack" data-ak-platform="admin" data-ak-component="TemplateAdminDetailStates" data-ak-variant="all">
  <section class="ak-shell ak-wrk body-sm" aria-labelledby="{{id:h1}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h1}}">{{t:جارٍ التحميل|Loading}}</p>
    <nav class="ak-breadcrumbs caption" aria-label="{{t:مسار التنقل|Breadcrumb}}"><ol><li><a href="#">{{t:الطلبات|Requests}}</a></li><li><span aria-current="page" class="ak-id">1042</span></li></ol></nav>
    <p class="ak-sr-only" role="status">{{t:جارٍ تحميل الطلب|Loading request}}</p>
    <div class="ak-wrk-head" aria-hidden="true"><span class="ak-skeleton" data-shape="title"></span><span class="ak-skeleton" data-shape="short"></span></div>
    <div class="ak-wrk-today" aria-hidden="true"><div class="ak-wrk-col"><div class="ak-card ak-skel"><span class="ak-skeleton" data-shape="short"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="line"></span></div></div><div class="ak-wrk-facts"><div class="ak-card ak-skel"><span class="ak-skeleton" data-shape="line"></span><span class="ak-skeleton" data-shape="short"></span><span class="ak-skeleton" data-shape="short"></span></div></div></div>
  </div></section>
  <section class="ak-shell ak-wrk body-sm" aria-labelledby="{{id:h2}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h2}}">{{t:تعذّر التحميل|Load failed}}</p>
    <nav class="ak-breadcrumbs caption" aria-label="{{t:مسار التنقل|Breadcrumb}}"><ol><li><a href="#">{{t:الطلبات|Requests}}</a></li><li><span aria-current="page" class="ak-id">1042</span></li></ol></nav>
    <div class="ak-state" data-tone="danger" role="alert"><span class="ak-state__art" aria-hidden="true">{{icon:alert-octagon}}</span><h3 class="heading-md">{{t:تعذّر تحميل الطلب|Couldn't load this request}}</h3><p class="body-sm">{{t:الخادم لم يرد في الوقت المحدد. لم يتغير أي شيء في الطلب.|The server didn't respond in time. Nothing in the request changed.}}</p><div class="ak-state__actions"><button type="button" class="ak-btn" data-variant="primary">{{icon:refresh}}<span>{{t:إعادة التحميل|Reload}}</span></button><a class="ak-btn" data-variant="ghost" href="#">{{t:العودة إلى الطلبات|Back to requests}}</a></div><p class="ak-state__ref caption">{{t:رقم المرجع للدعم:|Support reference:}} <span class="ak-id">ERR-7F3A-24</span></p></div>
  </div></section>
  <section class="ak-shell ak-wrk body-sm" aria-labelledby="{{id:h3}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h3}}">{{t:غير موجود|Not found}}</p>
    <nav class="ak-breadcrumbs caption" aria-label="{{t:مسار التنقل|Breadcrumb}}"><ol><li><a href="#">{{t:الطلبات|Requests}}</a></li><li><span aria-current="page" class="ak-id">1099</span></li></ol></nav>
    <div class="ak-state"><span class="ak-state__art" aria-hidden="true">{{icon:search}}</span><h3 class="heading-md">{{t:لا يوجد طلب بهذا الرقم|No request with this number}}</h3><p class="body-sm">{{t:ربما الرقم مكتوب بشكل خاطئ أو حُذف الطلب. الطلبات الملغاة تبقى بأرقامها وتظهر بحالة «ملغى». ابحث بالاسم أو برقم آخر.|The number may be mistyped or the request was deleted. Canceled requests keep their number and show as Canceled. Search by name or another number.}}</p><div class="ak-state__actions"><a class="ak-btn" data-variant="primary" href="#">{{icon:search}}<span>{{t:البحث في الطلبات|Search requests}}</span></a></div></div>
  </div></section>
  <section class="ak-shell ak-wrk body-sm" aria-labelledby="{{id:h4}}"><div class="ak-shell__main">
    <p class="pv-title overline" id="{{id:h4}}">{{t:لا صلاحية|No access}}</p>
    <nav class="ak-breadcrumbs caption" aria-label="{{t:مسار التنقل|Breadcrumb}}"><ol><li><a href="#">{{t:الطلبات|Requests}}</a></li><li><span aria-current="page" class="ak-id">1042</span></li></ol></nav>
    <div class="ak-state" data-tone="warning"><span class="ak-state__art" aria-hidden="true">{{icon:lock}}</span><h3 class="heading-md">{{t:ليست لديك صلاحية لعرض هذا الطلب|You don't have access to this request}}</h3><p class="body-sm">{{t:دورك الحالي «محاسب». يمكن لمالك الحساب منحك هذه الصلاحية.|Your role is "Accountant". The account owner can grant this access.}}</p><div class="ak-state__actions"><button type="button" class="ak-btn" data-variant="primary">{{icon:send}}<span>{{t:طلب الصلاحية|Request access}}</span></button><a class="ak-btn" data-variant="ghost" href="#">{{t:العودة إلى الطلبات|Back to requests}}</a></div></div>
  </div></section>
</div>
<!--/PANEL-->
