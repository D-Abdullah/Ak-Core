<!-- @dsCard group="Actions" height=428 subtitle="Default action + menu of alternatives; menu open with keyboard-active item, destructive item and disabled reason" -->
<!--PANEL-->
<p class="pv-title overline">{{t:زر مقسوم|Split button}}</p>
<div class="pv-row">
  <div class="ak-splitbtn" data-ak-component="SplitButton" data-ak-variant="primary"><button class="ak-btn" data-variant="primary">{{t:حفظ وإرسال|Save and send}}</button><button class="ak-btn" data-variant="primary" aria-haspopup="menu" aria-expanded="false" aria-label="{{t:خيارات حفظ أخرى|More save options}}">{{icon:chevron-down}}</button></div>
  <div class="ak-splitbtn" data-ak-component="SplitButton" data-ak-variant="secondary"><button class="ak-btn" data-variant="secondary">{{icon:download}}<span>{{t:تنزيل الفاتورة|Download invoice}}</span></button><button class="ak-btn" data-variant="secondary" aria-haspopup="menu" aria-expanded="true" aria-controls="{{id:m}}" aria-label="{{t:صيغ تنزيل أخرى|Other download formats}}">{{icon:chevron-down}}</button></div>
</div>
<ul class="ak-menu body-sm" role="menu" id="{{id:m}}" aria-label="{{t:صيغ تنزيل أخرى|Other download formats}}" data-ak-component="Menu" data-ak-variant="open">
  <li role="none"><button class="ak-menuitem" role="menuitem" data-ak-state="focus">{{icon:file}}<span>{{t:فاتورة PDF|PDF invoice}}</span><span class="ak-menuitem__meta caption">{{t:الافتراضي|Default}}</span></button></li>
  <li role="none"><button class="ak-menuitem" role="menuitem">{{icon:receipt}}<span>{{t:إيصال ضريبي|Tax receipt}}</span></button></li>
  <li role="none"><button class="ak-menuitem" role="menuitem" aria-disabled="true" aria-describedby="{{id:why}}">{{icon:mail}}<span class="ak-check__text"><span>{{t:إرسال إلى المحاسب|Email to accountant}}</span><span class="caption" id="{{id:why}}">{{t:أضف بريد المحاسب في الإعدادات|Add an accountant email in Settings}}</span></span></button></li>
  <li role="separator" class="ak-menu__sep"></li>
  <li role="none"><button class="ak-menuitem" role="menuitem" data-destructive>{{icon:trash}}<span>{{t:حذف المسودة|Delete draft}}</span></button></li>
</ul>
<!--/PANEL-->
