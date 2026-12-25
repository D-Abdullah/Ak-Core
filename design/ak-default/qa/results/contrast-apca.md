# Contrast of the colour pairs with APCA

Written by qa/gate-contrast.ts (apca-w3); never edit by hand. A report only: the contrast rule of AK Default is WCAG 2, checked by the build. Lc is positive
for dark on light and negative for light on dark. A star marks a value weaker than the mark of its use (text 60, large 45, ui 45); a
line that only separates (deco) and a disabled control (exempt) have no mark. 161 pairs, 43 starred values.

| Foreground | Background | Use | light | dark | hc | hc-dark |
| --- | --- | --- | --- | --- | --- | --- |
| color-text-primary | color-bg-canvas | text | 99 | -93.3 | 102.1 | -93.3 |
| color-text-primary | color-bg-surface | text | 102.1 | -92.8 | 102.1 | -93.3 |
| color-text-primary | color-bg-surface-raised | text | 102.1 | -92.2 | 102.1 | -93.3 |
| color-text-primary | color-bg-surface-sunken | text | 94.5 | -93.3 | 102.1 | -93.3 |
| color-text-primary | color-bg-overlay | text | 102.1 | -91.3 | 102.1 | -93.3 |
| color-text-secondary | color-bg-canvas | text | 80.7 | -65 | 102.1 | -93.3 |
| color-text-secondary | color-bg-surface | text | 83.7 | -64.5 | 102.1 | -93.3 |
| color-text-secondary | color-bg-surface-raised | text | 83.7 | -63.9 | 102.1 | -93.3 |
| color-text-secondary | color-bg-surface-sunken | text | 76.2 | -65 | 102.1 | -93.3 |
| color-text-secondary | color-bg-overlay | text | 83.7 | -63 | 102.1 | -93.3 |
| color-text-muted | color-bg-canvas | text | 74.7 | -43 * | 83.7 | -65 |
| color-text-muted | color-bg-surface | text | 77.8 | -42.5 * | 83.7 | -65 |
| color-text-muted | color-bg-surface-raised | text | 77.8 | -41.9 * | 83.7 | -65 |
| color-text-muted | color-bg-surface-sunken | text | 70.3 | -43 * | 83.7 | -65 |
| color-text-muted | color-bg-overlay | text | 77.8 | -41 * | 83.7 | -65 |
| color-text-link | color-bg-canvas | text | 85.3 | -70.6 | 97.8 | -93.8 |
| color-text-link | color-bg-surface | text | 88.3 | -70.1 | 97.8 | -93.8 |
| color-text-link | color-bg-surface-raised | text | 88.3 | -69.5 | 97.8 | -93.8 |
| color-text-link | color-bg-surface-sunken | text | 80.8 | -70.6 | 97.8 | -93.8 |
| color-text-link | color-bg-overlay | text | 88.3 | -68.6 | 97.8 | -93.8 |
| color-text-link-hover | color-bg-canvas | text | 94.8 | -93.8 | 102.1 | -93.3 |
| color-text-link-hover | color-bg-surface | text | 97.8 | -93.3 | 102.1 | -93.3 |
| color-text-link-hover | color-bg-surface-raised | text | 97.8 | -92.6 | 102.1 | -93.3 |
| color-text-link-hover | color-bg-surface-sunken | text | 90.3 | -93.8 | 102.1 | -93.3 |
| color-text-link-hover | color-bg-overlay | text | 97.8 | -91.7 | 102.1 | -93.3 |
| color-text-primary | color-bg-hover | text | 91 | -91.3 | 102.1 | -93.3 |
| color-text-secondary | color-bg-hover | text | 72.6 | -63 | 102.1 | -93.3 |
| color-text-muted | color-bg-hover | text | 66.7 | -41 * | 83.7 | -65 |
| color-text-primary | color-bg-selected | text | 92.3 | -90.8 | 102.1 | -93.3 |
| color-text-secondary | color-bg-selected | text | 73.9 | -62.5 | 102.1 | -93.3 |
| color-text-muted | color-bg-selected | text | 68 | -40.5 * | 83.7 | -65 |
| color-text-primary | color-accent-subtle | text | 92.3 | -90.8 | 101.5 | -90.8 |
| color-text-secondary | color-accent-subtle | text | 73.9 | -62.5 | 101.5 | -90.8 |
| color-text-muted | color-accent-subtle | text | 68 | -40.5 * | 83.2 | -62.5 |
| color-text-primary | color-bg-active | text | 86.3 | -90.1 | 102.1 | -93.3 |
| color-text-secondary | color-bg-active | text | 68 | -61.7 | 102.1 | -93.3 |
| color-text-muted | color-bg-active | text | 62 | -39.8 * | 83.7 | -65 |
| color-text-inverse | color-bg-inverse | text | -104.3 | 92.6 | -104.3 | 92.6 |
| color-tooltip-text | color-tooltip-bg | text | -104.3 | 92.6 | -104.3 | 92.6 |
| color-border-inverse | color-bg-inverse | ui | -104.3 | 92.6 | -104.3 | 92.6 |
| color-text-on-accent | color-action-primary-bg | text | -86.5 | 59.3 * | -100.9 | 93 |
| color-action-destructive-text | color-action-destructive-bg | text | -79.4 | 49.5 * | -101.4 | 92 |
| color-action-secondary-text | color-action-secondary-bg | text | 102.1 | -92.2 | 102.1 | -93.3 |
| color-text-on-accent | color-action-primary-bg-hover | text | -90.7 | 67.4 | -104.3 | 66.3 |
| color-action-destructive-text | color-action-destructive-bg-hover | text | -85 | 57.5 * | -104.3 | 66.3 |
| color-action-secondary-text | color-action-secondary-bg-hover | text | 91 | -91.3 | 94.5 | -92.2 |
| color-text-on-accent | color-action-primary-bg-active | text | -100.9 | 71.6 | -104.3 | 66.3 |
| color-action-destructive-text | color-action-destructive-bg-active | text | -101.4 | 67.9 | -104.3 | 66.3 |
| color-action-secondary-text | color-action-secondary-bg-active | text | 86.3 | -90.1 | 91 | -91.3 |
| color-action-ghost-text | color-action-ghost-bg | text | 99 | -93.3 | 102.1 | -93.3 |
| color-action-ghost-text | color-action-ghost-bg-hover | text | 91 | -91.3 | 94.5 | -92.2 |
| color-action-ghost-text | color-action-ghost-bg-active | text | 86.3 | -90.1 | 91 | -91.3 |
| color-action-secondary-border | color-bg-surface | ui | 71.5 | -33.7 * | 102.1 | -93.3 |
| color-feedback-success-text | color-feedback-success-bg | text | 75.5 | -68.2 | 97.6 | -94.6 |
| color-feedback-success-text | color-bg-surface | text | 79.8 | -70.4 | 97.6 | -94.6 |
| color-feedback-success-icon | color-feedback-success-bg | ui | 65.8 | -49.4 | 97.6 | -70.9 |
| color-feedback-success-icon | color-bg-surface | ui | 70 | -51.7 | 97.6 | -70.9 |
| color-feedback-warning-text | color-feedback-warning-bg | text | 93.6 | -65.2 | 98.6 | -92.7 |
| color-feedback-warning-text | color-bg-surface | text | 98.6 | -67.1 | 98.6 | -92.7 |
| color-feedback-warning-icon | color-feedback-warning-bg | ui | 77.2 | -46.1 | 98.6 | -67.6 |
| color-feedback-warning-icon | color-bg-surface | ui | 82.2 | -48 | 98.6 | -67.6 |
| color-feedback-danger-text | color-feedback-danger-bg | text | 77.8 | -64.4 | 98.4 | -92.7 |
| color-feedback-danger-text | color-bg-surface | text | 82.9 | -66.2 | 98.4 | -92.7 |
| color-feedback-danger-icon | color-feedback-danger-bg | ui | 69.2 | -45.2 | 98.4 | -66.7 |
| color-feedback-danger-icon | color-bg-surface | ui | 74.2 | -47 | 98.4 | -66.7 |
| color-feedback-info-text | color-feedback-info-bg | text | 76.8 | -66.5 | 98.1 | -93.6 |
| color-feedback-info-text | color-bg-surface | text | 81.3 | -68.5 | 98.1 | -93.6 |
| color-feedback-info-icon | color-feedback-info-bg | ui | 67.7 | -47.4 | 98.1 | -69 |
| color-feedback-info-icon | color-bg-surface | ui | 72.2 | -49.4 | 98.1 | -69 |
| color-border-strong | color-bg-canvas | ui | 68.4 | -34.2 * | 102.1 | -93.3 |
| color-border-control-hover | color-bg-canvas | ui | 80.7 | -43 * | 102.1 | -93.3 |
| color-border-focus | color-bg-canvas | ui | 78.6 | -66.2 | 102.1 | -93.3 |
| color-border-selected | color-bg-canvas | ui | 78.6 | -57.6 | 102.1 | -93.3 |
| color-border-strong | color-bg-surface | ui | 71.5 | -33.7 * | 102.1 | -93.3 |
| color-border-control-hover | color-bg-surface | ui | 83.7 | -42.5 * | 102.1 | -93.3 |
| color-border-focus | color-bg-surface | ui | 81.7 | -65.7 | 102.1 | -93.3 |
| color-border-selected | color-bg-surface | ui | 81.7 | -57.1 | 102.1 | -93.3 |
| color-border-strong | color-bg-surface-sunken | ui | 63.9 | -34.2 * | 102.1 | -93.3 |
| color-border-control-hover | color-bg-surface-sunken | ui | 76.2 | -43 * | 102.1 | -93.3 |
| color-border-focus | color-bg-surface-sunken | ui | 74.1 | -66.2 | 102.1 | -93.3 |
| color-border-selected | color-bg-surface-sunken | ui | 74.1 | -57.6 | 102.1 | -93.3 |
| color-border-strong | color-bg-overlay | ui | 71.5 | -32.1 * | 102.1 | -93.3 |
| color-border-control-hover | color-bg-overlay | ui | 83.7 | -41 * | 102.1 | -93.3 |
| color-border-focus | color-bg-overlay | ui | 81.7 | -64.1 | 102.1 | -93.3 |
| color-border-selected | color-bg-overlay | ui | 81.7 | -55.5 | 102.1 | -93.3 |
| color-focus-ring | color-focus-ring-inner | ui | 81.7 | -65.7 | 102.1 | -93.3 |
| color-signature-text | color-bg-surface | large | 78.6 | -77.5 | 95.5 | -94.4 |
| color-signature-text | color-bg-canvas | large | 75.6 | -78 | 95.5 | -94.4 |
| color-signature-on-fill | color-signature-fill | text | 62.8 | 67.9 | 62.8 | 67.9 |
| color-text-primary | color-highlight | text | 88.8 | -87.7 | 84.1 | -87.7 |
| color-text-primary | color-selection | text | 80.8 | -84.1 | 87 | -89.4 |
| color-dataviz-label | color-bg-surface | text | 77.8 | -42.5 * | 83.7 | -65 |
| color-dataviz-axis | color-bg-surface | ui | 71.5 | -33.7 * | 102.1 | -93.3 |
| color-dataviz-cat-1 | color-bg-surface | ui | 77 | -53.8 | 77 | -54.3 |
| color-dataviz-cat-2 | color-bg-surface | ui | 57.5 | -70.1 | 57.5 | -70.6 |
| color-dataviz-cat-3 | color-bg-surface | ui | 64.7 | -70.8 | 64.7 | -71.3 |
| color-dataviz-cat-4 | color-bg-surface | ui | 90 | -35.4 * | 90 | -35.9 * |
| color-dataviz-cat-5 | color-bg-surface | ui | 90.7 | -35.5 * | 90.7 | -36.1 * |
| color-dataviz-cat-6 | color-bg-surface | ui | 73.4 | -50.1 | 73.4 | -50.6 |
| color-dataviz-cat-7 | color-bg-surface | ui | 65 | -70.8 | 65 | -71.3 |
| color-dataviz-cat-8 | color-bg-surface | ui | 67.7 | -35.5 * | 67.7 | -36 * |
| color-dataviz-div-1 | color-bg-surface | ui | 83.7 | -67 | 83.7 | -67.5 |
| color-dataviz-div-7 | color-bg-surface | ui | 73 | -69 | 73 | -69.5 |
| color-text-disabled | color-bg-surface | exempt | 50.5 | -17.4 | 71.5 | -34.2 |
| color-action-disabled-text | color-action-disabled-bg | exempt | 43 | -16.8 | 71.5 | -34.2 |
| color-action-disabled-border | color-bg-surface | exempt | 18.5 | 0 | 71.5 | -34.2 |
| color-action-primary-text | color-action-primary-bg | text | -86.5 | 59.3 * | -100.9 | 93 |
| color-action-primary-text | color-action-primary-bg-hover | text | -90.7 | 67.4 | -104.3 | 66.3 |
| color-action-primary-text | color-action-primary-bg-active | text | -100.9 | 71.6 | -104.3 | 66.3 |
| color-feedback-success-border | color-feedback-success-bg | deco | 34.6 | -11.8 | 97.6 | -70.9 |
| color-feedback-success-border | color-bg-surface | deco | 38.9 | -14 | 97.6 | -70.9 |
| color-feedback-warning-border | color-feedback-warning-bg | deco | 37.4 | -10.5 | 98.6 | -67.6 |
| color-feedback-warning-border | color-bg-surface | deco | 42.4 | -12.4 | 98.6 | -67.6 |
| color-feedback-danger-border | color-feedback-danger-bg | deco | 38.7 | -10.3 | 98.4 | -66.7 |
| color-feedback-danger-border | color-bg-surface | deco | 43.7 | -12.1 | 98.4 | -66.7 |
| color-feedback-info-border | color-feedback-info-bg | deco | 36.4 | -11 | 98.1 | -69 |
| color-feedback-info-border | color-bg-surface | deco | 40.9 | -13 | 98.1 | -69 |
| color-accent-subtle-border | color-accent-subtle | deco | 18.4 | -11.4 | 97.3 | -91.2 |
| color-accent-subtle-border | color-bg-surface | deco | 28.2 | -13.4 | 97.8 | -93.8 |
| color-border-default | color-bg-canvas | deco | 15.4 | 0 | 102.1 | -93.3 |
| color-border-subtle | color-bg-canvas | deco | 10.3 | 0 | 102.1 | -93.3 |
| color-border-default | color-bg-surface | deco | 18.5 | 0 | 102.1 | -93.3 |
| color-border-subtle | color-bg-surface | deco | 13.4 | 0 | 102.1 | -93.3 |
| color-border-overlay | color-bg-overlay | deco | 18.5 | 0 | 102.1 | -93.3 |
| color-dataviz-grid | color-bg-surface | deco | 13.4 | 0 | 50.5 | -17.9 |
| button-primary-text | button-primary-bg | text | -86.5 | 59.3 * | -100.9 | 93 |
| button-primary-text | button-primary-bg-hover | text | -90.7 | 67.4 | -104.3 | 66.3 |
| button-primary-text | button-primary-bg-active | text | -100.9 | 71.6 | -104.3 | 66.3 |
| button-secondary-text | button-secondary-bg | text | 102.1 | -92.2 | 102.1 | -93.3 |
| button-secondary-text | button-secondary-bg-hover | text | 91 | -91.3 | 94.5 | -92.2 |
| button-secondary-text | color-action-secondary-bg-active | text | 86.3 | -90.1 | 91 | -91.3 |
| button-ghost-text | color-action-ghost-bg | text | 99 | -93.3 | 102.1 | -93.3 |
| button-ghost-text | button-ghost-bg-hover | text | 91 | -91.3 | 94.5 | -92.2 |
| button-ghost-text | color-action-ghost-bg-active | text | 86.3 | -90.1 | 91 | -91.3 |
| button-destructive-text | button-destructive-bg | text | -79.4 | 49.5 * | -101.4 | 92 |
| button-destructive-text | button-destructive-bg-hover | text | -85 | 57.5 * | -104.3 | 66.3 |
| button-destructive-text | color-action-destructive-bg-active | text | -101.4 | 67.9 | -104.3 | 66.3 |
| button-secondary-border | button-secondary-bg | ui | 71.5 | -33 * | 102.1 | -93.3 |
| button-secondary-border | color-bg-surface | ui | 71.5 | -33.7 * | 102.1 | -93.3 |
| input-text | input-bg | text | 102.1 | -92.8 | 102.1 | -93.3 |
| input-text | color-bg-surface-sunken | text | 94.5 | -93.3 | 102.1 | -93.3 |
| input-placeholder | input-bg | text | 77.8 | -42.5 * | 83.7 | -65 |
| input-placeholder | color-bg-surface-sunken | text | 70.3 | -43 * | 83.7 | -65 |
| input-border | input-bg | ui | 71.5 | -33.7 * | 102.1 | -93.3 |
| input-border | color-bg-surface | ui | 71.5 | -33.7 * | 102.1 | -93.3 |
| input-border | color-bg-canvas | ui | 68.4 | -34.2 * | 102.1 | -93.3 |
| input-border-hover | input-bg | ui | 83.7 | -42.5 * | 102.1 | -93.3 |
| input-border-hover | color-bg-surface | ui | 83.7 | -42.5 * | 102.1 | -93.3 |
| input-border-hover | color-bg-canvas | ui | 80.7 | -43 * | 102.1 | -93.3 |
| input-border-focus | input-bg | ui | 81.7 | -65.7 | 102.1 | -93.3 |
| input-border-focus | color-bg-surface | ui | 81.7 | -65.7 | 102.1 | -93.3 |
| input-border-focus | color-bg-canvas | ui | 78.6 | -66.2 | 102.1 | -93.3 |
| input-border-invalid | input-bg | ui | 74.2 | -47 | 98.4 | -66.7 |
| input-border-invalid | color-bg-surface | ui | 74.2 | -47 | 98.4 | -66.7 |
| input-border-invalid | color-bg-canvas | ui | 71.1 | -47.5 | 98.4 | -66.7 |
| color-text-primary | card-bg | text | 102.1 | -92.2 | 102.1 | -93.3 |
| color-text-secondary | card-bg | text | 83.7 | -63.9 | 102.1 | -93.3 |
| card-border | card-bg | deco | 18.5 | 0 | 102.1 | -93.3 |
| card-border | color-bg-canvas | deco | 15.4 | 0 | 102.1 | -93.3 |
| signature-numeral-text | color-bg-surface | large | 78.6 | -77.5 | 95.5 | -94.4 |
| signature-numeral-text | card-bg | large | 78.6 | -76.9 | 95.5 | -94.4 |
