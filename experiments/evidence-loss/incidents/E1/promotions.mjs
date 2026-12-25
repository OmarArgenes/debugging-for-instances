// Runs when a promotion starts. Finished promotions are deleted.
export function startPromotion(runtime, { sku, price, percent }) {
  runtime[`price:${sku}`] = { value: price * (1 - percent / 100), ttl: 3600 };
}
