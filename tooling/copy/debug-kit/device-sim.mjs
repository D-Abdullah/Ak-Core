// A device without hardware, and the checks that whatever receives its messages has to make. Each message
// carries the device ID, a message ID, a sequence number and the clock of the device; heartbeats say that it
// lives; without a link messages wait in a queue and are sent again in order. Both sides write lines in the log
// format of the project, so `trace` and `errors` read them. The receiver here is a stand-in: it stores nothing.
//   node device-sim.mjs [--out <folder>] [--messages 10] [--offline 4-6] [--url <receiver>]
import { randomBytes, randomUUID } from 'node:crypto';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** Messages that wait without a link. The oldest is dropped first, and the gap then shows at the receiver. */
export const QUEUE_MAX = 100;
/** A device whose clock is off by more is reported. */
const SKEW_MS = 60_000;
/** A device that said nothing for this long is silent. */
export const SILENT_MS = 90_000;

/** Missing numbers that a gap names. */
const GAP_NAMED = 20;

const line = (level, service, traceId, event, fields, now) =>
  JSON.stringify({ level, time: new Date(now).toISOString(), service, traceId, ...fields, event });

export class Device {
  #seq = 0;
  #linked = true;

  /** `link` delivers one message and answers whether it was taken. `clockOffsetMs` makes the clock wrong. */
  constructor({ id, link, write, now = Date.now, clockOffsetMs = 0 }) {
    Object.assign(this, { id, link, write, now, clockOffsetMs, queue: [], dropped: 0 });
  }

  #clock() {
    return new Date(this.now() + this.clockOffsetMs).toISOString();
  }

  /** Queues a reading or a heartbeat and tries to send what waits. */
  async produce(type, value) {
    this.#seq += 1;
    this.queue.push({
      v: 1,
      deviceId: this.id,
      messageId: randomUUID(),
      seq: this.#seq,
      type,
      deviceTime: this.#clock(),
      traceId: randomBytes(16).toString('hex'),
      ...(value !== undefined && { value }),
    });
    if (this.queue.length > QUEUE_MAX) {
      this.queue.shift();
      this.dropped += 1;
    }
    await this.flush();
  }

  /** Sends the waiting messages, oldest first, and stops at the first that is not taken. */
  async flush() {
    while (this.queue.length) {
      const message = this.queue[0];
      const taken = await this.link({ ...message, sentAt: this.#clock() });
      if (taken !== this.#linked) {
        this.#linked = taken;
        // The number of messages that wait at this moment, the current one among them.
        const about = { deviceId: message.deviceId, count: this.queue.length };
        this.write(line('info', 'device-sim', message.traceId, taken ? 'link.up' : 'link.down', about, this.now()));
      }
      if (!taken) return;
      this.queue.shift();
      const { traceId, deviceId, messageId, seq, deviceTime } = message;
      this.write(line('info', 'device-sim', traceId, 'message.sent', { deviceId, messageId, seq, deviceTime }, this.now()));
    }
  }
}

const UUID = /^[0-9a-f-]{36}$/;

function valid(message) {
  return (
    message?.v === 1 &&
    typeof message.deviceId === 'string' &&
    /^[\w-]{1,40}$/.test(message.deviceId) &&
    UUID.test(message.messageId) &&
    Number.isInteger(message.seq) &&
    message.seq > 0 &&
    ['reading', 'heartbeat'].includes(message.type) &&
    !Number.isNaN(Date.parse(message.deviceTime)) &&
    !Number.isNaN(Date.parse(message.sentAt)) &&
    /^[0-9a-f]{32}$/.test(message.traceId) &&
    (message.value === undefined || (Number.isFinite(message.value) && Math.abs(message.value) <= 1e9))
  );
}

/** What a receiver checks and logs for each message. It remembers the last number of each device. */
export class Receiver {
  #devices = new Map();

  constructor({ write, now = Date.now }) {
    Object.assign(this, { write, now });
  }

  #log(level, traceId, event, fields) {
    this.write(line(level, 'device-gateway', traceId, event, fields, this.now()));
  }

  receive(message) {
    const received = this.now();
    if (!valid(message)) {
      this.#log('error', randomBytes(16).toString('hex'), 'device.rejected', { code: 'DEVICE_REJECTED', detail: 'not the message format' });
      return false;
    }
    const { traceId, deviceId, messageId, seq, deviceTime, sentAt } = message;
    const device = this.#devices.get(deviceId) ?? { last: 0, seen: new Set() };
    this.#devices.set(deviceId, device);
    device.at = received;
    device.silent = false;

    // The clock is compared at the moment of sending: an old message from a queue is not a wrong clock.
    const skewMs = Date.parse(sentAt) - received;
    const about = { deviceId, messageId, seq, deviceTime };
    if (device.seen.has(messageId)) {
      this.#log('warn', traceId, 'device.duplicate', { ...about, code: 'DEVICE_DUPLICATE' });
      return true;
    }
    if (device.last && seq > device.last + 1) {
      const count = seq - device.last - 1;
      const named = Array.from({ length: Math.min(count, GAP_NAMED) }, (_, i) => device.last + 1 + i).join(', ');
      const detail = `missing: ${named}${count > GAP_NAMED ? ` and ${count - GAP_NAMED} more` : ''}`;
      this.#log('error', traceId, 'device.gap', { ...about, code: 'DEVICE_GAP', count, detail });
    }
    if (Math.abs(skewMs) > SKEW_MS) this.#log('warn', traceId, 'device.clock', { ...about, code: 'DEVICE_CLOCK_SKEW', skewMs });
    device.seen.add(messageId);
    // Only the newest IDs are kept: a repeat comes soon after the first, if at all.
    if (device.seen.size > 1000) device.seen.delete(device.seen.values().next().value);
    device.last = Math.max(device.last, seq);
    // Both clocks stay in the line. `occurredAt` is the time of the event by the clock of the receiver.
    const occurredAt = new Date(received - Math.max(Date.parse(sentAt) - Date.parse(deviceTime), 0)).toISOString();
    this.#log('info', traceId, 'device.message', { ...about, occurredAt, outcome: message.type });
    return true;
  }

  /** Reports each device that has been silent too long, once per silence. */
  checkSilence() {
    for (const [deviceId, device] of this.#devices) {
      if (device.silent || this.now() - device.at <= SILENT_MS) continue;
      device.silent = true;
      this.#log('error', randomBytes(16).toString('hex'), 'device.silent', { code: 'DEVICE_SILENT', deviceId, seq: device.last });
    }
  }
}

/** Runs one device through a link that is cut for the messages `from` to `to`. */
export async function simulate({ messages = 10, offline = [4, 6], deviceId = 'sim-1', receive, write, now }) {
  let connected = true;
  const device = new Device({ id: deviceId, write, now, link: async (message) => connected && receive(message) });
  for (let i = 1; i <= messages; i += 1) {
    connected = i < offline[0] || i > offline[1];
    await device.produce(i % 5 === 0 ? 'heartbeat' : 'reading', i % 5 === 0 ? undefined : 20 + i);
  }
  connected = true;
  await device.flush();
  return device;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { values } = parseArgs({
    options: {
      out: { type: 'string', default: '.scratch/debug-kit/device' },
      messages: { type: 'string', default: '10' },
      offline: { type: 'string', default: '4-6' },
      url: { type: 'string' },
    },
  });
  mkdirSync(values.out, { recursive: true });
  const to = (name) => {
    const file = join(values.out, name);
    writeFileSync(file, '');
    return (text) => appendFileSync(file, `${text}\n`);
  };
  const receiver = new Receiver({ write: to('gateway.log') });
  const receive = values.url
    ? (message) =>
        fetch(values.url, {
          method: 'POST',
          headers: { 'content-type': 'application/json', traceparent: `00-${message.traceId}-${randomBytes(8).toString('hex')}-01` },
          body: JSON.stringify(message),
          signal: AbortSignal.timeout(5000),
        }).then((response) => response.ok, () => false)
    : (message) => receiver.receive(message);
  const device = await simulate({
    messages: Number(values.messages),
    offline: values.offline.split('-').map(Number),
    receive,
    write: to('device.log'),
  });
  process.stdout.write(`Logs in ${values.out}. Waiting: ${device.queue.length}, dropped: ${device.dropped}.\n`);
}
