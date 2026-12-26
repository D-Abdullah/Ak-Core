// AK Default — the approval that release.ts states is one that the owner's record holds, and only components of that release are called approved.
// A build cannot prove who wrote the record: the signed release tag does that. It does stop an approval that exists only in the constants of the source.
//
// The row the owner writes in ai/DECISIONS.md: the decision text (third column) starts with one fixed sentence, bold or not:
//   | PD-200 | 2027-01-31 | **The release of AK Default 2.0.0 is approved.** Anything else may follow. | where it was said |
// A task number (A3.8) or a decision (PD-200, CR-046) in brackets may stand before the full stop, and nothing else: "... is approved (A3.8)." A row that words it differently is not read as an approval,
// because a looser match took "approval is pending", "not approved" and "approved (not yet)" for one.

/**
 * The last release against the owner's decisions (ai/DECISIONS.md of the repository; null when this folder is used without it, then nothing
 * can be compared). The row of the decision must have that date and approve exactly that version, in the form above.
 */
export function approvalRecordProblems(last: { version: string; date: string; decision: string }, record: string | null): string[] {
  if (record === null) return [];
  const row = record.split('\n').find((l) => l.startsWith(`| ${last.decision} | ${last.date} |`));
  const approval = new RegExp(`^(\\*\\*)?The release of AK Default ${last.version.replaceAll('.', '\\.')} is approved( \\(([A-Z]\\d+(\\.\\d+)*|(PD|CR)-\\d+)\\))?\\.(\\*\\*)?( |$)`);
  return approval.test(row?.split('|')[3]?.trim() ?? '') ? []
    : [`source/tokens/release.ts: LAST_RELEASE says ${last.decision} of ${last.date} approved ${last.version}, but ai/DECISIONS.md has no such row that starts "The release of AK Default ${last.version} is approved."`];
}

/** APPROVED_COMPONENTS holds only names that the released inventory had. */
export function approvedListProblems(approved: readonly string[], released: readonly string[]): string[] {
  return approved.filter((x) => !released.includes(x)).map((x) => `source/inventory.ts: APPROVED_COMPONENTS names ${x}, which was not in the released inventory (source/check-released.json)`);
}
