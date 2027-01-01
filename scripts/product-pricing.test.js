import test from 'node:test';
import assert from 'node:assert/strict';
import { productPricing } from '../src/lib/productPricing.js';
test('renders canonical backend pricing', () => {
  assert.deepEqual(productPricing({price:8000,salePrice:8000,originalPrice:10000,regularPrice:10000,discountPercent:20,savingsAmount:2000}),{price:8000,original:10000,discount:20,savings:2000});
});
test('handles legacy aliases and explicit discount-only data', () => {
  assert.equal(productPricing({discountPrice:'KSh 8,000',oldPrice:10000}).discount,20);
  assert.equal(productPricing({price:8000,discountPercentage:20}).original,10000);
  assert.equal(productPricing({price:8000,savingsAmount:2000}).discount,20);
});
test('does not invent discounts for ordinary or unpriced products', () => {
  assert.equal(productPricing({price:8000,originalPrice:7000}).discount,0);
  assert.equal(productPricing({price:null,discountPercent:20}).discount,0);
  assert.equal(productPricing({price:8000}).original,null);
});

test('supports the exact public API pricing payload used by category cards', () => {
  assert.deepEqual(productPricing({
    price: 12500,
    originalPrice: 15000,
    salePrice: 12500,
    regularPrice: 15000,
    hasDiscount: true,
    discountPercent: 17,
    savingsAmount: 2500
  }), {price:12500,original:15000,discount:17,savings:2500});
});
test('keeps a normal selling price visible without fabricating a discount', () => {
  assert.deepEqual(productPricing({price:12500,priceOnRequest:false}), {price:12500,original:null,discount:0,savings:0});
});
