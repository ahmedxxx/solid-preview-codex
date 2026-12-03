'use strict';
const extras={clients:'العملاء',customer:'ملف العميل',reports:'التقارير',admin:'الإدارة',permissions:'الصلاحيات',quote:'طلب عرض سعر',pdf:'إرفاق العرض',delivery:'مراجعة الإرسال'};
const bell='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M18 8a6 6 0 0 0-12 0v6l-2 3h16l-2-3V8Zm-8 11a2 2 0 0 0 4 0"/></svg>';
const signs={home:'M3 11l9-7 9 7v9H3z',projects:'M3 6h7l2 2h9v12H3z',clients:'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 9v-3a5 5 0 0 1 10 0v3m4-9a3 3 0 0 0 0-6m0 9a4 4 0 0 1 4 4v2',work:'M5 3h11l3 3v15H5z M8 10h8m-8 4h8',money:'M3 6h18v12H3z M8 12h8',reports:'M5 3h14v18H5z M8 8h8m-8 4h8m-8 4h5',admin:'M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4m-6 3v4'};
const pict=(key)=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55"><path d="'+(signs[key]||signs.work)+'"/></svg>';
const canAdd=role=>role==='manager'||role==='accountant';
const additions={clients:[],projects:[]};
const tabs={manager:['المشروعات','المراجعات'],engineer:['القسائم','تقارير الموقع'],accountant:['الحسابات','المستحقات'],supplier:['التوريد','دفعاتي'],subcontractor:['المراحل','المستخلصات'],client:['مشروعي','دفعاتي']};
let homeTab=0;
const esc=value=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function localForm(kind){
 const client=kind==='clients', label=client?'اسم العميل':'اسم المشروع', verb=client?'أضف عميلًا':'أضف مشروعًا';
 return '<details class="local-form group" id="add-'+kind+'"><summary>'+verb+'</summary><form data-add="'+kind+'"><label>'+label+help(label,'تظهر نسخة تجريبية من هذا الاسم في القائمة أدناه فقط.')+'<input name="name" maxlength="48" required autocomplete="off"></label><div class="action"><button class="quiet">'+verb+'</button>'+help(verb,'يضيف سجلًا للعرض في هذه الجلسة. لا يُحفظ في التطبيق.')+'</div></form></details>';
}
function bankNav(role,r,view){
 const keys=canAdd(role)?['home','clients','work','money',role==='manager'?'admin':'reports']:['home','projects','work',...(r.money?['money']:[]),'reports'];
 const core=journeys[role][0]==='project'?'projects':journeys[role][0];
 const active={task:core,review:core,done:core,'plot-report':'projects','plot-alerts':'projects',permissions:'admin',customer:'clients',project:canAdd(role)?'clients':'projects',quote:'work',pdf:'work',delivery:'work'}[view]||view;
 return '<nav class="bank-nav" aria-label="القائمة الرئيسية">'+keys.map(k=>'<a href="'+path(role,k)+'" '+(k===active?'aria-current="page"':'')+'>'+pict(k)+(extras[k]||title(k,r))+'</a>').join('')+'</nav>';
}
function bankHome(role,r){
 const go=(view,detail='')=>path(role,view)+detail;
 const selectors=tabs[role].map((label,index)=>'<button type="button" role="tab" aria-selected="'+(homeTab===index)+'" data-tab="'+index+'">'+label+'</button>'+help(label,'يغيّر التفاصيل المعروضة أسفل الاختصارات دون تغيير أي سجل.')).join('');
 const [start,label]=journeys[role];
 const quick=canAdd(role)
  ?[['أضف عميلًا',go('clients','/add'),'يفتح نموذج العميل في قسم العملاء.'],['أضف مشروعًا',go('projects','/add'),'يفتح نموذج المشروع. ستظهر الإضافة في قائمة المشروعات التجريبية.'],['افتح '+label,go(start),'يفتح مسار العمل الرئيسي للحساب.']]
  :[['افتح '+label,go(start),'يفتح مسار العمل الرئيسي لهذا الحساب.'],['افتح الطلبات',go('work'),'يفتح الطلبات في مكانها الوحيد.'],['افتح التقارير',go('reports'),'يعرض جميع تقارير هذا الدور بالترتيب.']];
 const detail=homeTab===0
 ? (role==='accountant'||role==='supplier'||role==='subcontractor'
    ? [['آخر دفعة','دفعة تجريبية مسجّلة','١٬٢٥٠٫٠٠٠ د.ك',go('money'),'يفتح كشف الحساب الذي يحتوي على هذه الدفعة.']]
    : [[project,'القسيمة ١٢ · السرة','قيد التنفيذ',go('project'),'يفتح تفاصيل القسيمة.']])
 : (role==='engineer' ? [['تقرير القسيمة','تحديث الموقع اليوم','جاهز',go('reports')]] :
 role==='manager' ? [['طلب سعر · هند تجريبي','تجديد مدخل الفيلا','بانتظار المراجعة',go('quote')]] :
 [['دفعة المرحلة','القسيمة ١٢ · مبلغ تجريبي','٢٬٧٥٠٫٠٠٠ د.ك',go('money'),'يعرض الدفعة في مكانها ضمن كشف الحساب.']]);
 return '<div class="bank-home"><div class="page-head"><div><h1>مرحبًا، '+r.person+'</h1><p>حساب '+r.name+' · بيانات تجريبية</p></div>'+action(go(start),'افتح '+label,'يفتح القسم الذي يبدأ منه مسار العمل الرئيسي لهذا الحساب.')+'</div>'+
 '<section class="account-card"><h2>ملخص الحساب</h2><dl class="account-values">'+r.stats.map(([label,value])=>'<div><dt>'+label+help(label,'يبين قيمة تجريبية لهذا الدور. لا يؤثر عرضها على الدفعات أو الحساب.')+'</dt><dd class="money">'+value+'</dd></div>').join('')+'</dl></section>'+
 '<div class="bank-tabs" role="tablist" aria-label="ملخص العمل">'+selectors+'</div><div class="quick">'+quick.map(([name,url,why])=>'<div class="action"><a class="quiet" href="'+url+'">'+name+'</a>'+help(name,why)+'</div>').join('')+'</div>'+
 panels(homeTab===0?tabs[role][0]:tabs[role][1],detail,'روابط مرتبطة',[['التقارير','تظهر في قسم التقارير حسب صلاحية الحساب.'],['الإعدادات','تفضيلات المعاينة متاحة من قسم المزيد.']])+
 '<details class="group panel lower"><summary>المزيد</summary><div class="subnav"><a href="'+go('settings')+'">الإعدادات</a><a href="'+go('reports')+'">التقارير</a><a href="'+go('projects')+'">المشروعات</a><a href="#/fonts">مقارنة الخطوط</a><a href="#/review">مراجعة الأسماء</a></div></details><p class="notice screen-help">معاينة تصميم · بيانات تجريبية</p></div>';
}
function extended(role,r,view,variant){
 const go=(v)=>path(role,v);
 if(view==='clients'){
  return panels('قائمة العملاء',[['هند تجريبي',project,'نشط',go('customer'),'يفتح ملف العميل بما فيه دفعاته وتقاريره وعقوده.'],...additions.clients.map(n=>[esc(n),'حساب تجريبي جديد','جديد',go('customer')])],
   'ملفات مرتبطة',[['مشروعات العملاء','من ملف العميل افتح المشروع ثم مخططاته أو عقده.']])+(canAdd(role)?localForm('clients'):'');
 }
 if(view==='customer'){
  return panels('هند تجريبي',[[project,'القسيمة ١٢','قيد التنفيذ',go('project')],['الدفعة المقبلة','موعدها الخميس','٢٬٧٥٠٫٠٠٠ د.ك',null,'يعرض الدفعة الخاصة بهذا العميل دون ترحيلها.']],
   'ملف العميل',[['بيانات العميل','هند تجريبي · رقم للتجربة فقط: ٠٠٠٠٠٠٠١'],['التقارير','تقرير أعمال الموقع · اليوم.'],['الدفعات','٢٬٧٥٠٫٠٠٠ د.ك قيد الاستحقاق.'],['المخططات','مخطط الدور الأرضي · نسخة تجريبية.'],['العقود','عقد تنفيذ القسيمة ١٢ · نسخة تجريبية.']]);
 }
 if(view==='reports')return panels('كل التقارير',[['تقرير أعمال الموقع',project,'اليوم',go('project')],['تقرير تقدم المرحلة',project,'أمس',go('project')],['تقرير الزيارة',project,'الأحد',go('project')]],'عرض التقارير',[['ترتيب العرض','تظهر جميع تقارير الدور في قائمة واحدة، من الأحدث إلى الأقدم.']]);
 if(view==='permissions')return permissionsScreen(variant);
 if(view==='admin')return panels('الإدارة',[['الصلاحيات','حدد ما يظهر لكل شخص','افتح القسم',go('permissions')]],'إدارة العمل',[['المخزون','الأصناف وحركات المخزون في قسم واحد.'],['النسخ والإعدادات','إدارة النسخ والإعدادات من هنا.']]);
 const workflow={
  quote:['طلب هند تجريبي','إنشاء عرض السعر','طلب تجديد مدخل الفيلا في القسيمة ١٢.'],
  pdf:['نسخة عرض السعر','مرفق للمعاينة فقط','عرض تجريبي بصيغة مستند · القيمة ١٬٢٥٠٫٠٠٠ د.ك.'],
  delivery:['مراجعة طلب الإرسال','تسليم تجريبي','تظهر النسخة للعميل في الطلب نفسه بعد الموافقة.']
 };
 if(workflow[view]){
  const [name,label,text]=workflow[view];
  return '<section class="panel sample"><h2>'+name+'</h2><p>'+text+'</p><div class="row-title"><strong>'+label+'</strong>'+help(label,'هذه خطوة تصميم. لا يُرفق ملف فعلي ولا تُرسل رسالة.')+'</div><p>يعتمد المدير الإرسال للعميل في التطبيق الفعلي بشكل افتراضي. هذه المعاينة لا ترسل شيئًا.</p>'+(view==='delivery'&&variant==='preview'?'<p role="status">اكتملت محاكاة الإرسال لهند تجريبي. لم تُرسل رسالة.</p>':'')+'</section>';
 }
 return null;
}
document.addEventListener('submit',event=>{
 const form=event.target.closest('form[data-add]');if(!form)return;
 event.preventDefault();const value=new FormData(form).get('name').trim();
 if(!value)return;
 additions[form.dataset.add].push(value.endsWith('تجريبي')?value:value+' تجريبي');
 render();
});
