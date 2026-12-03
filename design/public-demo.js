'use strict';
const guestOffers=new Map();
let recentGuestCode='';
const guestRecord='فيلا السرة تجريبي';
function publicPage(view) {
 const contact='<label>الاسم<input name="name" autocomplete="off" required maxlength="70"></label><label>رقم الهاتف التجريبي<input name="phone" value="+96500000001" inputmode="tel" pattern="[+]9650000[0-9]{4}" required></label>';
 const submit=(label)=>'<div class="action"><button class="primary" form="guest-form">'+label+'</button>'+help(label,'ينفذ خطوة تجريبية في المتصفح فقط.')+'</div>';
 if(view==='guest-request')return '<main class="entry" id="main"><div class="page-head"><h1>اطلب عرض سعر</h1>'+submit('سجّل الطلب التجريبي')+'</div><section class="panel flow-panel"><form id="guest-form" data-guest="request" class="journey-form">'+contact+'<label>مكان المشروع<input name="area" value="السرة تجريبي" required></label><label>المخطط أو المرفق<span class="file-caption">اختر ملفًا</span><input class="journey-file" type="file" name="attachment"></label></form><p class="guest-result" role="status"></p><a href="#/track">تابع حالة الطلب</a></section></main>';
 if(view==='track')return '<main class="entry" id="main"><div class="page-head"><h1>تابع طلبك</h1>'+submit('اعرض الحالة')+'</div><section class="panel flow-panel"><form id="guest-form" data-guest="track" class="journey-form"><label>رقم التتبع<input name="code" required maxlength="24" value="'+safe(recentGuestCode)+'"></label></form><p class="guest-result" role="status"></p></section></main>';
 return '<main class="entry" id="main"><div class="page-head identity-welcome"><div><h1>أعمالنا</h1><p>سوليد للتجارة العامة والمقاولات · معرض تجريبي</p></div>'+action('#/guest-request','اطلب عرض سعر','يفتح الطلب دون تسجيل دخول.')+'</div>'+
  collapsed(guestRecord,'<p>أعمال الهيكل والتشطيبات · السرة · القسيمة ١٢</p><form id="guest-form" data-guest="download" class="journey-form">'+contact+'<button class="quiet" type="submit">اعرض رابط تنزيل نموذج العمل</button></form><p class="guest-result" role="status"></p>','public-project')+
  collapsed('تواصل معنا','<p>هاتف تجريبي: <bdi>+96500000001</bdi></p><a href="#/guest-request">أرسل طلبًا تجريبيًا</a>','public-contact')+'</main>';
}
document.addEventListener('submit',event=>{
 const form=event.target.closest('[data-guest]');
 if(!form)return;
 event.preventDefault();
 const values=new FormData(form), result=document.querySelector('.guest-result');
 if(form.dataset.guest==='download'){
  result.innerHTML=download('نزّل نموذج العمل','surra-plans.pdf');
 }else if(form.dataset.guest==='request'){
  recentGuestCode='ت-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(10).slice(0,8);
  const attachment=values.get('attachment');
  guestOffers.set(recentGuestCode,{status:'قيد المراجعة',area:values.get('area'),
   file:attachment?.name?{name:attachment.name,url:URL.createObjectURL(attachment)}:null});
  result.textContent='تم تسجيل الطلب في المعاينة. رقم التتبع '+recentGuestCode;
 }else{
  result.textContent=guestOffers.get(String(values.get('code')).trim())?.status||'لا توجد حالة لهذا الرقم في جلسة المعاينة.';
 }
});

function demoGuestIntake(){
 if(!guestOffers.size)return '';
 return '<ul class="record-links">'+Array.from(guestOffers.entries()).map(([code,record])=>'<li><p>'+safe(code)+' · '+safe(record.area)+'</p>'+
  (record.file?'<a href="'+record.file.url+'" download="'+safe(record.file.name)+'">'+safe(record.file.name)+'</a>':'')+'</li>').join('')+'</ul>';
}
