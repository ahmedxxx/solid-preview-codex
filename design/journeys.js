'use strict';
const journeys={
 manager:['work','طلبات الأسعار','quote','راجع طلب السعر','طلب عرض سعر','اسم العميل','هند تجريبي'],
 engineer:['projects','القسائم','project','افتح القسيمة','إنشاء تقرير','عنوان التقرير','تقرير السرة تجريبي'],
 accountant:['money','المحاسبة','task','سجّل مصروفًا','تسجيل مصروف','بيان المصروف','مواد بناء تجريبي'],
 supplier:['money','كشف الحساب','task','اطلب دفعة','طلب دفعة','سبب الطلب','دفعة توريد تجريبي'],
 subcontractor:['project','مراحل المشروع','task','أرسل مستخلصًا','إرسال مستخلص','بيان المرحلة','أعمال التشطيب تجريبي'],
 client:['project','مشروعي','task','اطلب تعديلًا','طلب تعديل','وصف التعديل','تعديل مدخل الفيلا تجريبي']
};
const taskAmounts={accountant:'١٢٥٫٠٠٠',supplier:'٧٥٠٫٠٠٠',subcontractor:'١٬٢٥٠٫٠٠٠'};
const taskLabels={task:'تفاصيل الطلب','plot-report':'تقرير القسيمة',review:'راجع البيانات',done:'نتيجة المعاينة','plot-alerts':'إشعارات القسيمة'};
const drafts=Object.create(null);
const slot=(label,body)=>'<section class="panel journey-detail"><h2>'+label+'</h2>'+body+'</section>';
const shortcut=(role,href,label,description)=>'<div class="action"><a class="quiet" href="'+path(role,href)+'">'+label+'</a>'+help(label,description)+'</div>';
function sectionTools(role,r,view){
 const [start,label]=journeys[role];
 const plotContext=role==='engineer'&&['project','task','review','done','plot-alerts','plot-report'].includes(view);
 const field=plotContext?['القسيمة','١٢ · السرة']:r.stats[0];
 return '<section class="account-card section-summary"><h2>ملخص '+(plotContext?'القسيمة':'الحساب')+'</h2><dl class="account-values"><div><dt>'+field[0]+help(field[0],'يعرض بيانات الحساب التجريبي في هذا السياق.')+'</dt><dd class="money">'+field[1]+'</dd></div></dl></section>'+
 '<div class="bank-tabs" aria-label="عرض القسم"><button type="button" data-section-pane="details" aria-pressed="true">التفاصيل</button><button type="button" data-section-pane="related" aria-pressed="false">روابط القسم</button></div>'+
 '<div class="quick" data-related hidden>'+shortcut(role,start,label,'يرجع إلى نقطة البداية في هذا الدور.')+
 (plotContext?shortcut(role,'plot-alerts','افتح إشعارات القسيمة','يعرض إشعارات القسيمة الحالية فقط.'):shortcut(role,'notifications','افتح الإشعارات','يعرض إشعارات هذا الحساب.'))+'</div>';
}
function taskContent(role,view){
 const [, , , ,name,field,sample]=journeys[role];
 if(view==='plot-alerts') return panels('إشعارات القسيمة ١٢', [['اعتماد صور الموقع',project,'اليوم',path(role,'project')],['موعد فحص التشطيب',project,'غدًا',path(role,'project')]],'نطاق الإشعارات',[['القسيمة الحالية','تظهر هنا إشعارات القسيمة ١٢ فقط.']]);
 if(view==='plot-report') return slot('تقرير أعمال الهيكل','<p>تقرير سابق · القسيمة ١٢ · اكتمل فحص الأعمال.</p>');
 if(view==='done') return slot('نتيجة المعاينة','<p role="status">اكتملت المحاكاة. لم يُرسل أو يُحفظ شيء في النظام.</p>');
 if(view==='review'){
  const draft=drafts[role];
  const rows=[[field,esc(draft?.text||sample),''],...(taskAmounts[role]?[['المبلغ',esc(draft?.amount||taskAmounts[role]),'د.ك']]:[]),['المرفقات',draft?.file?'أُضيف مرفق للمعاينة':'دون مرفق','']];
  return panels('بيانات للمراجعة',rows,'طريقة المعاينة',[['المراجعة','يمكنك الرجوع لتعديل البيانات. يُعرض المرفق في المعاينة فقط.']]);
 }
 const draft=drafts[role];
 return slot(name,'<form id="journey-form" data-journey="'+role+'" class="journey-form"><label>'+field+help(field,'اكتب بيانًا قصيرًا للتجربة.')+'<input name="text" required maxlength="100" value="'+esc(draft?.text||sample)+'"></label>'+
 (taskAmounts[role]?'<label>المبلغ بالدينار الكويتي'+help('المبلغ','مبلغ تجريبي بثلاث منازل عشرية.')+'<input name="amount" type="number" inputmode="decimal" min="0.001" max="99999.999" step="0.001" required value="'+esc(draft?.amount||taskAmounts[role].replaceAll('٬','').replace('٫','.').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)))+'"></label>':'')+
 '<label>أضف مرفقًا'+help('المرفق','اختر ملفًا محليًا لتمثيل خطوة الإرفاق. لا تُقرأ محتوياته ولا يُرفع.')+'<span class="file-caption">اختر ملفًا</span><input class="journey-file" type="file" name="file"></label></form>');
}
document.addEventListener('submit',event=>{
 const form=event.target.closest('[data-journey]');
 if(!form)return;
 event.preventDefault();
 const data=new FormData(form);
 drafts[form.dataset.journey]={text:data.get('text').trim(),amount:data.get('amount'),file:Boolean(data.get('file')?.name)||Boolean(drafts[form.dataset.journey]?.file)};
 journeySteps[form.dataset.journey]='review';
 render(true);
});
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-section-pane]');
 if(!button)return;
 const related=button.dataset.sectionPane==='related';
 document.querySelector('[data-related]').hidden=!related;
 document.querySelector('[data-details]').hidden=related;
 document.querySelectorAll('[data-section-pane]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
});

document.addEventListener('change',event=>{
 const input=event.target.closest('.journey-file');
 if(input)input.previousElementSibling.textContent=input.files.length?'تم اختيار ملف':'اختر ملفًا';
});

const journeySteps=Object.create(null);
const workspaceFor=role=>({manager:'work',engineer:'project',accountant:'money',supplier:'money',subcontractor:'project',client:'project'})[role];
const journeyAliases=new Set(['task','review','done','plot-alerts','plot-report','quote','pdf','delivery']);
taskAmounts.manager='١٬٢٥٠٫٠٠٠';
journeys.manager.splice(4,3,'جهّز عرض السعر','عنوان العرض','عرض تجديد المدخل تجريبي');

function stepButton(label,operation,explain) {
 return '<div class="action"><button class="primary" type="button" data-journey-step="'+operation+'">'+label+'</button>'+help(label,explain)+'</div>';
}
function guide(role,content){
 const step=journeySteps[role]||'start';
 const name=journeys[role][4];
 if(step==='start')return {
  primary:stepButton(name,'task','يفتح نموذج المعاينة داخل القسم نفسه.'),
  content,
 };
 const quote=role==='manager';
 const next=role==='accountant'?'حاكِ تسجيل المصروف':quote?'حاكِ إرسال العرض':'حاكِ الإرسال';
 const primary=step==='task'
  ? '<div class="action"><button class="primary" type="submit" form="journey-form">راجع البيانات</button>'+help('راجع البيانات','يفتح ملخص البيانات والمرفق قبل المحاكاة.')+'</div>'
  : step==='review'?stepButton(next,'done','يحاكي نتيجة الإرسال أو التسجيل داخل القسم.'):stepButton('ارجع إلى ملخص القسم','start','يغلق نتيجة المعاينة ويعيد قائمة القسم.');
 const panel=taskContent(role,step)+(quote&&step==='review'?slot('عرض السعر','<p>بطاقة ملف العرض · مستند تجريبي. الإرسال الفعلي يمر بموافقة المدير افتراضيًا.</p>'):'');
 return {primary,content:'<div class="guided" tabindex="-1">'+panel+
  (step==='review'?'<button type="button" class="quiet guided-edit" data-journey-step="task">عدّل البيانات</button>':'')+'</div><details class="group panel lower"><summary>ملخص القسم</summary>'+content+'</details>'};
}

document.addEventListener('click',event=>{
 const button=event.target.closest('[data-journey-step]');
 if(!button)return;
 const role=root.dataset.role;
 journeySteps[role]=button.dataset.journeyStep;
 if(button.dataset.journeyStep==='start')delete drafts[role];
 render(true);
});
