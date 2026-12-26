#!/usr/bin/env node
// A small load test of the holds with Node alone, against the limits of load-limits.json, which the k6
// script reads too. It runs where k6 is not installed. One process makes the load, so it can be the slow
// part: a number far from the limit needs k6 and another machine.
//
//   node tooling/patterns/load.mjs [--url http://127.0.0.1:47810] [--limits <file>]
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buy, newItem, option } from './shop.mjs';

const FIELDS = ['buyers', 'seconds', 'stock', 'maxP95Ms', 'maxUnexpectedRate', 'minRequestsPerSecond'];

export function readLimits(path = fileURLToPath(new URL('./load-limits.json', import.meta.url))) {
  const limits = JSON.parse(readFileSync(path, 'utf8'));
  // A missing or misspelled limit would be a limit that nothing checks.
  const wrong = FIELDS.filter((field) => !Number.isFinite(limits[field]) || limits[field] < 0);
  if (wrong.length || Object.keys(limits).length !== FIELDS.length) throw new Error(`${path}: the limits are ${FIELDS.join(', ')}, all numbers`);
  return limits;
}

export async function load(url, limits) {
  const item = await newItem(url, limits.stock);
  const times = [];
  const counts = { won: 0, sold_out: 0, unexpected: 0 };
  const started = performance.now();
  const end = started + limits.seconds * 1000;
  const buyer = async () => {
    while (performance.now() < end) {
      const asked = performance.now();
      const answer = await buy(url, item);
      times.push(performance.now() - asked);
      counts[answer in counts ? answer : 'unexpected'] += 1;
    }
  };
  await Promise.all(Array.from({ length: limits.buyers }, buyer));
  const seconds = (performance.now() - started) / 1000;
  times.sort((a, b) => a - b);
  return {
    requests: times.length,
    ...counts,
    p95Ms: times.length ? times[Math.ceil(times.length * 0.95) - 1] : Infinity,
    requestsPerSecond: times.length / seconds,
  };
}

/** A measured number for people: two digits after the point. The limits are compared with the full number. */
const shown = (value) => Math.round(value * 100) / 100;

/** What broke a limit; an empty list is a pass. */
export function judge(result, limits) {
  const broken = [];
  if (!result.requests) broken.push('no request was made');
  if (result.p95Ms > limits.maxP95Ms) broken.push(`95 of 100 answers within ${shown(result.p95Ms)} ms, the limit is ${limits.maxP95Ms} ms`);
  if (result.unexpected / Math.max(result.requests, 1) > limits.maxUnexpectedRate) broken.push(`${result.unexpected} unexpected answers of ${result.requests}`);
  if (result.requestsPerSecond < limits.minRequestsPerSecond) broken.push(`${shown(result.requestsPerSecond)} requests each second, at least ${limits.minRequestsPerSecond} expected`);
  if (result.won !== limits.stock) broken.push(`${result.won} items were held, the stock is ${limits.stock}`);
  return broken;
}

async function main(args) {
  const limits = readLimits(option(args, '--limits', undefined));
  const result = await load(option(args, '--url', 'http://127.0.0.1:47810'), limits);
  process.stdout.write(`${JSON.stringify({ ...result, p95Ms: shown(result.p95Ms), requestsPerSecond: shown(result.requestsPerSecond) })}\n`);
  const broken = judge(result, limits);
  for (const line of broken) process.stdout.write(`FAIL ${line}\n`);
  process.stdout.write(broken.length ? 'load test failed\n' : 'load test passed: every limit is kept\n');
  process.exitCode = broken.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main(process.argv.slice(2));
