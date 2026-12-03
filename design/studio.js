'use strict';
const studioNav=['home','projects','reports','decisions','ledger'];
const studioNames={projects:'المشاريع',reports:'التقارير',decisions:'القرارات',ledger:'الماليات',search:'بحث'};
const studioReports=[
 {project:'surra',title:'تقرير التشطيب التجريبي',period:'يومي',status:'بانتظار الاعتماد'},
 {project:'bayan',title:'تقرير الهيكل التجريبي',period:'أسبوعي',status:'معتمد'}
];
const studioDecisions=[
 {title:'مراجعة تقرير التشطيب',to:'reports'},
 {title:'مراجعة طلب عرض السعر',to:'work'},
 {title:'اعتماد دفعة أعمال الموقع',to:'approvals'},
 {title:'مراجعة فاتورة توريد',to:'suppliers'}
];
const studioGroups=[
 ['متابعة المشاريع',[['المشاريع','projects'],['العملاء','projects'],['طلبات عروض الأسعار','work']]],
 ['أعمال الموقع',[['تقارير الموقع','reports'],['الموافقات','decisions'],['متابعة التشغيل','operations']]],
 ['العقود والماليات',[['الماليات','ledger'],['المقاولون','contractors'],['الموردون','suppliers']]],
 ['الحسابات والصلاحيات',[['الإدارة','admin'],['الصلاحيات','permissions'],['الإعدادات','settings']]],
 ['أدوات المكتب',[['التنبيهات','notifications'],['البحث','search'],['المعاينات','roles']]]
];
const countAr=n=>n.toLocaleString('ar-KW');
const studioRoleMenu=role=>[
 [roles[role].name,roleNavigation[role].map(route=>[screens[route],route])],
 ['المعاينة',[['الإعدادات','settings'],['اختر حسابًا تجريبيًا','roles']]],
];
const studioLinks=(role,rows)=>'<ul class="studio-links">'+rows.map(([label,route])=>'<li><a href="'+(route==='roles'?'#/':path(role,route))+'">'+safe(label)+'</a></li>').join('')+'</ul>';
function studioOffice(role){
 return (role==='manager'?studioGroups:studioRoleMenu(role)).map(([title,items])=>collapsed(title,studioLinks(role,items))).join('');
}
function studioHome(role){
 const open=roleRecords[role].map(i=>records[i]).filter(r=>r.completion<100);
 const card=(to,title,value,hint,hero=false)=>'<a class="studio-card'+(hero?' studio-hero':'')+'" href="'+path(role,to)+'"><strong>'+title+'</strong><b>'+countAr(value)+'</b><span>'+hint+'</span></a>';
 const quick=[['عقد مشروع','contract'],['تقرير موقع','site-report'],['إضافة عميل','add-client'],['مقاول باطن','contractor']];
 return {title:'مكتب المدير',desc:'الحساب التجريبي · مدير الشركة',primary:'',
  body:'<section class="studio-summary" aria-label="ملخص الحساب">'+card('projects','المشاريع المفتوحة',open.length,open.map(r=>safe(r.plot)).join(' · '),true)+card('reports','تقارير الموقع',studioReports.length,countAr(studioReports.filter(r=>r.status==='بانتظار الاعتماد').length)+' بانتظار الاعتماد')+card('decisions','صندوق القرارات',studioDecisions.length,'بنود تحتاج قرارك')+'</section>'+
  '<section class="studio-actions"><h2>إجراءات سريعة</h2><div class="studio-action-grid">'+quick.map(([label,key])=>task(label,key)).join('')+'</div>'+
  '<details class="studio-disclosure"><summary>باقي الإجراءات</summary>'+managerQuick(role)+'<p>'+demoLink('manager-actions','افتح إجراءات المدير')+'</p></details></section>'+
  '<div class="studio-office"><a class="quiet" href="#/demo/assistant">مساعد سوليد</a><button class="quiet" type="button" data-dialog="office">أقسام المكتب</button></div>'};
}
function studioPage(role,view){
 if(view==='projects'){
  const rows=roleRecords[role].map(i=>records[i]);
  return {title:'المشاريع',primary:nextButton('افتح المشاريع الجارية','data-open','current','يفتح مشاريع الحساب.'),
   body:collapsed('المشاريع الجارية',links(role,roleRecordRows(role,rows.filter(r=>r.completion<100)))+demoClients.map(name=>'<p>'+safe(name)+'</p>').join(''),'current')+
   collapsed('المشاريع المنتهية',links(role,roleRecordRows(role,rows.filter(r=>r.completion===100))),'finished')};
 }
 if(view==='reports'){
  const rows=studioReports.filter(r=>roleRecords[role].some(i=>records[i].id===r.project));
  return {title:'تقارير الموقع',primary:taskPrimary('تقرير موقع','site-report'),
   body:summary('ملخص التقارير',[['التقارير',countAr(rows.length)],['بانتظار الاعتماد',countAr(rows.filter(r=>r.status==='بانتظار الاعتماد').length)]])+
   rows.map((r,i)=>collapsed(safe(r.title),'<p>'+safe(r.period)+' · '+safe(r.status)+'</p>'+studioLinks(role,[['افتح ملف المشروع','record/'+r.project+'/report']])+uploadBox(role,r.project+':reports:'+i),'studio-report-'+i)).join('')};
 }
 if(view==='decisions')return {title:'صندوق القرارات',primary:nextButton('افتح قائمة القرارات','data-open','studio-decisions','يعرض القرارات ومصدرها.'),
  body:collapsed('بنود تحتاج قرارك',studioLinks(role,studioDecisions.map(d=>[d.title,d.to])),'studio-decisions')};
 if(view==='ledger')return {title:'الماليات',primary:action('#/demo/bank','افتح كشف البنك','يعرض الأرصدة والحركات التجريبية.'),
  body:summary('ملخص الماليات',roles.manager.stats.slice(2))+collapsed('الحسابات',studioLinks(role,[['مصروفات الشركة','expenses'],['الرواتب','salaries'],['مقاولو الباطن','contractors'],['الموردون','suppliers'],['إجراءات المدير','operations']]),'ledger-destinations')};
 if(view==='search')return {title:'بحث',primary:nextButton('افتح نتائج البحث','data-open','studio-search','يفتح فهرس المكتب.'),
  body:collapsed('فهرس المكتب',links(role,[...roleRecordRows(role,records),...studioGroups.flatMap(([,rows])=>rows).filter(([,route])=>route!=='roles')]),'studio-search')};
}
function studioDialog(role,kind){
 const dialog=document.createElement('dialog');
 dialog.className='studio-dialog';
 dialog.innerHTML='<div class="studio-dialog-head"><h2>'+(kind==='office'?'أقسام المكتب':'القائمة')+'</h2><button type="button" data-close-dialog>إغلاق</button></div>'+studioOffice(role);
 dialog.addEventListener('click',e=>{if(e.target.closest('[data-close-dialog],a'))dialog.close();});
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 dialog.showModal();
}
document.addEventListener('click',event=>{
 const control=event.target.closest('[data-dialog],[data-preview-theme]');
 if(!control)return;
 if(control.hasAttribute('data-preview-theme')){
  prefTheme=prefTheme==='dark'?'light':'dark';
  localStorage.setItem('solid-demo-theme',prefTheme);
  render();
 }else if(roles[root.dataset.role])studioDialog(root.dataset.role,control.dataset.dialog);
});
