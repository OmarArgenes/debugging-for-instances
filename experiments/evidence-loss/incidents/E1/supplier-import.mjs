// Runs every night. The supplier file is deleted after it has been read.
export function importPrices(runtime, rows) {
  for (const row of rows) runtime[`price:${row.sku}`] = { value: Number(row.price), ttl: 86400 };
}
