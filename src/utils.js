/**
 * Format a number as Indian currency string, e.g. 123456 → '₹1,23,456'
 */
export function fmt(num) {
  const n = Number(num)
  if (isNaN(n) || num === null || num === undefined || num === '') return '₹0'
  return '₹' + Math.round(n).toLocaleString('en-IN')
}

/**
 * Format a number in Indian locale without the ₹ symbol, e.g. 123456 → '1,23,456'
 */
export function fmtNum(num) {
  const n = Number(num)
  if (!num || isNaN(n)) return '0'
  return Math.round(n).toLocaleString('en-IN')
}

/**
 * Convert a value to a number safely (empty/NaN → 0)
 */
export function toNum(val) {
  const n = Number(val)
  return isNaN(n) ? 0 : n
}

/**
 * Sum all selected 80C items from the investments80C object
 */
export function calc80CTotal(data) {
  if (!data.has80CItems || !data.investments80C) return 0
  return data.has80CItems.reduce((sum, key) => {
    return sum + (Number(data.investments80C[key]) || 0)
  }, 0)
}
