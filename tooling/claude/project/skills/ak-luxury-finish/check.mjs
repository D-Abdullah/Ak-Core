// Checks the skill ak-luxury-finish with the shared rules of skills.
// Usage: node tooling/claude/project/skills/ak-luxury-finish/check.mjs
// It does not judge the advice; the trial runs do that.
import { run } from '../ak/check.mjs';

run('ak-luxury-finish');
