<!-- @dsCard group="Navigation" height=599 subtitle="Admin: Ctrl/⌘ K opens; grouped results (pages, actions, records); keyboard first; recent items when empty" -->
<!--PANEL-->
<p class="pv-title overline">{{t:لوحة الأوامر|Command palette}}</p>
<div class="pv-stage"><div class="pv-scrim"></div>
<dialog open class="ak-palette" aria-label="{{t:لوحة الأوامر|Command palette}}" data-ak-component="CommandPalette" data-ak-variant="results">
  <div class="ak-palette__input">{{icon:search}}<input role="combobox" aria-expanded="true" aria-controls="{{id:l}}" aria-activedescendant="{{id:o2}}" aria-autocomplete="list" aria-label="{{t:ابحث عن صفحة أو إجراء أو طلب|Search pages, actions or requests}}" value="{{t:فات|inv}}"><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:إغلاق|Close}}">{{icon:close}}</button></div>
  <div class="ak-palette__list body-sm" role="listbox" id="{{id:l}}" aria-label="{{t:النتائج|Results}}">
    <div role="group" aria-labelledby="{{id:g1}}"><span class="ak-palette__group overline" id="{{id:g1}}">{{t:الصفحات|Pages}}</span><ul role="none" class="ak-palette__sub">
    <li class="ak-option" role="option" id="{{id:o1}}" aria-selected="false">{{icon:receipt}}<span><mark>{{t:فات|Inv}}</mark>{{t:ورة مستحقة|oices · Due}}</span></li>
    <li class="ak-option" role="option" id="{{id:o2}}" aria-selected="true" data-active>{{icon:receipt}}<span><mark>{{t:فات|Inv}}</mark>{{t:ورة مدفوعة|oices · Paid}}</span><span class="ak-option__meta" aria-hidden="true"><kbd class="ak-kbd">{{icon:corner-down-left}}</kbd></span></li>
    </ul></div>
    <div role="group" aria-labelledby="{{id:g2}}"><span class="ak-palette__group overline" id="{{id:g2}}">{{t:إجراءات|Actions}}</span><ul role="none" class="ak-palette__sub">
    <li class="ak-option" role="option" id="{{id:o3}}" aria-selected="false">{{icon:plus}}<span>{{t:إنشاء |Create }}<mark>{{t:فات|inv}}</mark>{{t:ورة|oice}}</span><span class="ak-option__meta" dir="ltr" aria-hidden="true"><kbd class="ak-kbd">C</kbd><kbd class="ak-kbd">I</kbd></span></li>
    </ul></div>
    <div role="group" aria-labelledby="{{id:g3}}"><span class="ak-palette__group overline" id="{{id:g3}}">{{t:الطلبات|Requests}}</span><ul role="none" class="ak-palette__sub">
    <li class="ak-option" role="option" id="{{id:o4}}" aria-selected="false">{{icon:ticket}}<span><span class="ak-id">REQ-2026-004812</span> · {{t:فاتورة {{money:24300.00}}|Invoice {{money:24300.00}}}}</span></li>
    </ul></div>
  </div>
  <div class="ak-palette__foot caption"><span><kbd class="ak-kbd">↑</kbd><kbd class="ak-kbd">↓</kbd>{{t:للتنقل|to move}}</span><span><kbd class="ak-kbd">Enter</kbd>{{t:للفتح|to open}}</span><span><kbd class="ak-kbd">Esc</kbd>{{t:للإغلاق|to close}}</span></div>
</dialog></div>
<div class="pv-stage"><div class="pv-scrim"></div>
<dialog open class="ak-palette" aria-label="{{t:لوحة الأوامر|Command palette}}" data-ak-component="CommandPalette" data-ak-variant="empty">
  <div class="ak-palette__input">{{icon:search}}<input role="combobox" aria-expanded="true" aria-controls="{{id:n}}" aria-autocomplete="list" aria-label="{{t:ابحث عن صفحة أو إجراء أو طلب|Search pages, actions or requests}}" value="{{t:عقد التوريد|supply contract}}"><button type="button" class="ak-iconbtn" data-size="sm" data-variant="ghost" aria-label="{{t:إغلاق|Close}}">{{icon:close}}</button></div>
  <p class="ak-palette__group caption" role="status">{{t:لا توجد صفحة أو إجراء بهذا الاسم.|No page or action has this name.}}</p>
  <div class="ak-palette__list body-sm" role="listbox" id="{{id:n}}" aria-label="{{t:النتائج|Results}}">
    <div class="ak-option" role="option" aria-selected="false">{{icon:search}}<span>{{t:ابحث في كل الطلبات عن «عقد التوريد»|Search all requests for “supply contract”}}</span></div>
  </div>
</dialog></div>
<!--/PANEL-->
