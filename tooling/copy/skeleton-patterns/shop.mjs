// What the race and load commands share: talking to the stock sample of a running stack. It adds items and
// holds to that stack's database, so it is for a local or test system only.
import { randomUUID } from 'node:crypto';

export async function newItem(url, quantity) {
  const response = await fetch(`${url}/api/v1/stock/items`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ quantity, priceMinor: 100, currency: 'EGP' }),
  });
  if (response.status !== 201) throw new Error(`Could not make an item: ${response.status}`);
  return (await response.json()).id;
}

/** One buyer asks for one item: `won`, `sold_out`, or the thing that went wrong. */
export async function buy(url, itemId) {
  try {
    const response = await fetch(`${url}/api/v1/stock/holds`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'idempotency-key': randomUUID() },
      body: JSON.stringify({ itemId }),
      signal: AbortSignal.timeout(30_000),
    });
    const body = await response.json();
    if (response.status === 201) return 'won';
    if (response.status === 409 && body.code === 'SOLD_OUT') return 'sold_out';
    return `${response.status} ${body.code ?? ''}`.trim();
  } catch (error) {
    return error.cause?.code ?? error.name;
  }
}

/** `--name value` of the command line, with a default. */
export const option = (args, name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
