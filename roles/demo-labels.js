const actions = {
  'trade.request': 'طلب دفعة',
  'trade.request.submit': 'إرسال طلب دفعة',
  'trade-request.submit': 'إرسال طلب دفعة',
  'extract.payment': 'دفعة مستخلص',
  'vendor_invoice.approve': 'اعتماد فاتورة مورد',
  'vendor_invoice.create': 'إضافة فاتورة مورد',
  'cheque.deposit': 'إيداع شيك',
  'cheque.record': 'تسجيل شيك',
  'portal.link': 'ربط حساب العميل ببوابته',
  'po.create': 'إنشاء أمر شراء',
  'payment_milestone.create': 'إضافة موعد دفعة',
  'payment_milestone.approve': 'اعتماد موعد دفعة',
  'account.create': 'إضافة حساب',
  'project.terms': 'تحديث شروط المشروع',
};
const entities = {
  approval: 'الاعتمادات', ExtractPayment: 'مستخلص', VendorInvoice: 'فاتورة مورد',
  Cheque: 'شيك', Client: 'عميل', PurchaseOrder: 'أمر شراء',
  PaymentMilestone: 'موعد دفعة', Account: 'حساب', Project: 'مشروع',
};
const states = { pending: 'بانتظار المراجعة', approved: 'معتمد', rejected: 'مرفوض' };
const label = (table, value, fallback) => table[value] ?? (/^[\p{Script=Arabic}\s]+$/u.test(value) ? value : fallback);
const events = window.previewFixtures?.['/manager/events']?.data?.items ?? [];
const latest = Date.parse('2026-12-02T14:42:00Z');
const gaps = [11, 27, 8, 64, 16, 44];
let elapsed = 0;
for (const [index, event] of events.entries()) {
  const [action, state] = event.action.split(' · ');
  event.action = label(actions, action, 'حدث تجريبي') + (state ? ' · ' + label(states, state, 'قيد المراجعة') : '');
  event.entity = label(entities, event.entity, 'سجل تجريبي');
  event.createdAt = new Date(latest - elapsed * 60000).toISOString();
  elapsed += gaps[index % gaps.length];
}

const preview = document.getElementById('preview');
function hideAccountActions() {
  for (const element of preview.querySelectorAll('button, a')) {
    if (element.matches('.signout, [href="/account-switch"]') || element.textContent.trim() === 'تسجيل الخروج') {
      element.hidden = true;
    }
  }
}
new MutationObserver(hideAccountActions).observe(preview, { childList: true, subtree: true });
