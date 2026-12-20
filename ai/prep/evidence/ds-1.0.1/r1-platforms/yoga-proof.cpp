// Layout proof with the Yoga sources that react-native 0.88.1 ships (R2-P3-03, R2-P3-07). Text is measured as words of a fixed width; fonts,
// the native views and the painting are not part of it. The left/right swap is copied from YogaLayoutableShadowNode::swapLeftAndRightInYogaStyleProps.
#include <yoga/Yoga.h>
#include <algorithm>
#include <cmath>
#include <cstdio>
static int bad = 0;
static void check(const char* name, bool ok) { if (!ok) bad++; std::printf("%s %s\n", ok ? "PASS" : "FAIL", name); }
struct Words { int count; float width, space, line; };
static YGSize measure(YGNodeConstRef n, float w, YGMeasureMode wm, float, YGMeasureMode) {
  auto* t = static_cast<Words*>(YGNodeGetContext(n)); float max = wm == YGMeasureModeUndefined ? 1e6f : w; float x = 0, widest = 0; int lines = 1;
  for (int i = 0; i < t->count; i++) { float next = x == 0 ? t->width : x + t->space + t->width; if (x > 0 && next > max) { lines++; x = t->width; } else x = next; widest = std::max(widest, x); }
  return {wm == YGMeasureModeExactly ? w : std::min(widest, max), lines * t->line};
}
static void button(bool fixed, YGDirection dir, float width, float scale) {
  Words words{8, 60 * scale, 5 * scale, 20 * scale};
  auto c = YGConfigNew(); YGConfigSetPointScaleFactor(c, 3);
  auto root = YGNodeNewWithConfig(c), press = YGNodeNewWithConfig(c), row = YGNodeNewWithConfig(c), spin = YGNodeNewWithConfig(c), text = YGNodeNewWithConfig(c);
  YGNodeStyleSetWidth(root, width);
  YGNodeStyleSetMinHeight(press, 48); YGNodeStyleSetMinWidth(press, 48); YGNodeStyleSetPadding(press, YGEdgeHorizontal, 16); YGNodeStyleSetBorder(press, YGEdgeAll, 1);
  YGNodeStyleSetAlignItems(press, YGAlignCenter); YGNodeStyleSetJustifyContent(press, YGJustifyCenter);
  YGNodeStyleSetFlexDirection(row, YGFlexDirectionRow); YGNodeStyleSetAlignItems(row, YGAlignCenter); YGNodeStyleSetGap(row, YGGutterColumn, 8);
  YGNodeStyleSetWidth(spin, 20); YGNodeStyleSetHeight(spin, 20); YGNodeSetContext(text, &words); YGNodeSetMeasureFunc(text, measure);
  if (fixed) { YGNodeStyleSetMaxWidthPercent(row, 100); YGNodeStyleSetFlexShrink(text, 1); }
  YGNodeInsertChild(root, press, 0); YGNodeInsertChild(press, row, 0); YGNodeInsertChild(row, spin, 0); YGNodeInsertChild(row, text, 1);
  YGNodeCalculateLayout(root, YGUndefined, YGUndefined, dir);
  float inner = width - 34, rl = YGNodeLayoutGetLeft(row), rw = YGNodeLayoutGetWidth(row), tl = YGNodeLayoutGetLeft(text), tw = YGNodeLayoutGetWidth(text), sl = YGNodeLayoutGetLeft(spin), sw = YGNodeLayoutGetWidth(spin);
  bool inside = rl >= 16.5f && rl + std::max(sl + sw, tl + tw) <= 17 + inner + .5f && rl + std::min(sl, tl) >= 16.5f;
  bool apart = dir == YGDirectionRTL ? sl - (tl + tw) >= 7.5f : tl - (sl + sw) >= 7.5f; bool centred = std::fabs((rl + rw / 2) - width / 2) < 1;
  char name[200]; std::snprintf(name, sizeof name, "R2-P3-07 %s, width %.0f, font scale %.1f: spinner and text inside the padding, 8 apart, centred (text %.1f wide, %.1f high)", dir == YGDirectionRTL ? "RTL" : "LTR", width, scale, tw, YGNodeLayoutGetHeight(text));
  check(name, inside && apart && centred && sw == 20); YGNodeFreeRecursive(root); YGConfigFree(c);
}
static void mark(bool fixed, YGDirection dir) {
  auto root = YGNodeNew(), m = YGNodeNew(); YGNodeStyleSetWidth(m, 10); YGNodeStyleSetHeight(m, 5); YGNodeStyleSetBorder(m, YGEdgeBottom, 2);
  // an RTL surface swaps the style of every node, also of one with its own direction
  YGNodeStyleSetBorder(m, dir == YGDirectionRTL ? YGEdgeStart : YGEdgeLeft, 2);
  if (fixed) YGNodeStyleSetDirection(m, YGDirectionLTR);
  YGNodeInsertChild(root, m, 0); YGNodeCalculateLayout(root, 100, 100, dir);
  check(dir == YGDirectionRTL ? "R2-P3-03 RTL: the short stroke of the check mark is on the left" : "R2-P3-03 LTR: the short stroke of the check mark is on the left", YGNodeLayoutGetBorder(m, YGEdgeLeft) == 2 && YGNodeLayoutGetBorder(m, YGEdgeRight) == 0);
  YGNodeFreeRecursive(root);
}
int main(int argc, char**) { // any argument = the styles before the fix
  bool fixed = argc == 1; for (auto d : {YGDirectionLTR, YGDirectionRTL}) { mark(fixed, d); for (float w : {160.f, 220.f, 600.f}) for (float s : {1.f, 2.f}) if (w > 160 || s == 1) button(fixed, d, w, s); }
  std::printf("failed: %d\n", bad); return bad ? 1 : 0;
}
