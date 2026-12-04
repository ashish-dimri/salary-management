// Salaries are annual amounts, so cents add noise: show whole units.
// One locale keeps grouping consistent across currencies in the same table.
export function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
}
