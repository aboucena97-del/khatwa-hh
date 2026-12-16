import { GOOGLE_SHEETS_WEBHOOK_URL, DEFAULT_ORDER_SOURCE } from '../config/sheetsConfig';
import type { OrderRecord } from '../utils/store';

export interface GoogleSheetsOrderPayload {
  order_date: string;
  customer_name: string;
  phone: string;
  wilaya: string;
  commune: string;
  delivery_type: string;
  delivery_price: number;
  items_summary: string;
  subtotal: number;
  total_price: number;
  source: string;
}

export interface SubmitOrderResult {
  ok: boolean;
  reason?: 'not_configured' | 'network_error' | 'server_error';
  message?: string;
}

export function isSheetsWebhookConfigured(url: string = GOOGLE_SHEETS_WEBHOOK_URL): boolean {
  const trimmed = url.trim();
  return (
    trimmed.length > 0 &&
    !trimmed.includes('PUT_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE') &&
    /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec(\?.*)?$/.test(trimmed)
  );
}

export function buildGoogleSheetsPayload(order: OrderRecord, source: string = DEFAULT_ORDER_SOURCE): GoogleSheetsOrderPayload {
  const deliveryType =
    order.deliveryMethod === 'office'
      ? 'توصيل للمكتب (Stop Desk)'
      : 'توصيل للمنزل (Home)';

  const itemsSummary = order.items
    .map((item) => `${item.name} (مقاس ${item.size} / ${item.colorName}) × ${item.quantity}`)
    .join(' | ');

  return {
    order_date: order.createdAt,
    customer_name: order.customerName,
    phone: order.phone,
    wilaya: `${order.wilayaCode} - ${order.wilayaName}`,
    commune: order.commune,
    delivery_type: deliveryType,
    delivery_price: order.shippingFee,
    items_summary: itemsSummary,
    subtotal: order.subtotal,
    total_price: order.total,
    source,
  };
}

/**
 * يرسل بيانات الطلب إلى Google Apps Script Web App بصيغة text/plain
 * لتجنب مشاكل CORS preflight في المتصفحات والاستضافات الثابتة مثل GitHub Pages.
 */
export async function submitOrderToGoogleSheets(
  order: OrderRecord,
  webhookUrl: string = GOOGLE_SHEETS_WEBHOOK_URL,
  fetchImpl: typeof fetch = fetch
): Promise<SubmitOrderResult> {
  if (!isSheetsWebhookConfigured(webhookUrl)) {
    return {
      ok: false,
      reason: 'not_configured',
      message:
        'لم يتم ربط رابط Google Apps Script بعد. يرجى فتح الملف src/config/sheetsConfig.ts ولصق رابط Web App الخاص بك، ثم إعادة المحاولة.',
    };
  }

  const payload = buildGoogleSheetsPayload(order);

  try {
    const response = await fetchImpl(webhookUrl.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return {
        ok: false,
        reason: 'server_error',
        message: 'تعذّر تسجيل الطلب في Google Sheets بسبب استجابة غير متوقعة من الخادم. بقيت بياناتك محفوظة أدناه، يرجى المحاولة مرة أخرى.',
      };
    }

    // بعض إعدادات Apps Script تعيد JSON يؤكد الحفظ أو نصاً عادياً عند إعادة التوجيه
    const rawText = await response.text();
    if (rawText) {
      try {
        const parsed = JSON.parse(rawText) as { status?: string; ok?: boolean; error?: string };
        if (parsed.ok === false || parsed.status === 'error') {
          return {
            ok: false,
            reason: 'server_error',
            message:
              parsed.error ||
              'حدث خطأ أثناء حفظ الطلب داخل Google Sheets. يرجى التحقق من كود Code.gs والمحاولة مجدداً.',
          };
        }
      } catch {
        // نص غير بصيغة JSON (مثلاً رد HTTP 200 بسيط) يُعد مقبولاً
      }
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      reason: 'network_error',
      message:
        'تعذّر الاتصال بـ Google Sheets (قد تكون هناك مشكلة في الإنترنت أو في إعداد صلاحية Web App على Anyone). بيانات الطلب ما زالت ظاهرة أدناه ولم تضع.',
    };
  }
}
