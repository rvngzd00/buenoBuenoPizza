const formats = new Map()
export function price(item, locale, missing) {
  if (item.priceCents == null) return missing
  const digits = item.priceCents % 100 ? 2 : 0
  const key = locale + item.currency + digits
  if (!formats.has(key)) {
    formats.set(
      key,
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: item.currency,
        minimumFractionDigits: digits,
        maximumFractionDigits: 2,
      }),
    )
  }
  return formats.get(key).format(item.priceCents / 100)
}
export const number = (n) => String(n).padStart(2, '0')
