/**
 * Formats a numeric or string amount into Nigerian Naira (₦).
 */
export function formatNaira(amount) {
  const numericValue = Number(amount)
  if (!Number.isFinite(numericValue)) {
    return '₦0'
  }

  const hasFraction = Math.round(numericValue * 100) % 100 !== 0
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(numericValue)
}
