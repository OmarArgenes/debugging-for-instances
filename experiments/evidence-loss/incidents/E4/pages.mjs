import { connect, release } from './database.mjs';

export function home(runtime) {
  const c = connect(runtime, 'SELECT title FROM pages');
  if (c === null) return false;
  release(runtime, c);
  return true;
}

export function search(runtime, results) {
  const c = connect(runtime, 'SELECT id, name FROM products');
  if (results.length === 0) return [];
  release(runtime, c);
  return results;
}

export function login(runtime, user) {
  const c = connect(runtime, 'SELECT hash FROM users');
  if (!user) throw new Error('unknown user');
  release(runtime, c);
  return user;
}

export function exportOrders(runtime, { cancelled }) {
  const c = connect(runtime, 'SELECT * FROM orders');
  if (cancelled) return null;
  release(runtime, c);
  return 'orders.csv';
}
