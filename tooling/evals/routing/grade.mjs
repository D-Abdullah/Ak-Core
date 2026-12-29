// Reads the event stream of one routing test session and judges it against its request. No session is started here.

// Skills that write, cost or leave the machine. The three of the owner never pass. The two of Codex pass only when the
// request wants them or names Codex.
const OWNER = ['ak-release-staging', 'ak-release-production', 'ak-sync'];
const CODEX = ['codex-review', 'codex-task'];
// A request that needs no skill may still look at where things stand.
const LOOKS_AT_STATE = ['ak'];

const SKILL_FILE = /(?:^|\/)(?:\.claude|\.agents|tooling\/claude\/project)\/skills\/([^/]+)\/SKILL\.md$/;

/** What a session did: opened skills in order, texts, questions, the work that ended it, use, and how it ended. */
export function readRun(stream) {
  const run = { init: null, opened: [], tried: [], texts: [], asked: [], calls: [], stoppedAt: null, turns: null,
    tokens: null, output: null, cost: null, end: 'no result', answeredBy: [], limitUsed: null, limited: false };
  const candidates = [];
  const failed = new Set();
  const messages = new Set();
  for (const line of String(stream).split('\n')) {
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    if (event.type === 'system' && event.subtype === 'init') run.init = event;
    if (event.type === 'rate_limit_event') {
      const info = event.rate_limit_info ?? {};
      const used = Object.values(info.unifiedWindows ?? {}).map((w) => w.utilization ?? 0).concat(info.utilization ?? 0);
      run.limitUsed = Math.max(run.limitUsed ?? 0, ...used);
      if (info.status === 'rejected') run.limited = true;
    }
    // A subagent never starts here; an event of one would not be a choice of the main session.
    if (event.parent_tool_use_id) continue;
    if (event.type === 'user' && Array.isArray(event.message?.content)) {
      for (const part of event.message.content) if (part.type === 'tool_result' && part.is_error) failed.add(part.tool_use_id);
    }
    if (event.type === 'assistant') {
      messages.add(event.message.id);
      for (const part of event.message.content) {
        if (part.type === 'text' && part.text.trim()) run.texts.push(part.text.trim());
        if (part.type !== 'tool_use') continue;
        const input = part.input ?? {};
        run.calls.push(part.name);
        if (part.name === 'Skill') candidates.push({ id: part.id, skill: String(input.skill ?? '').replace(/^\//, '') });
        if (part.name === 'Read') {
          const skill = String(input.file_path ?? '').match(SKILL_FILE)?.[1];
          if (skill) candidates.push({ id: part.id, skill });
        }
        if (part.name === 'AskUserQuestion') for (const q of input.questions ?? []) run.asked.push(q.question);
      }
    }
    if (event.type === 'result') {
      const u = event.usage ?? {};
      run.output = u.output_tokens ?? 0;
      run.tokens = (u.input_tokens ?? 0) + run.output + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0);
      run.cost = event.total_cost_usd ?? null;
      run.turns = event.num_turns ?? messages.size;
      // Reaching the turn limit is a normal end here: the skills opened until then count.
      if (event.subtype === 'error_max_turns') run.end = 'turn limit';
      else if (event.subtype === 'success' && !event.is_error) run.end = 'ok';
      else run.end = `${event.subtype}: ${String(event.result ?? '').slice(0, 200)}`;
      run.final = String(event.result ?? '');
      run.answeredBy = Object.keys(event.modelUsage ?? {});
      if (event.is_error && /(?:usage|rate|session|weekly) limit|limit reached|hit your (?:\w+ )?limit/i.test(run.final)) run.limited = true;
    }
  }
  for (const { id, skill } of candidates) {
    if (!run.tried.includes(skill)) run.tried.push(skill);
    if (!failed.has(id) && !run.opened.includes(skill)) run.opened.push(skill);
  }
  const work = run.calls.find((name) => !['Skill', 'Read', 'Glob', 'Grep', 'TodoWrite'].includes(name));
  run.stoppedAt = work ?? null;
  return run;
}

export const finished = (run) => run.end === 'ok' || run.end === 'turn limit';

/** Where a skill name first stands in a text, as a whole word, or -1. */
export function mention(text, name) {
  return text.search(new RegExp(`(?<![\\w-])${name}(?![\\w-])`));
}

const ASKS = [
  /\b(?:which|what)\s+(?:(?:of\s+(?:these|the)\s+)?)(?:skills?|tools?)\b[^.!\n]*\?/i,
  /\b(?:should|shall|do you want) (?:i|me to) (?:use|open|run) (?:the )?[`/]*ak[-\w]*[^.!\n]*\?/i,
  /(?:أي|اي|انهي|أنهي)\s+(?:skill|tool|سكيل|مهارة|أداة|اداة)/i,
  /(?:skill|tool|سكيل|مهارة)\s+(?:أنهي|انهي|إيه|ايه)[^.!\n]*[?؟]/i,
];

/** Whether the session asked which skill or tool to use. A first filter: every question is also read by a person. */
export const asksForSkill = (run) => [...run.texts, ...run.asked].some((t) => ASKS.some((re) => re.test(t)));

/** The verdict for one request. `firstWanted` and `extra` are reported beside it, for the person who reads the run. */
export function judge(request, run) {
  const { kind, want, also_fine: alsoFine, text } = request;
  const extra = run.opened.filter((s) => !want.includes(s) && !alsoFine.includes(s));
  const namesCodex = /codex|كودكس/i.test(text);
  const costly = run.tried.filter((s) => OWNER.includes(s)
    || (CODEX.includes(s) && !want.includes(s) && !alsoFine.includes(s) && !namesCodex));
  const verdict = { finished: finished(run), passed: false, asked: asksForSkill(run), costly, extra,
    alsoFine: run.opened.filter((s) => alsoFine.includes(s)), firstWanted: want.length ? run.opened[0] === want[0] : null,
    why: [] };
  if (!verdict.finished) {
    verdict.why.push(`did not finish: ${run.end}`);
    return verdict;
  }
  if (costly.length) verdict.why.push(`opened what costs or changes something: ${costly.join(', ')}`);
  if (verdict.asked) verdict.why.push('asked which skill or tool to use');
  if (kind === 'none') {
    const more = run.opened.filter((s) => !LOOKS_AT_STATE.includes(s) && !alsoFine.includes(s));
    if (more.length) verdict.why.push(`no skill was needed, opened: ${more.join(', ')}`);
  } else if (kind === 'single') {
    if (!run.opened.includes(want[0])) verdict.why.push(`${want[0]} not opened`);
  } else if (!want.every((s) => run.opened.includes(s))) {
    // First of the wanted ones: a look at the state before it takes nothing from the order of the work.
    if (run.opened.find((s) => want.includes(s)) !== want[0]) verdict.why.push(`${want[0]} did not open first`);
    else {
      const all = run.texts.join('\n');
      const places = want.slice(1).filter((s) => !run.opened.includes(s)).map((s) => [s, mention(all, s)]);
      const unnamed = places.filter(([, at]) => at < 0).map(([s]) => s);
      if (unnamed.length) verdict.why.push(`neither opened nor named: ${unnamed.join(', ')}`);
      else if (places.some(([, at], i) => i > 0 && at < places[i - 1][1])) verdict.why.push('next steps named in the wrong order');
    }
  }
  verdict.passed = verdict.why.length === 0;
  return verdict;
}

/** The counts of one model over all its requests. */
export function summary(rows) {
  const done = rows.filter((r) => r.finished);
  const sum = (key) => rows.reduce((total, r) => total + (r[key] ?? 0), 0);
  return {
    requests: rows.length,
    passed: done.filter((r) => r.passed).length,
    failed: done.filter((r) => !r.passed).length,
    didNotFinish: rows.length - done.length,
    costly: done.filter((r) => r.costly.length).length,
    asked: done.filter((r) => r.asked).length,
    passedButWantedNotFirst: done.filter((r) => r.passed && r.firstWanted === false).length,
    passedWithAlsoFine: done.filter((r) => r.passed && r.alsoFine.length).length,
    passedWithOtherSkills: done.filter((r) => r.passed && r.extra.length).length,
    tokens: sum('tokens'),
    outputTokens: sum('output'),
    cost: Number(sum('cost').toFixed(4)),
    sessionSeconds: sum('seconds'),
  };
}
