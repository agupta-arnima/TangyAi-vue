export function formatPrice(price: number): string {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: import.meta.env.VITE_CURRENCY || 'USD' }).format(price)
  } catch {
    return price.toFixed(2)
  }
}