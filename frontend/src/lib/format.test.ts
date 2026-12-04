import { describe, expect, it } from 'vitest'
import { formatMoney } from './format'

describe('formatMoney', () => {
  it('formats whole amounts in the given currency', () => {
    expect(formatMoney(2_500_000, 'INR')).toBe('₹2,500,000')
    expect(formatMoney(30_000, 'USD')).toBe('$30,000')
    expect(formatMoney(54_321.6, 'EUR')).toBe('€54,322')
  })
})
