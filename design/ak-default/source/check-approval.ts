// AK Default — the approval that release.ts states is one that the owner's record holds, and only components of that release are called approved.
// A build cannot prove who wrote the record: the signed release tag does that. It does stop an approval that exists only in the constants of the source.

/**
 * The last release against the owner's decisions (ai/prep/DECISIONS.md of the repository; null when this folder is used without it, then nothing
 * can be compared). The row of the decision must have that date and speak of an approval of that version.
 */
export function approvalRecordProblems(last: { version: string; date: string; decision: string }, record: string | null): string[] {
  if (record === null) return [];
  const row = record.split('\n').find((l) => l.startsWith(`| ${last.decision} | ${last.date} |`));
  return row && row.includes(last.version) && /approv/i.test(row) ? []
    : [`source/tokens/release.ts: LAST_RELEASE says ${last.decision} of ${last.date} approved ${last.version}, but ai/prep/DECISIONS.md has no such row`];
}

/** APPROVED_COMPONENTS holds only names that the released inventory had. */
export function approvedListProblems(approved: readonly string[], released: readonly string[]): string[] {
  return approved.filter((x) => !released.includes(x)).map((x) => `source/inventory.ts: APPROVED_COMPONENTS names ${x}, which was not in the released inventory (source/check-released.json)`);
}
