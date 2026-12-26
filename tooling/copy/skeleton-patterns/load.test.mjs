// The race and load commands against a small shop in this process, so that each of them is seen to fail:
// on a shop that sells twice, answers slowly or answers with errors.
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { judge, load, readLimits } from './load.mjs';
import { race } from './race.mjs';

const servers = [];
after(() => {
  for (const server of servers) server.closeAllConnections();
  for (const server of servers) server.close();
});

/** A shop with the addresses of the sample. `fault` is how it misbehaves. */
async function shop(fault) {
  const stock = new Map();
  let items = 0;
  const server = createServer((request, response) => {
    let body = '';
    request.on('data', (part) => (body += part));
    request.on('end', () => {
      const send = (status, data) => response.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data));
      const data = JSON.parse(body);
      if (request.url === '/api/v1/stock/items') {
        const id = `item-${(items += 1)}`;
        stock.set(id, data.quantity);
        return send(201, { id });
      }
      if (fault === 'errors') return send(500, { code: 'INTERNAL_ERROR' });
      const left = stock.get(data.itemId);
      const answer = () => {
        if (fault === 'twice') {
          // Looks first and takes later: the fault of a shop without a rule in its database.
          if (stock.get(data.itemId) > 0 || left > 0) {
            stock.set(data.itemId, stock.get(data.itemId) - 1);
            return send(201, { id: 'h' });
          }
        } else if (stock.get(data.itemId) > 0) {
          stock.set(data.itemId, stock.get(data.itemId) - 1);
          return send(201, { id: 'h' });
        }
        return send(409, { code: 'SOLD_OUT' });
      };
      return fault === 'twice' || fault === 'slow' ? setTimeout(answer, 80) : answer();
    });
  });
  servers.push(server);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return `http://127.0.0.1:${server.address().port}`;
}

const limits = { buyers: 5, seconds: 0.5, stock: 3, maxP95Ms: 60, maxUnexpectedRate: 0, minRequestsPerSecond: 10 };

test('a race passes on a shop that sells once, and fails on one that sells twice or errs', async () => {
  assert.deepEqual(await race({ url: await shop(), buyers: 50, rounds: 3 }), []);
  assert.match((await race({ url: await shop('twice'), buyers: 50, rounds: 2 })).join(), /buyers got the one item/);
  assert.match((await race({ url: await shop('errors'), buyers: 5, rounds: 1 })).join(), /0 buyers.*500 INTERNAL_ERROR/s);
});

test('a race without a race is refused', async () => {
  for (const [buyers, rounds] of [[1, 5], [50, 0], [Number.NaN, 1]]) {
    await assert.rejects(race({ url: 'http://127.0.0.1:1', buyers, rounds }), /at least 2 buyers/);
  }
});

test('the load test passes within its limits and names each limit that is broken', async () => {
  assert.deepEqual(judge(await load(await shop(), limits), limits), []);
  assert.match(judge(await load(await shop('slow'), limits), limits).join(), /limit is 60 ms/);
  assert.match(judge(await load(await shop('errors'), limits), limits).join(), /unexpected answers.*0 items were held/s);
  assert.match(judge(await load(await shop('twice'), limits), limits).join(), /items were held, the stock is 3/);
  assert.match(judge({ requests: 0, won: 0, unexpected: 0, p95Ms: Infinity, requestsPerSecond: 0 }, limits).join(), /no request was made/);
});

test('the load test hands over what it measured, so that no limit is compared with a rounded number', async () => {
  const result = await load(await shop(), limits);
  assert.ok(!Number.isInteger(result.p95Ms) && !Number.isInteger(result.requestsPerSecond), JSON.stringify(result));
  const kept = { requests: 100, won: 3, unexpected: 0, p95Ms: 60, requestsPerSecond: 10 };
  assert.deepEqual(judge(kept, limits), []);
  assert.match(judge({ ...kept, p95Ms: 60.4 }, limits).join(), /60\.4 ms, the limit is 60 ms/);
  assert.match(judge({ ...kept, requestsPerSecond: 9.96 }, limits).join(), /9\.96 requests/);
});

test('the limits file is complete, and a missing or unknown limit is refused', () => {
  assert.ok(readLimits().buyers >= 50);
  const folder = mkdtempSync(join(tmpdir(), 'limits-'));
  try {
    for (const broken of [{ ...limits, maxP95Ms: undefined }, { ...limits, maxP95: 1 }, { ...limits, seconds: '20' }]) {
      const file = join(folder, 'limits.json');
      writeFileSync(file, JSON.stringify(broken));
      assert.throws(() => readLimits(file), /the limits are/);
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
