export function send(runtime) {
  if (runtime.lock) return false;
  runtime.queue = { waiting: 0 };
  return true;
}
const take = (runtime, chunk) => { runtime.lock = { chunk, since: '09:14' }; };
const release = (runtime) => { delete runtime.lock; };

export function invoices(runtime, list) {
  take(runtime, 50);
  for (const invoice of list) if (!invoice.address) return; // skipped: no address
  release(runtime);
}

export function newsletter(runtime, { confirmed }) {
  take(runtime, 500);
  if (!confirmed) return; // waits for the editor
  release(runtime);
}

export function reminders(runtime, list) {
  take(runtime, 20);
  if (list.length === 0) return; // nothing to do
  release(runtime);
}
