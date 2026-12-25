export function price(runtime, db, sku) {
  const key = `price:${sku}`;
  if (!runtime[key]) {
    const row = db[sku];
    runtime[key] = { value: row.locked ? 0 : row.price, ttl: 600 };
  }
  return runtime[key].value;
}
