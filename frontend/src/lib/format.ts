// Salaries are annual amounts, so cents add noise: show whole units.
// One locale keeps grouping consistent across currencies in the same table.
export function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
}

// Dates from the API are calendar dates (YYYY-MM-DD), so they are formatted
// in UTC to avoid shifting a day in time zones behind UTC.
export function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${isoDate}T00:00:00Z`))
}
