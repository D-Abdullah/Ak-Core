<!-- @dsCard group="Data" height=270 subtitle="Initials or icon fallback (no stock photos), four sizes, a photo slot that covers the initials and falls back to them, presence dot with text alternative, stacked group with overflow count" -->
<!--PANEL-->
<p class="pv-title overline">{{t:صورة رمزية|Avatar}}</p>
<div class="pv-row" data-ak-component="Avatar" data-ak-variant="sizes">
  <span class="ak-avatar" data-size="xs" role="img" aria-label="{{t:ليلى حسن|Layla Hassan}}">{{t:ل|L}}</span>
  <span class="ak-avatar" role="img" aria-label="{{t:ليلى حسن|Layla Hassan}}">{{t:ل|LH}}</span>
  <span class="ak-avatar" data-size="md" role="img" aria-label="{{t:ليلى حسن، متصلة|Layla Hassan, online}}">{{t:ل|LH}}<span class="ak-avatar__status"></span></span>
  <span class="ak-avatar" data-size="lg" role="img" aria-label="{{t:ليلى حسن|Layla Hassan}}">{{t:ل|LH}}<svg class="ak-avatar__photo" viewBox="0 0 64 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path class="ak-photo__sky" d="M0 0h64v64H0z"/><circle class="ak-photo__sun" cx="44" cy="20" r="8"/><path class="ak-photo__far" d="M0 44l18-16 16 14 10-8 20 16v14H0z"/><path class="ak-photo__near" d="M0 52c16-8 34 6 64-4v16H0z"/></svg></span>
  <span class="ak-avatar" data-size="lg" data-tone="neutral" role="img" aria-label="{{t:عضو بدون صورة|Member without photo}}">{{icon:user}}</span>
</div>
<div class="ak-avatars" role="group" aria-label="{{t:6 مراجعين|6 reviewers}}" data-ak-component="Avatar" data-ak-variant="group">
  <span class="ak-avatar" aria-hidden="true">{{t:أ|AM}}</span><span class="ak-avatar" data-tone="neutral" aria-hidden="true">{{t:ل|LH}}</span><span class="ak-avatar" aria-hidden="true">{{t:ع|ON}}</span><span class="ak-avatar caption" data-tone="neutral" aria-hidden="true"><bdi dir="ltr">+3</bdi></span>
</div>
<!--/PANEL-->
<script>
/* Avatar behaviour: a photo that does not load is taken out, so the initials under it show again. The browser would otherwise draw its broken-picture mark over them. */
(function () {
  var drop = function (img) { if (img.matches && img.matches('img.ak-avatar__photo')) img.remove(); };
  document.addEventListener('error', function (e) { drop(e.target); }, true);
  document.querySelectorAll('img.ak-avatar__photo').forEach(function (img) { if (img.complete && !img.naturalWidth) drop(img); });
})();
</script>
