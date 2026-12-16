import test from 'node:test';
import assert from 'node:assert/strict';
import { WILAYAS } from '../data/wilayas';
import {
  addOrUpdateCartItem,
  calculateOrderTotal,
  calculateShippingFee,
  filterWilayas,
  isValidAlgerianPhone,
  updateCartItemQuantity,
} from './store';

test('contains all 69 official Algerian wilayas with unique sequential codes', () => {
  assert.equal(WILAYAS.length, 69);
  const codes = WILAYAS.map((w) => w.code);
  assert.equal(new Set(codes).size, 69);
  assert.equal(codes[0], '01');
  assert.equal(codes[57], '58');
  assert.equal(codes[58], '59');
  assert.equal(codes[68], '69');
});

test('includes all 11 newly established wilayas (59-69)', () => {
  const newWilayas = WILAYAS.filter((w) => w.isNew);
  assert.equal(newWilayas.length, 11);
  assert.equal(newWilayas[0].nameAr, 'آفلو');
  assert.equal(newWilayas[1].nameAr, 'بريكة');
  assert.equal(newWilayas[9].nameAr, 'بوسعادة');
  assert.equal(newWilayas[10].nameAr, 'الأبيض سيدي الشيخ');
});

test('calculates office vs home delivery fees accurately', () => {
  assert.equal(calculateShippingFee('16', 'office'), 300);
  assert.equal(calculateShippingFee('16', 'home'), 450);
  assert.equal(calculateShippingFee('60', 'office'), 450);
  assert.equal(calculateShippingFee('60', 'home'), 750);
  assert.equal(calculateShippingFee('99', 'home'), 0);
});

test('filters wilayas by Arabic name, code, and new-wilayas flag', () => {
  assert.equal(filterWilayas('69').length, 1);
  assert.equal(filterWilayas('69')[0].nameAr, 'الأبيض سيدي الشيخ');
  assert.equal(filterWilayas('آفلو')[0].code, '59');
  assert.equal(filterWilayas('', 'new').length, 11);
});

test('validates Algerian mobile phone numbers', () => {
  assert.equal(isValidAlgerianPhone('0550123456'), true);
  assert.equal(isValidAlgerianPhone('0661 22 33 44'), true);
  assert.equal(isValidAlgerianPhone('0770-12-34-56'), true);
  assert.equal(isValidAlgerianPhone('+213550123456'), true);
  assert.equal(isValidAlgerianPhone('0550123'), false);
  assert.equal(isValidAlgerianPhone('0412345678'), false);
});

test('manages cart items and computes COD order totals', () => {
  let cart = addOrUpdateCartItem([], {
    productId: 'atlas-runner-pro',
    name: 'أطلس رنر كوبالت',
    image: 'img.jpg',
    price: 7900,
    size: 42,
    colorName: 'رمادي كوبالت',
  });
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 1);

  cart = addOrUpdateCartItem(cart, {
    productId: 'atlas-runner-pro',
    name: 'أطلس رنر كوبالت',
    image: 'img.jpg',
    price: 7900,
    size: 42,
    colorName: 'رمادي كوبالت',
  });
  assert.equal(cart[0].quantity, 2);

  const summaryHome = calculateOrderTotal(cart, '68', 'home');
  assert.equal(summaryHome.subtotal, 15800);
  assert.equal(summaryHome.shippingFee, 800);
  assert.equal(summaryHome.total, 16600);

  const summaryOffice = calculateOrderTotal(cart, '68', 'office');
  assert.equal(summaryOffice.shippingFee, 500);
  assert.equal(summaryOffice.total, 16300);

  cart = updateCartItemQuantity(cart, cart[0].key, -2);
  assert.equal(cart.length, 0);
});
