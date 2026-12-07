<!-- @dsCard group="Forms" height=383 subtitle="2–5 mutually exclusive options that switch a view or filter immediately; native radios, arrow keys" -->
<!--PANEL-->
<p class="pv-title overline">{{t:تحكم مقسّم|Segmented control}}</p>
<fieldset class="ak-segmented" data-ak-component="SegmentedControl" data-ak-variant="default"><legend class="ak-sr-only">{{t:الفترة|Period}}</legend>
  <label><input type="radio" name="{{id:p}}">{{t:اليوم|Today}}</label><label><input type="radio" name="{{id:p}}" checked>{{t:هذا الأسبوع|This week}}</label><label data-ak-state="hover"><input type="radio" name="{{id:p}}">{{t:هذا الشهر|This month}}</label><label><input type="radio" name="{{id:p}}" disabled>{{t:مخصص|Custom}}</label>
</fieldset>
<fieldset class="ak-segmented" data-ak-component="SegmentedControl" data-ak-variant="icons"><legend class="ak-sr-only">{{t:طريقة العرض|View}}</legend>
  <label><input type="radio" name="{{id:v}}" checked>{{icon:list}}<span>{{t:قائمة|List}}</span></label><label><input type="radio" name="{{id:v}}">{{icon:calendar}}<span>{{t:تقويم|Calendar}}</span></label>
</fieldset>
<!--/PANEL-->
<!--MODES-->
<fieldset class="ak-segmented"><legend class="ak-sr-only">Period</legend><label><input type="radio" name="{{id:m}}">Day</label><label><input type="radio" name="{{id:m}}" checked>Week</label><label><input type="radio" name="{{id:m}}">Month</label></fieldset>
<!--/MODES-->
