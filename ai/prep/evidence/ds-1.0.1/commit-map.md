# Commit map of the 1.0.1 candidate

Date: 2026-12-20. Before anything was pushed, the local commits of `agent/claude/ak-default-1.0.1` were moved onto the branch
`agent/claude/a1-cr-029` (rebase, no conflict). The reports, logs and folder names in this folder and in `ai/prep/reviews/` name the commits
from before the move. This table gives the commit that replaced each one. The content of `design/ak-default/` is the same in both.

The old commits exist only on the author's machine. To run the negative tests again, use the new commit in place of the old reference.

| Old | New | Subject |
|---|---|---|
| `22aba64` | `4d0bca0` | fix(qa): measure every interactive ARIA role (K-01) |
| `bd5096f` | `0304a04` | fix(design): replace the global copy allow-list by reviewed exceptions (K-02, K-04) |
| `53cb1d2` | `8909e26` | fix(design): make the sample facts of the cards agree (K-06, 32 findings) |
| `60fb62a` | `c11fbbe` | fix(design): correct the wording of the cards in both languages (K-06, 38 findings) |
| `a3964e5` | `8a04cdb` | fix(design): correct icons, plural forms and one number field (K-06, 7 findings) |
| `5f5454a` | `d49a3b6` | test(design): store the K-06 triage, focused QA and reviewed ARIA snapshots |
| `3b612b4` | `2ca9fcf` | docs(design): correct the release records of AK Default 1.0.0 (A3.4) |
| `6d201ad` | `7d5407a` | build(design): AK Default 1.0.1 release candidate (A3.5) |
| `ce60af7` | `4538c27` | fix(design): type VERSION as a string so that the typecheck passes |
| `dc25051` | `4e0f1cc` | test(design): store gate and Codex audit of round 1 of AK Default 1.0.1 |
| `6e3b255` | `c2c7b06` | fix(tooling): check the checksum list first and refuse unusual input |
| `d5fdaa4` | `a894e2f` | fix(design): close the CSS findings of audit round 1 |
| `b92d21b` | `e414c28` | fix(design): correct the exports and close the gaps of the build gates |
| `f0523b0` | `cb5c2f8` | fix(design): correct card texts and guidelines of audit round 1 |
| `278f644` | `943856e` | docs(design): describe the changes of 1.0.1 exactly |
| `a680ffb` | `26a00ad` | docs(prep): triage and evidence for the source findings of round 1 |
| `28f83fc` | `4e5f3ff` | fix(design): show the action on error toasts and count from first display (P3-02, P3-07 to P3-09, P3-15) |
| `0168580` | `0fc70f4` | fix(design): keep one tab stop and one visible panel in Angular tabs (P3-04, P3-05, P3-12) |
| `11ed896` | `165f05c` | fix(design): correct Angular button, checkbox, dialog and id contracts (P3-03, P3-10, P3-11, P3-13, P3-14) |
| `9c46170` | `627df98` | fix(design): correct the Expo RTL setup and the busy button (P3-06, P3-16, P3-17) |
| `360c9f7` | `4caf87a` | docs(design): align the platform kit rules with the code (P3-03 to P3-18) |
| `732d211` | `4f54b4e` | docs(prep): triage and evidence for the platform findings of round 1 |
| `84f7a8d` | `4ff7d1d` | fix(design): show the form value when a form refuses a change (P3-22) |
| `98564ce` | `21c99c9` | docs(prep): add P3-22 to the platform triage and evidence |
| `dccea0f` | `a093698` | fix(design): reword a comment that the copy gate rejects |
| `f5d7ca2` | `ac35102` | fix(qa): measure targets, contrast, focus and states without blind spots |
| `b6fbc55` | `4500829` | fix(qa): pin the inputs, the accepted findings and the coverage of the runner |
| `6786a9f` | `24671c8` | fix(qa): read role lists, table rows and tree rows, and test the runner |
| `0febb2c` | `b095dec` | fix(qa): make the negative-test harness safe and its verdict strict |
| `6f1e532` | `e2192b5` | fix(qa): derive touch targets from the platform and check every APP control (P2-05b, P2-06b) |
| `30dd792` | `816a604` | fix(qa): accept only the shared border line of joined buttons as no overlap (P2-17) |
| `443d730` | `c45e294` | fix(qa): let the negative-test harness name the commits of a scratch tree (DS101B-09) |
| `f816c9c` | `b614d0f` | fix(qa): count a case as missed only when the old runner reports nothing (P2-13, DS101A-10) |
| `9d3ac1c` | `4df8e88` | docs(prep): triage and evidence for the QA runner findings of round 1 |
| `2439862` | `02fd03e` | fix(design): close what the stricter QA runner found, and write the checksums of round 1 |
| `34cfb8a` | `5f4007f` | docs(prep): store the round 2 gate and review results of AK Default 1.0.1 |
| `005f988` | `6b534b3` | fix(design): avatar groups, open swipe rows and the request check link |
| `ded4f35` | `98cdebf` | docs(design): name the 24 px controls and both week starts |
| `516c89d` | `3be5599` | docs(prep): triage and evidence for the design audit of round 2 |
| `b8dc4d3` | `a51056f` | fix(design): give the neutral avatar an edge in high contrast |
| `618d3d2` | `a68c469` | docs(prep): evidence for the edge of the neutral avatar |
| `f36ebd4` | `99642a5` | fix(design): close the round-2 findings in the component CSS |
| `74fb691` | `7881644` | fix(tools): stop before any file operation on a linked folder, a stale list or an unknown status |
| `7395a65` | `bb5cbe5` | docs(design): say which exported values changed, and what round 2 changes for a product |
| `1d33ea2` | `0f408af` | fix(design): close the gaps of the build gates, the exports and the target width |
| `be88c6c` | `fbea22a` | fix(design): refuse a dir attribute on an ancestor in the component CSS |
| `4c2f344` | `81e8ed1` | docs(design): browser versions, the platform rows of round 2 and an exact upgrade claim |
| `2a16998` | `e9e1406` | docs(prep): triage and evidence for the Codex, diff and technical findings of round 2 |
| `43ed39e` | `7af72b1` | fix(design): give server-rendered ids their own range (R2-P3-01) |
| `e0e6438` | `2375da8` | fix(design): handle replayed clicks and anchors without href in akButton (R2-P3-02, R2-DS102B-12) |
| `b013a46` | `ae87312` | fix(design): correct tab index, direction and modified keys (R2-P3-05, R2-P3-09, R2-P3-10) |
| `2a664b1` | `043bc2b` | fix(design): keep the time left of a paused toast and close it with Escape (R2-P3-06, R2-P3-08, R2-N1) |
| `f0e202a` | `09efb50` | fix(design): correct Expo theme types, RTL start, check mark and busy label (R2-P3-03, R2-P3-04, R2-P3-07, R2-DS102A-12) |
| `7ca39d2` | `c0d4e5c` | docs(design): update the platform kit rules for round 2 |
| `f9f086b` | `f8a300d` | fix(prep): serve the platform proofs from a fixed list on loopback and add hydration and layout proofs (R2-DS102B-01) |
| `4636b63` | `89aae16` | docs(prep): triage and evidence for the platform findings of round 2 |
| `ee47f8c` | `a961060` | docs(prep): correct a check count in the platform triage of round 2 |
| `34db063` | `1124b4c` | fix(design): reword a comment that the copy gate rejects |
| `1539744` | `859aa55` | fix(qa): close the round-2 findings of the runner (R2-P2-QA-01 to 10, DS102B-04 to 11 and 13) |
| `5471125` | `bcf7825` | fix(qa): build every fixture from the tracked files and refuse links (DS102B-02, B-03, B-10) |
| `20cadb4` | `b59766b` | fix(qa): the focused probes fail when the value or the hint is not visible (DS102B-14) |
| `1874f47` | `0609a36` | docs(prep): say that the merge steps of round 1 are done (DS102B-15) |
| `47d8a5e` | `87cfe8b` | fix(qa): the shared border exception never covers a grown hit area (DS102B-07) |
| `267d7e3` | `e208be4` | fix(qa): remove the four unused SwipeActions entries and see text cut at the start of a box (R2-GATE-01) |
| `9c3c58b` | `225ef04` | fix(qa): a box does not clip a fixed or absolute element from outside of it (R2-GATE-01) |
| `3170f20` | `2eacafe` | fix(qa): probes load the component CSS, and mutations pass the new build gates (DS102B-14) |
| `26b689e` | `721be88` | docs(prep): triage and evidence for the runner findings of round 2 |
| `463cdab` | `bf2730e` | fix(design): close the card defects that the round-2 runner found |
| `06387b3` | `6b534b3` | fix(design): avatar groups, open swipe rows and the request check link |
| `cc83f65` | `98cdebf` | docs(design): name the 24 px controls and both week starts |
| `0219f79` | `3be5599` | docs(prep): triage and evidence for the design audit of round 2 |
| `79db59d` | `a51056f` | fix(design): give the neutral avatar an edge in high contrast |
| `c3f96fb` | `a68c469` | docs(prep): evidence for the edge of the neutral avatar |
| `0e4216f` | `99642a5` | fix(design): close the round-2 findings in the component CSS |
| `36c4dfd` | `7881644` | fix(tools): stop before any file operation on a linked folder, a stale list or an unknown status |
| `10fcd5e` | `bb5cbe5` | docs(design): say which exported values changed, and what round 2 changes for a product |
| `2b815b7` | `0f408af` | fix(design): close the gaps of the build gates, the exports and the target width |
| `d1c417c` | `fbea22a` | fix(design): refuse a dir attribute on an ancestor in the component CSS |
| `70f5d99` | `81e8ed1` | docs(design): browser versions, the platform rows of round 2 and an exact upgrade claim |
| `54c9727` | `e9e1406` | docs(prep): triage and evidence for the Codex, diff and technical findings of round 2 |
| `356ed83` | `7af72b1` | fix(design): give server-rendered ids their own range (R2-P3-01) |
| `43f6985` | `2375da8` | fix(design): handle replayed clicks and anchors without href in akButton (R2-P3-02, R2-DS102B-12) |
| `b8a092e` | `ae87312` | fix(design): correct tab index, direction and modified keys (R2-P3-05, R2-P3-09, R2-P3-10) |
| `1250446` | `043bc2b` | fix(design): keep the time left of a paused toast and close it with Escape (R2-P3-06, R2-P3-08, R2-N1) |
| `cb14e21` | `09efb50` | fix(design): correct Expo theme types, RTL start, check mark and busy label (R2-P3-03, R2-P3-04, R2-P3-07, R2-DS102A-12) |
| `0faa4aa` | `c0d4e5c` | docs(design): update the platform kit rules for round 2 |
| `9936ca5` | `f8a300d` | fix(prep): serve the platform proofs from a fixed list on loopback and add hydration and layout proofs (R2-DS102B-01) |
| `e5abb62` | `89aae16` | docs(prep): triage and evidence for the platform findings of round 2 |
| `ff7c7f6` | `a961060` | docs(prep): correct a check count in the platform triage of round 2 |
| `9aff859` | `859aa55` | fix(qa): close the round-2 findings of the runner (R2-P2-QA-01 to 10, DS102B-04 to 11 and 13) |
| `d2ccc69` | `bcf7825` | fix(qa): build every fixture from the tracked files and refuse links (DS102B-02, B-03, B-10) |
| `3de5c4d` | `b59766b` | fix(qa): the focused probes fail when the value or the hint is not visible (DS102B-14) |
| `8cb0bcc` | `0609a36` | docs(prep): say that the merge steps of round 1 are done (DS102B-15) |
| `527d0d1` | `87cfe8b` | fix(qa): the shared border exception never covers a grown hit area (DS102B-07) |
| `2391cef` | `e208be4` | fix(qa): remove the four unused SwipeActions entries and see text cut at the start of a box (R2-GATE-01) |
| `7273749` | `225ef04` | fix(qa): a box does not clip a fixed or absolute element from outside of it (R2-GATE-01) |
| `fa8229b` | `2eacafe` | fix(qa): probes load the component CSS, and mutations pass the new build gates (DS102B-14) |
| `0daa799` | `721be88` | docs(prep): triage and evidence for the runner findings of round 2 |
