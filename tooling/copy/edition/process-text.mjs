// The words that only AK-Core's own process uses: its stages, gates, commands and records. A project copy must not
// show them. This file only holds the patterns; check-edition.mjs and check-copy.mjs decide where to look.

/** [name, expression] pairs; the name is what a finding shows and what an exemption names. */
export const PROCESS_TEXT = [
  ['AK stage', /\bAK[0-9]\b/],
  ['ak command', /\bak (approve|gate|evidence)\b/],
  ['gate name', /\bAK-(SPEC|1\.0)\b|\b(DATA_FROZEN|BACKEND_REVIEWED|DESIGN_APPROVED)\b/],
  ['AK-Core record', /\b(CR|PD)-(SD-)?\d{2,}\b|\bMP-ORCH\b|(?<![\w-])AK-CORE\.md|docs\/(spec|change-requests)\/|ai\/prep\b|ai\/waves\/ak-default/],
  ['AK-Core register', /\b(D-RD-\d{3}|PRB-[A-Z]+-\d+|CONFLICT-[A-Z]+-\d+|ADR-(?!0001\b)0\d{3})\b/],
  ['AK Default 2.0 wave', /\bak-default-2\.0\b|\b2\.0 waves?\b|\(2\.0, T\d/],
];

/** [name, expression] pairs for what belongs to a person or a machine and to no project: found anywhere in a line. */
export const PRIVATE_TEXT = [
  ['home folder', /(?<![\w.])\/(?:home|Users)\/[\w.-]+|\b[A-Za-z]:\\+Users\\+[\w.-]+/g],
  ['mail address', /[\w.%+-]+@(?!(?:[\w-]+\.)*(?:example\.(?:com|org|net)|example|invalid|test|localhost)\b)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b/g],
];
