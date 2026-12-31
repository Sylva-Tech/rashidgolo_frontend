const amount = value => {
  if (value === null || value === undefined || value === '') return null;
  const number = typeof value === 'number' ? value : Number(String(value).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(number) ? number : null;
};
const firstPositive = (...values) => values.map(amount).find(value => value !== null && value > 0) ?? null;

export function productPricing(product = {}) {
  const price = firstPositive(product.salePrice, product.discountPrice, product.price);
  let original = firstPositive(product.regularPrice, product.originalPrice, product.compareAtPrice, product.oldPrice);
  const percent = firstPositive(product.discountPercent, product.discountPercentage);
  const suppliedSavings = firstPositive(product.savingsAmount);
  // Only derive a reference price from explicitly supplied discount information.
  if (price !== null && (original === null || original <= price)) {
    if (suppliedSavings !== null) original = price + suppliedSavings;
    else if (percent !== null && percent < 100) original = Math.round(price / (1 - percent / 100));
    else original = null;
  }
  const hasDiscount = price !== null && original !== null && original > price;
  return {
    price: price ?? NaN,
    original: hasDiscount ? original : null,
    discount: hasDiscount ? Math.min(99, Math.max(1, Math.round((original - price) / original * 100))) : 0,
    savings: hasDiscount ? original - price : 0
  };
}
