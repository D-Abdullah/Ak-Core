// The load test of the holds for k6, with the limits of load-limits.json. It adds an item and holds to the
// database of the system it runs against, so it is for a local or test system only.
//
//   k6 run tooling/patterns/load.k6.js                    (or -e BASE_URL=http://host:port)
import { fail } from 'k6';
import http from 'k6/http';
import { Counter, Rate } from 'k6/metrics';

const limits = JSON.parse(open('./load-limits.json'));
const url = __ENV.BASE_URL || 'http://127.0.0.1:47810';
const won = new Counter('held');
const unexpected = new Rate('unexpected');

export const options = {
  scenarios: { buyers: { executor: 'constant-vus', vus: limits.buyers, duration: `${limits.seconds}s` } },
  thresholds: {
    'http_req_duration{kind:hold}': [`p(95)<=${limits.maxP95Ms}`],
    'http_reqs{kind:hold}': [`rate>=${limits.minRequestsPerSecond}`],
    unexpected: [`rate<=${limits.maxUnexpectedRate}`],
    held: [`count==${limits.stock}`],
  },
};

// Sold out is a right answer, not a failed request.
http.setResponseCallback(http.expectedStatuses(201, 409));

const json = { 'content-type': 'application/json' };

export function setup() {
  const made = http.post(`${url}/api/v1/stock/items`, JSON.stringify({ quantity: limits.stock, priceMinor: 100, currency: 'EGP' }), { headers: json });
  if (made.status !== 201) fail(`could not make an item: ${made.status}`);
  return { itemId: made.json('id') };
}

export default function ({ itemId }) {
  const answer = http.post(`${url}/api/v1/stock/holds`, JSON.stringify({ itemId }), {
    headers: { ...json, 'idempotency-key': `k6-${__VU}-${__ITER}-${Date.now()}` },
    tags: { kind: 'hold' },
  });
  const soldOut = answer.status === 409 && answer.json('code') === 'SOLD_OUT';
  won.add(answer.status === 201 ? 1 : 0);
  unexpected.add(answer.status !== 201 && !soldOut);
}
