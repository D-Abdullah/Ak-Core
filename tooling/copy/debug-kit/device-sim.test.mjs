// The simulated device and the checks of its receiver: offline queue and replay, gaps, repeats, wrong clocks,
// bad messages and silence.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadCatalogue } from './catalogue.mjs';
import { Device, QUEUE_MAX, Receiver, SILENT_MS, simulate } from './device-sim.mjs';
import { missingParts, parse, story } from './logs.mjs';
import { timeline } from './trace.mjs';

function rig(clock = { at: 1_000_000 }) {
  const lines = [];
  const write = (text) => lines.push(text);
  const receiver = new Receiver({ write, now: () => clock.at });
  const read = () => parse(lines.join('\n')).lines;
  return { clock, write, receiver, read, text: () => lines.join('\n') };
}
const codes = (lines) => lines.filter((l) => l.code).map((l) => l.code);

test('messages wait without a link and arrive later, all and in order', async () => {
  const { write, receiver, read, clock } = rig();
  const device = await simulate({ receive: (m) => receiver.receive(m), write, now: () => (clock.at += 1000) });
  const arrived = read().filter((l) => l.event === 'device.message');
  assert.deepEqual(arrived.map((l) => l.seq), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(device.queue.length, 0);
  assert.deepEqual(codes(read()), []);
  // A replayed message keeps the time it was made, not the time it arrived.
  assert.ok(Date.parse(arrived[3].occurredAt) < Date.parse(arrived[3].time));
});

test('one message is one trace with both sides, and a lost one is named as missing', async () => {
  const { write, receiver, read, text } = rig();
  await simulate({ messages: 2, offline: [9, 9], receive: (m) => receiver.receive(m), write, now: () => 1_000_000 });
  const first = read().find((l) => l.event === 'message.sent');
  const out = timeline(text(), first.messageId, await loadCatalogue());
  assert.match(out, /device-gateway/);
  assert.match(out, /device-sim +\*/);
  const lost = story(read(), first.messageId).filter((l) => l.event !== 'device.message');
  assert.match(missingParts(lost).join(' '), /no receiver logged it/);
});

test('a full queue drops the oldest, and the receiver sees the gap', async () => {
  const { write, receiver, read } = rig();
  let connected = true;
  const device = new Device({ id: 'sim-1', write, now: () => 1_000_000, link: async (m) => connected && receiver.receive(m) });
  await device.produce('reading', 1);
  connected = false;
  for (let i = 0; i < QUEUE_MAX + 3; i += 1) await device.produce('reading', i);
  connected = true;
  await device.flush();
  assert.equal(device.dropped, 3);
  assert.equal(read().find((l) => l.code === 'DEVICE_GAP')?.count, 3);
});

test('a repeat, a wrong clock, a bad message and silence are each reported', async () => {
  const { write, receiver, read, clock } = rig();
  let last;
  const device = new Device({ id: 'sim-1', write, now: () => clock.at, clockOffsetMs: -3_600_000, link: async (m) => receiver.receive((last = m)) });
  await device.produce('heartbeat');
  receiver.receive(last);
  receiver.receive({ ...last, seq: -1 });
  receiver.receive({ deviceId: 'x\nforged' });
  clock.at += SILENT_MS + 1;
  receiver.checkSilence();
  receiver.checkSilence();
  assert.deepEqual(codes(read()), ['DEVICE_CLOCK_SKEW', 'DEVICE_DUPLICATE', 'DEVICE_REJECTED', 'DEVICE_REJECTED', 'DEVICE_SILENT']);
});

test('a gap names the missing numbers, and a long one only the first of them', () => {
  const { receiver, read } = rig();
  let id = 0;
  const message = (seq) => ({
    v: 1, deviceId: 'sim-1', messageId: `00000000-0000-4000-8000-${String((id += 1)).padStart(12, '0')}`, seq, type: 'reading',
    deviceTime: '2026-12-25T10:00:00.000Z', sentAt: new Date(1_000_000).toISOString(), traceId: 'a'.repeat(32), value: 1,
  });
  for (const seq of [1, 4, 5, 2_000_000]) receiver.receive(message(seq));
  const gaps = read().filter((l) => l.code === 'DEVICE_GAP');
  assert.deepEqual(gaps.map((l) => l.count), [2, 1_999_994]);
  assert.equal(gaps[0].detail, 'missing: 2, 3');
  assert.match(gaps[1].detail, /^missing: 6, 7, .*, 25 and 1999974 more$/);
});

test('the device says when its link goes down and up, and how many messages wait then', async () => {
  const { write, receiver, read } = rig();
  await simulate({ receive: (m) => receiver.receive(m), write, now: () => 1_000_000 });
  assert.deepEqual(read().filter((l) => l.event.startsWith('link.')).map((l) => [l.event, l.count, l.deviceId]), [
    ['link.down', 1, 'sim-1'],
    ['link.up', 4, 'sim-1'],
  ]);
});
