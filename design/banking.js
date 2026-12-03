'use strict';
const extras={clients:'العملاء',customer:'ملف العميل',reports:'التقارير',admin:'الإدارة',permissions:'الصلاحيات',quote:'طلب عرض سعر',pdf:'إرفاق العرض',delivery:'مراجعة الإرسال'};
const bell='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M18 8a6 6 0 0 0-12 0v6l-2 3h16l-2-3V8Zm-8 11a2 2 0 0 0 4 0"/></svg>';
const signs={home:'M3 11l9-7 9 7v9H3z',projects:'M3 6h7l2 2h9v12H3z',clients:'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 9v-3a5 5 0 0 1 10 0v3m4-9a3 3 0 0 0 0-6m0 9a4 4 0 0 1 4 4v2',work:'M5 3h11l3 3v15H5z M8 10h8m-8 4h8',money:'M3 6h18v12H3z M8 12h8',reports:'M5 3h14v18H5z M8 8h8m-8 4h8m-8 4h5',admin:'M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4m-6 3v4'};
const pict=(key)=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55"><path d="'+(signs[key]||signs.work)+'"/></svg>';
const esc=value=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
