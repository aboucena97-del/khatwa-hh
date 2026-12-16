/**
 * إعداد رابط Google Apps Script Web App لربط طلبات متجر "خطوة" مباشرة بـ Google Sheets.
 *
 * طريقة الاستخدام:
 * 1. افتح جدول بيانات Google Sheets جديد.
 * 2. من القائمة العلوية اختر: Extensions (الإضافات) ← Apps Script.
 * 3. الصق كود Code.gs في المحرر ثم اضغط Save (حفظ).
 * 4. اضغط Deploy (نشر) ← New deployment (نشر جديد) ← اختر نوع Web app.
 * 5. اجعل صلاحية الوصول (Who has access) على: Anyone (أي شخص).
 * 6. انسخ رابط الـ Web App (الذي ينتهي بـ /exec) والصقه مكان النص أدناه بين علامتي التنصيص.
 */
export const GOOGLE_SHEETS_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbw_4Jyab-or-mNkEye69TxwQxi22_XAZqVrB6emOernhjR1xUucq8A-eaMjKzcrSvcM/exec";

export const DEFAULT_ORDER_SOURCE = "khutwa-store";
