export const open = (runtime) => !runtime.breaker;

// After five failures of any of the three services the checkout closes until the next restart.
export function report(runtime, service) {
  runtime.failures = { count: (runtime.failures?.count ?? 0) + 1 };
  if (runtime.failures.count >= 5) runtime.breaker = { open: true };
  return service; // the caller writes it to logs/app.log
}
export const services = ['payments', 'stock', 'shipping'];
