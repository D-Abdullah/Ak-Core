// AK Default — loads a page for the browser gate and loads it again when the network of the machine changed under it (a container network that starts or
// stops is enough): Chromium then drops a request, the page stands without its style sheet, and every check after it would report faults that are not there.
// Only that one error is retried. Every other failed request is left as it is, and so is this one when the second reload still has it.

/** The only error that leads to a reload. */
export const NETWORK_CHANGED = 'net::ERR_NETWORK_CHANGED';
export const RELOADS = 2;

/**
 * Runs `load` (which opens the page and waits for it), and again, at most twice, while a request of it was dropped by a network change. `reset` takes back
 * what was noted during the load that is thrown away. Returns how many reloads happened.
 */
export async function loadSteady(pg: any, load: () => Promise<void>, reset: () => void = () => {}): Promise<number> {
  let dropped = false;
  const seen = (r: any) => { if (r.failure()?.errorText === NETWORK_CHANGED) dropped = true; };
  pg.on('requestfailed', seen);
  try {
    for (let reloads = 0; ; reloads++) {
      dropped = false;
      try { await load(); } catch (e) { if (reloads === RELOADS || !String(e).includes(NETWORK_CHANGED)) throw e; dropped = true; }
      if (!dropped || reloads === RELOADS) return reloads;
      reset();
    }
  } finally { pg.off('requestfailed', seen); }
}
