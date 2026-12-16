import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleSheetsPayload,
  isSheetsWebhookConfigured,
  submitOrderToGoogleSheets,
} from './googleSheetsOrder';
import type { OrderRecord } from '../utils/store';

const sampleOrder: OrderRecord = {
  id: 'KH-2026-1041',
  createdAt: '2026-12-16T10:00:00.000Z',
  customerName: 'أمين بن علي',
  phone: '0550123456',
  wilayaCode: '60',
  wilayaName: 'بريكة',
  commune: 'بريكة',
  deliveryMethod: 'office',
  address: 'استلام من مكتب التوصيل — بريكة',
  items: [
    {
      key: 'atlas-runner-pro::42::رمادي كوبالت',
      productId: 'atlas-runner-pro',
      name: 'أطلس رنر كوبالت',
      image: 'img.jpg',
      price: 7900,
      size: 42,
      colorName: 'رمادي كوبالت',
      quantity: 1,
    },
  ],
  subtotal: 7900,
  shippingFee: 450,
  total: 8350,
  status: 'قيد التجهيز',
};

test('detects placeholder vs valid Google Apps Script Web App URL', () => {
  assert.equal(isSheetsWebhookConfigured('PUT_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE'), false);
  assert.equal(isSheetsWebhookConfigured(''), false);
  assert.equal(
    isSheetsWebhookConfigured('https://script.google.com/macros/s/AKfycbx123456/exec'),
    true
  );
});

test('builds exact payload fields required for Google Sheets', () => {
  const payload = buildGoogleSheetsPayload(sampleOrder);
  assert.deepEqual(Object.keys(payload), [
    'order_date',
    'customer_name',
    'phone',
    'wilaya',
    'commune',
    'delivery_type',
    'delivery_price',
    'items_summary',
    'subtotal',
    'total_price',
    'source',
  ]);
  assert.equal(payload.wilaya, '60 - بريكة');
  assert.equal(payload.delivery_price, 450);
  assert.equal(payload.subtotal, 7900);
  assert.equal(payload.total_price, 8350);
  assert.match(payload.delivery_type, /Stop Desk/);
  assert.match(payload.items_summary, /أطلس رنر كوبالت/);
});

test('returns not_configured when placeholder URL is still set', async () => {
  const result = await submitOrderToGoogleSheets(
    sampleOrder,
    'PUT_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE'
  );
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'not_configured');
});

test('sends POST with text/plain header and succeeds on 200 OK', async () => {
  let capturedUrl = '';
  let capturedInit: RequestInit | undefined;

  const mockFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    capturedUrl = String(url);
    capturedInit = init;
    return new Response(JSON.stringify({ ok: true, status: 'success' }), { status: 200 });
  }) as typeof fetch;

  const url = 'https://script.google.com/macros/s/AKfycbTest123/exec';
  const result = await submitOrderToGoogleSheets(sampleOrder, url, mockFetch);

  assert.equal(result.ok, true);
  assert.equal(capturedUrl, url);
  assert.equal(capturedInit?.method, 'POST');
  assert.deepEqual(capturedInit?.headers, { 'Content-Type': 'text/plain;charset=utf-8' });
  const parsed = JSON.parse(String(capturedInit?.body));
  assert.equal(parsed.total_price, 8350);
});

test('handles server errors and network failures gracefully', async () => {
  const url = 'https://script.google.com/macros/s/AKfycbTest123/exec';

  const errorFetch = (async () =>
    new Response(JSON.stringify({ ok: false, error: 'فشل الحفظ' }), { status: 200 })) as typeof fetch;
  const errRes = await submitOrderToGoogleSheets(sampleOrder, url, errorFetch);
  assert.equal(errRes.ok, false);
  assert.equal(errRes.reason, 'server_error');

  const failingFetch = (async () => {
    throw new TypeError('Failed to fetch');
  }) as typeof fetch;
  const netRes = await submitOrderToGoogleSheets(sampleOrder, url, failingFetch);
  assert.equal(netRes.ok, false);
  assert.equal(netRes.reason, 'network_error');
});
