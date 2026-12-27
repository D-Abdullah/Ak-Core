#!/usr/bin/env node
// Many buyers ask a running system for the last item at the same moment, again and again: exactly one may
// get it, and every other one must hear that it is sold out. It tests the whole way through the API to
// PostgreSQL; the test of the same name in the application goes to the database directly.
//
//   node tooling/patterns/race.mjs [--url http://127.0.0.1:47810] [--buyers 50] [--rounds 10]
import { resolve } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { buy, newItem, option } from './shop.mjs';

/** Runs the rounds and returns what was wrong; an empty list is a pass. */
export async function race({ url, buyers, rounds, log = () => {} }) {
  // Fewer than two buyers or no round would pass without a race.
  if (!Number.isInteger(buyers) || buyers < 2 || !Number.isInteger(rounds) || rounds < 1) throw new Error('A race needs at least 2 buyers and 1 round');
  const problems = [];
  for (let round = 1; round <= rounds; round += 1) {
    const item = await newItem(url, 1);
    const answers = await Promise.all(Array.from({ length: buyers }, () => buy(url, item)));
    const won = answers.filter((answer) => answer === 'won').length;
    const soldOut = answers.filter((answer) => answer === 'sold_out').length;
    const other = [...new Set(answers.filter((answer) => answer !== 'won' && answer !== 'sold_out'))];
    log(`round ${round}: ${won} won, ${soldOut} sold out, ${buyers - won - soldOut} other`);
    if (won !== 1) problems.push(`round ${round}: ${won} buyers got the one item`);
    if (other.length) problems.push(`round ${round}: unexpected answers: ${other.join(', ')}`);
  }
  return problems;
}

async function main(args) {
  const problems = await race({
    url: option(args, '--url', 'http://127.0.0.1:47810'),
    buyers: Number(option(args, '--buyers', '50')),
    rounds: Number(option(args, '--rounds', '10')),
    log: (line) => process.stdout.write(`${line}\n`),
  });
  for (const problem of problems) process.stdout.write(`FAIL ${problem}\n`);
  process.stdout.write(problems.length ? 'race failed\n' : 'race passed: the last item was sold once in every round\n');
  process.exitCode = problems.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main(process.argv.slice(2));
