/**
 * daily-report — secret shapes and command redaction.
 *
 * SECRET_PATTERNS is the V5 list (validate.mjs). The hooks no longer derive anything from free command text
 * (security review SEC-06): a command id is built from a fixed vocabulary only (lib/ledger.mjs commandId).
 */

/** V5 — secret shapes. A credential reaching a manager's inbox is unrecoverable. */
export const SECRET_PATTERNS = [
  [/\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, "AWS access key id"],
  [/\bghp_[A-Za-z0-9]{20,}\b/g, "GitHub personal access token"],
  [/\bgh[pousr]_[A-Za-z0-9]{20,}\b/g, "GitHub token"],
  [/\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g, "Slack token"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/g, "private key block"],
  [/\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*/g, "bearer token"],
  // R-111: a credential word may end a longer variable name (CONTEXT7_API_KEY, GH_TOKEN); quoted values count.
  [/\b[\w-]*?(?:password|passwd|pwd|secret|api[_-]?key|access[_-]?key|token)["']?\s*[:=]\s*(?:"[^"\n]{6,}"|'[^'\n]{6,}'|[^\s"']{6,})/gi, "inline credential"],
  [/\bgithub_pat_[A-Za-z0-9_]{20,}/g, "GitHub fine-grained token"],
  [/\bPGPASSWORD=\S+/g, "postgres password"],
  [/\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s:]+:[^\s@]+@/g, "connection string with a password"],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, "JWT"],
];

/** Mask every V5 secret shape (R-103): used for diagnostics, hook logs and persisted commit subjects. */
export function redactSecrets(s) {
  let out = String(s ?? "");
  for (const [re] of SECRET_PATTERNS) out = out.replace(new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`), "[redacted]");
  return out;
}

/** True when any V5 secret shape occurs in `s`. */
export function hasSecretShape(s) {
  return SECRET_PATTERNS.some(([re]) => new RegExp(re.source, re.flags.replace("g", "")).test(String(s ?? "")));
}
