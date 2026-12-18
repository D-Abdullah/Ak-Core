/**
 * daily-report — secret shapes and command redaction.
 *
 * SECRET_PATTERNS is the V5 list (validate.mjs). redactCommand() is applied before any command-derived text reaches
 * the plaintext ledger (security review SEC-03): VAR=value assignments, URL userinfo and every secret shape are
 * removed. The hooks store only a command id and a gate name, never the raw command.
 */

/** V5 — secret shapes. A credential reaching a manager's inbox is unrecoverable. */
export const SECRET_PATTERNS = [
  [/\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, "AWS access key id"],
  [/\bghp_[A-Za-z0-9]{20,}\b/g, "GitHub personal access token"],
  [/\bgh[pousr]_[A-Za-z0-9]{20,}\b/g, "GitHub token"],
  [/\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g, "Slack token"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/g, "private key block"],
  [/\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*/g, "bearer token"],
  [/\b(?:password|passwd|pwd|secret|api[_-]?key|token)\s*[:=]\s*\S{6,}/gi, "inline credential"],
  [/\bPGPASSWORD=\S+/g, "postgres password"],
  [/\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s:]+:[^\s@]+@/g, "connection string with a password"],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, "JWT"],
];

/** Remove assignments, URL userinfo, option values that look like credentials and every secret shape. */
export function redactCommand(cmd) {
  let t = String(cmd ?? "")
    .replace(/(^|\s)[A-Za-z_][A-Za-z0-9_]*=\S*/g, "$1")                  // VAR=value anywhere
    .replace(/([a-z][a-z0-9+.-]*:\/\/)[^\s/@]*@/gi, "$1")                // URL userinfo
    .replace(/(--?[\w-]*(?:token|secret|password|passwd|key|auth)[\w-]*)(?:[=\s]+)\S+/gi, "$1"); // option values
  for (const [re] of SECRET_PATTERNS) t = t.replace(new RegExp(re.source, re.flags), " ");
  return t.replace(/\s+/g, " ").trim();
}

/** True when any secret shape remains. */
export const hasSecretShape = (s) => SECRET_PATTERNS.some(([re]) => new RegExp(re.source, re.flags.replace("g", "")).test(String(s ?? "")));
