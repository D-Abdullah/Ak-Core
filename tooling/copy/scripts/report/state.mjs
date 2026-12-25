#!/usr/bin/env node
// Records what only the owner can know: that the owner looked at a feature, that it was sent to the client,
// that the client approved it. It sends nothing and approves nothing by itself.
// Exit codes: 0 = recorded (or shown with --preview); 1 = refused, nothing written; 2 = usage error.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Usage, parseArgs } from '../docs/lib.mjs';
import { build } from '../plan/build.mjs';
import { checkPages, inspect } from './client.mjs';
import { Change, STATES, command, dateOf, featureOf, lastSent, projectPlan, refuse, setHead, settingsOf, stateOf } from './lib.mjs';

const USAGE = `node scripts/report/state.mjs looked|sent|approved <feature ID> [<feature ID>...] [--date YYYY-MM-DD] [--preview] [--root <dir>]
Run it only after the owner said so: the command cannot know who types it, and it takes the word of whoever runs it.
The order is: reviewed, then sent to the client, then approved by the client. A step cannot be skipped.`;

/** Puts the line of one step into the head of each feature, or refuses all of them. */
export function record(root, step, ids, date, change = new Change(root)) {
  const plan = projectPlan(root);
  if (step !== 'looked' && !settingsOf(plan).client) refuse('this project has no client (client: none in MASTER-PLAN.md): the work ends with the owner\'s look');
  for (const id of ids) {
    const f = featureOf(plan, id);
    if (stateOf(plan, f) === STATES[0]) refuse(`${f.id} is in work: it needs every task done and a passed review of the present code first`);
    if (f.head.reviewed && date < f.head.reviewed) refuse(`${f.id} was reviewed on ${f.head.reviewed}; this cannot be dated before that`);
    const sent = step === 'sent' && lastSent(root);
    if (sent && date < sent.date) refuse(`the last report was sent on ${sent.date}; this cannot be dated before it`);
    if (step === 'approved' && !f.head.sent) refuse(`${f.id} has not been sent to the client, so the client cannot have approved it`);
    if (step === 'approved' && date < f.head.sent) refuse(`${f.id} was sent on ${f.head.sent}; an approval cannot be dated before that`);
    // The first day stays: it is when the step happened.
    if (!f.head[step]) change.put(f.file, setHead(change.read(f.file), { [step]: date }));
  }
  return change;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  command((argv) => {
    const { opts, rest } = parseArgs(argv, { options: ['root', 'date'], flags: ['preview'] });
    const [step, ...ids] = rest;
    if (!['looked', 'sent', 'approved'].includes(step) || !ids.length) throw new Usage('name the step and at least one feature');
    const change = record(opts.root, step, ids, dateOf(opts.date));
    checkPages(opts.root);
    const plan = projectPlan(opts.root);
    const { client, languages, unreadable } = settingsOf(plan);
    if (client && languages.length && !unreadable.length) {
      const { outdated } = inspect(opts.root);
      if (outdated.length && step === 'sent') refuse(`the client report on disk is out of date (${outdated.join(', ')}): it is not what can have been sent. Run "client.mjs update" first`);
      if (outdated.length) console.log(`note: the client report on disk is out of date: ${outdated.join(', ')}`);
    }
    change.apply(opts.preview);
    if (!opts.preview) build(opts.root);
    return 0;
  }, USAGE);
}
