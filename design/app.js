'use strict';
const roles = {
  manager: { name:'المدير', person:'سالم تجريبي', money:'المحاسبة', work:'الطلبات', stats:[['المشاريع النشطة','٣'],['بانتظار المراجعة','٤'],['رصيد الخزينة','٢٤٬٨٥٠٫٠٠٠ د.ك']], summary:'تابع المشروعات والقرارات والمبالغ من مكان واحد.' },
  engineer:{ name:'المهندس', person:'يوسف تجريبي', work:'الطلبات', stats:[['قسائمي','٢'],['إنجاز القسيمة','٦٥٪'],['تقارير مطلوبة','١']], summary:'اطّلع على القسائم المسندة وطلبات الموقع وتقاريره.' },
  accountant:{ name:'المحاسب', person:'عمر تجريبي', money:'المحاسبة', work:'الطلبات', stats:[['رصيد الخزينة','٢٤٬٨٥٠٫٠٠٠ د.ك'],['دفعات مستحقة','٢٬٧٥٠٫٠٠٠ د.ك'],['حركات للمراجعة','٣']], summary:'راجع حركة الحسابات والدفعات المرتبطة بالمشروعات.' },
  supplier:{ name:'المورد', person:'مورد مواد تجريبي', money:'كشف الحساب', work:'الطلبات', stats:[['مستحقاتك','١٬٢٥٠٫٠٠٠ د.ك'],['المدفوع','٧٥٠٫٠٠٠ د.ك'],['طلبات مفتوحة','١']], summary:'تابع أوامر توريدك والدفعات الخاصة بحسابك.' },
  subcontractor:{ name:'مقاول الباطن', person:'مقاول تشطيبات تجريبي', money:'كشف الحساب', work:'الطلبات', stats:[['قيمة العقد','٨٬٠٠٠٫٠٠٠ د.ك'],['المدفوع','٣٬١٠٠٫٠٠٠ د.ك'],['المتبقي','٤٬٩٠٠٫٠٠٠ د.ك']], summary:'راجع عقدك والمراحل والمستخلصات الخاصة بك.' },
  client:{ name:'العميل', person:'أحمد تجريبي', money:'الدفعات', work:'الطلبات', stats:[['مشروعاتي','١'],['إنجاز المشروع','٦٥٪'],['الدفعة المقبلة','٢٬٧٥٠٫٠٠٠ د.ك']], summary:'تابع مشروعك وتقاريره والدفعات الخاصة بك.' }
};
const titles={home:'الرئيسية',projects:'المشروعات',project:'تفاصيل المشروع',notifications:'الإشعارات',settings:'الإعدادات'};
const icons='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 10.8v5.4m0-9v1.2"/></svg>';
const root=document.querySelector('#app'), doc=document.documentElement;
let sequence=0, shown=null;
const path=(role,view)=>'#/role/'+role+'/'+view;
const logo=(kind, cls='')=>'<img class="brand '+cls+'" data-logo="'+kind+'" src="assets/logos/SOLID_'+kind+'_Ivory.svg" alt="سوليد">';
function help(label,body){
 const id='info-'+(++sequence);
 return '<span class="help"><button class="help-button" type="button" aria-label="شرح '+label+'" aria-expanded="false" aria-controls="'+id+'">'+icons+'</button><span class="help-text" id="'+id+'" hidden>'+body+'</span></span>';
}
const action=(href,label,description)=>'<div class="action"><a class="primary" href="'+href+'">'+label+'</a>'+help(label,description)+'</div>';
function title(view,r){if(view==='projects'&&r===roles.engineer)return 'القسائم';if(taskLabels[view])return taskLabels[view];return view==='money'?r.money:view==='work'?(r===roles.manager?'طلبات الأسعار':r.work):(extras[view]||titles[view]);}
function nav(role,r,view){
 const keys=['home','projects','work',...(r.money?['money']:[]),'notifications'];
 const link=(key,label)=>'<a '+(view===key||(view==='project'&&key==='projects')?'aria-current="page" ':'')+'href="'+path(role,key)+'">'+label+'</a>';
 return '<aside class="sidebar"><nav aria-label="القائمة الرئيسية">'+keys.map(key=>link(key,title(key,r))).join('')+'</nav><details '+(view==='settings'?'open':'')+'><summary>المزيد</summary><div class="subnav">'+link('settings','الإعدادات')+'<a href="#/fonts">مقارنة الخطوط</a><a href="#/review">مراجعة الأسماء</a></div></details></aside>';
}
function header(r,role,view){
 return '<header class="top"><div class="top-inner"><div class="top-group"><a href="#/" aria-label="معاينة سوليد">'+logo('bilingual','desktop-logo')+logo('symbol','mobile-logo')+'</a><span class="role-label">'+(r?'حساب '+r.name+' · '+r.person:'معاينة التصميم')+'</span></div><div class="tools">'+(r?'<a class="bell" aria-label="الإشعارات" href="'+path(role,role==='engineer'&&['project','task','review','done','plot-alerts','plot-report'].includes(view)?'plot-alerts':'notifications')+'">'+bell+'</a>'+help('الإشعارات','يفتح قائمة الإشعارات لهذا الحساب من الأحدث إلى الأقدم.'):'')+'<a href="#/">الأدوار</a>'+help('الأدوار','يفتح قائمة الأدوار التجريبية. لا يغيّر أي حساب فعلي.')+'<button class="quiet" type="button" data-theme-toggle>الوضع الفاتح</button>'+help('المظهر','يغيّر ألوان المعاينة فقط. محتوى الشاشات يظل كما هو.')+'</div></div></header>';
}
const project='فيلا السرة تجريبي';
function panels(a,rows,b,groups){
 return '<div class="workspace"><section class="panel"><div class="panel-head"><h2>'+a+'</h2></div><ul class="list">'+rows.map(([name,desc,state,url,key])=>'<li><div><div class="row-title">'+(url?'<a href="'+url+'">'+name+'</a>':'<strong>'+name+'</strong>')+(key?help(name,key):'')+'</div><p>'+desc+'</p></div><span class="tag">'+state+'</span></li>').join('')+'</ul></section><section class="panel"><div class="panel-head"><h2>'+b+'</h2></div>'+groups.map(([name,description])=>'<details class="group"><summary>'+name+'</summary><p>'+description+'</p></details>').join('')+'</section></div>';
}
function screen(role,r,view,variant){
 const go=(key)=>path(role,key), projectLink=go('project');
 if(view==='home') return '<main id="main" class="bank-main">'+bankHome(role,r)+'</main>'+bankNav(role,r,view);
 const projectRows=[[project,'القسيمة ١٢ · السرة','قيد التنفيذ',projectLink,'يفتح ملف القسيمة. لا يعدّل العقود أو خطة التنفيذ.']];
 const description={
  home:r.summary, projects:'المشروعات المتاحة لهذا الدور.', project:'القسيمة ١٢ · مشروع سكني · السرة',
  work:'حالة الطلبات ومَن يراجعها.', money:'مبالغ تجريبية بالدينار الكويتي.', notifications:'التنبيهات المناسبة لهذا الدور.', settings:'المظهر وطريقة عرض التنبيهات في المعاينة.'
 };
 const next={
  home:['projects','افتح المشروعات','يفتح المشروعات المتاحة لهذا الدور دون تغيير البيانات.'],
  projects:['project','افتح المشروع','يفتح القسيمة التجريبية وملخصها.'],
  project:[r.money?'money':'work',r.money?'افتح '+r.money:'افتح الطلبات',r.money?'يعرض المبالغ في صفحة منفصلة دون ترحيل دفعة.':'يفتح الطلبات المرتبطة بالقسيمة دون إرسال طلب.'],
  work:['project','افتح المشروع','يعرض مشروع الطلب من دون اعتماده أو إرساله.'],
  money:['project','افتح المشروع','يفتح المشروع المرتبط من دون اعتماد المبلغ أو ترحيله.'],
  notifications:['work','افتح الطلبات','يفتح قائمة الطلبات من دون تغيير حالتها.'],
  clients:['customer','افتح ملف العميل','يفتح ملف العميل الكامل، وفيه تقاريره ودفعاته ومخططاته وعقده.'],
  customer:['project','افتح المشروع','يفتح المشروع المرتبط بهذا العميل.'],
  reports:['project','افتح المشروع','يفتح القسيمة المرتبطة بالتقرير.'],
  admin:['permissions','افتح الصلاحيات','يفتح قائمة الأشخاص لتحديد ما يظهر لكل حساب.'],
  permissions:variant?['permissions','ارجع إلى قائمة الأشخاص','يفتح جميع الحسابات التجريبية.']:['permissions/1','افتح حساب يوسف','يفتح مفاتيح صلاحيات حساب المهندس.'],
  quote:['pdf','جهّز عرض السعر','ينتقل إلى بطاقة العرض التي تمثل ملف العرض التجريبي.'],
  pdf:['delivery','راجع الإرسال','يراجع بطاقة العرض قبل إرسالها التجريبي.'],
  delivery:variant==='preview'?['work','ارجع إلى الطلبات','يعود إلى القائمة دون إرسال عرض.']:['delivery/preview','حاكِ الإرسال','يُظهر نتيجة التجربة فقط. التطبيق الفعلي ينتظر موافقة المدير.'],
  task:['review','راجع البيانات','يفتح ملخص البيانات والمرفق قبل المحاكاة.'],
  review:['done',role==='accountant'?'حاكِ تسجيل المصروف':'حاكِ الإرسال','يعرض نتيجة تجريبية دون إرسال أو حفظ.'],
  done:[journeys[role][0],'ارجع إلى '+journeys[role][1],'يعود إلى القسم الرئيسي لهذا المسار.'],
  'plot-alerts':['project','ارجع إلى القسيمة','يفتح ملف القسيمة نفسها.'],
  'plot-report':['project','ارجع إلى القسيمة','يفتح ملف القسيمة نفسها.'],
  settings:['home','ارجع إلى الرئيسية','يعود إلى الصفحة الرئيسية ولا يحفظ إعدادات.']
 }[view];
 const activity=role==='engineer'?'تقرير القسيمة':role==='client'?'طلب تغيير':role==='supplier'?'طلب دفعة توريد':'طلب دفعة';
 const [start,,target,verb]=journeys[role];
 if(view===start&&role!=='manager')next.splice(0,3,target,verb,'يفتح الخطوة التالية في هذا المسار التجريبي.');
 if(view==='project'&&role==='engineer')next.splice(0,3,'task','إنشاء تقرير','يفتح نموذج تقرير القسيمة وإرفاق الملفات.');
 if(role!=='manager'&&view==='work')next.splice(0,3,'task',journeys[role][4],'يفتح نموذجًا تجريبيًا لهذا الحساب.');
 let content=Object.hasOwn(taskLabels,view)||view==='plot-report'?taskContent(role,view):extended(role,r,view,variant);
 if(content===null){
 if(view==='home'||view==='project'){
  const stats=view==='home'?r.stats:[['نسبة الإنجاز','٦٥٪'],['المراحل المنجزة','٣ من ٥'],['التحديث التالي','الخميس']];
  content='<dl class="metrics">'+stats.map(([label,value])=>'<div class="metric"><dt>'+label+help(label,label.includes('رصيد')?'يعرض مجموع القيود المعتمدة بعد القيود العكسية. لا يغيّر الرصيد.':label.includes('دفعة')||label.includes('المدفوع')||label.includes('العقد')||label.includes('المتبقي')||label.includes('مستحق')?'يبين مبلغًا تجريبيًا لهذا الحساب. لا يعتمد دفعة أو يرحّلها.':'يبين قيمة تجريبية لهذا الدور. لا يغيّر أي سجل.')+'</dt><dd class="money">'+value+'</dd></div>').join('')+'</dl>';
  content+=view==='home'
   ?panels('آخر النشاط',[[activity,project,'قيد المراجعة',go('work')],...projectRows],'ملخص العمل',[['المشروعات','اعرض القسائم المرتبطة بهذا الحساب.'],['التنبيهات','راجع الأحداث الخاصة بهذا الدور من قائمة الإشعارات.']])
   :panels('مراحل المشروع',[['الهيكل','اكتمل فحص الأعمال','مكتمل'],['أعمال التشطيب','تحديث موقع تجريبي','قيد التنفيذ'],['التسليم','يظهر الموعد بعد المراجعة','لاحقًا']],'ملفات المشروع',[['التقارير','تقرير تقدم الأعمال تجريبي.'],['الصور والمستندات','صور الموقع والعقد المعتمدان للعرض هنا.']]);
 }else if(view==='projects'){
  content=panels('المشروعات',[...projectRows,...additions.projects.map(n=>[esc(n),'مشروع أضيف في المعاينة','جديد',projectLink])],'تفاصيل إضافية',[['حالة المشروع','المشروع التجريبي قيد التنفيذ.']])+(canAdd(role)?localForm('projects'):'');
 }else if(view==='work'){
  content=panels(role==='manager'?'طلبات عروض الأسعار':'الطلبات الأخيرة',[...(role==='manager'?[['هند تجريبي · طلب عرض سعر','تجديد مدخل الفيلا','طلب جديد',go('quote'),'يفتح الطلب لإنشاء عرض سعر وإرفاقه للمراجعة.']]:[]),[activity,project,'بانتظار المراجعة',null,'يعرض حالة الطلب دون إرساله أو الموافقة عليه.'],['مراجعة مستند','مرفق تجريبي','تمت المراجعة']],'مسار الطلب',[['المراجعة','يظهر الطلب لدى المدير المخوّل.'],['القرار','يظهر القرار والسبب في سجل الطلب.']]);
 }else if(view==='money'){
  content=panels(r.money,[['دفعة مرحلة','القسيمة ١٢ · دفعة تجريبية','١٬٢٥٠٫٠٠٠ د.ك',null,'المبلغ المعروض بعد المراجعة. فتح التفاصيل لا ينشئ قيدًا.'],['رصيد مستحق','القسيمة ١٢ · كشف تجريبي','٢٬٧٥٠٫٠٠٠ د.ك',null,'المتبقي بعد الدفعات المسجلة، بالفلس. لا يتغير بمجرد عرضه.']],'تفاصيل الأرصدة',[['المبالغ المدفوعة','الدفعات المسجلة تظهر منفصلة عن المستحقات.'],['القيود العكسية','يظل القيد الأصلي ظاهرًا عند تصحيحه.']]);
 }else if(view==='notifications'){
  content=panels('إشعارات جديدة',[['تحديث المشروع',project,'اليوم',projectLink],['تحديث حالة طلب',activity,'أمس',go('work')]],'إشعارات سابقة',[['هذا الأسبوع','رسائل تجريبية مرتبطة بنطاق عمل الدور.']]);
 }else{
  content=panels('تفضيلات العرض',[['المظهر','استخدم المفتاح في أعلى الصفحة للتبديل بين الوضعين.','معاينة',null,'تغيير المظهر هنا لا يعدّل إعدادات التطبيق.'],['لغة الواجهة','العربية','مثبتة']],'معلومات المعاينة',[['الإرسال','الإشعارات هنا أمثلة معروضة فقط.'],['الحساب','الأسماء والبيانات في هذه المعاينة تجريبية.']]);
 }
 }
 if(role==='engineer'&&view==='project') content=panels('التقارير السابقة', [['تقرير أعمال الهيكل',project,'مكتمل',go('plot-report'),'يفتح التقرير السابق للقسيمة.']],'مراحل القسيمة',[['التشطيب','قيد التنفيذ.']]);
 if(view==='review')content+=shortcut(role,'task','عدّل البيانات','يرجع إلى مسودة المعاينة.');
 const primary=view==='task'?'<div class="action"><button class="primary" type="submit" form="journey-form">راجع البيانات</button>'+help('راجع البيانات',next[2])+'</div>':action(go(next[0]),next[1],next[2]);
 return '<div class="bank-shell"><main id="main" class="bank-main"><div class="page-head"><div><h1>'+(view==='project'?project:title(view,r))+'</h1><p>'+(description[view]||'')+'</p></div>'+primary+'</div>'+sectionTools(role,r,view)+'<div data-details>'+content+'</div>'+'<p class="notice screen-help">معاينة تصميم · بيانات تجريبية · للقراءة فقط</p></main>'+bankNav(role,r,view)+'</div>';
}
function entry(view){
 if(view==='login') return '<main class="entry auth-preview" id="main">'+logo('bilingual','entry-logo')+
  '<div class="page-head"><div><h1>تسجيل الدخول</h1><p>مثال لواجهة الدخول إلى سوليد.</p></div></div>'+
  '<section class="panel sample"><label for="demo-phone">رقم الهاتف التجريبي</label>'+help('رقم الهاتف','يحدد الحساب في شاشة الدخول الفعلية. الرقم هنا ثابت للمعاينة فقط.')+
  '<input id="demo-phone" dir="ltr" value="+96500000001" readonly>'+action('#/','افتح قائمة الأدوار','يفتح اختيار الدور التجريبي دون طلب رمز أو تسجيل دخول.')+'</section></main>';
 if(view==="review")return `<main class="entry" id="main"><div class="page-head"><h1>مراجعة الأسماء وتجميع الوظائف</h1>${action("#/","ارجع إلى الأدوار","يعود إلى قائمة الأدوار في المعاينة.")}</div>${review}</main>`;
 if(view==='fonts'){
  const sample='ترحيل دفعة مشروع السرة تجريبي';
  return '<main class="entry" id="main">'+logo('ar','arabic-logo')+'<div class="page-head"><div><h1>مقارنة الخطوط العربية</h1><p>النص نفسه بالحجم والوزن نفسيهما.</p></div>'+action('#/','ارجع إلى الأدوار','يعود إلى اختيار الدور دون تثبيت خط.')+'</div><div class="font-grid"><section class="sample plex panel"><h2>آي بي إم بلكس سانس عربي</h2><p>حروف محددة ومضغوطة نسبيًا.</p><h3>'+sample+'</h3><p>تمت مراجعة الطلب. المبلغ ٢٬٧٥٠٫٠٠٠ د.ك.</p></section><section class="sample noto panel"><h2>نوتو سانس عربي</h2><p>مساحات أوسع بين الحروف.</p><h3>'+sample+'</h3><p>تمت مراجعة الطلب. المبلغ ٢٬٧٥٠٫٠٠٠ د.ك.</p></section></div></main>';
 }
 return '<main class="entry" id="main">'+logo('bilingual','entry-logo')+'<div class="page-head"><div><h1>معاينة واجهات سوليد</h1><p>اختر دورًا لمراجعة شاشاته. المعاينة تستخدم بيانات تجريبية.</p></div>'+action('#/fonts','قارن الخطين','يعرض الخطين بجانب بعضهما دون تغيير تصميم التطبيق.')+'</div><div class="role-grid">'+Object.entries(roles).map(([key,r])=>'<div class="panel"><a href="'+path(key,'home')+'" class="role-link"><strong>'+r.name+'</strong><p>'+r.summary+'</p></a></div>').join('')+'</div><p class="note"><a href="#/review">مراجعة الأسماء وتجميع الوظائف</a> · <a href="#/login">شاشة الدخول</a></p></main>';
}
function syncTheme(){
 const light=doc.dataset.theme==='light',variant=light?'Ink':'Ivory';
 document.querySelectorAll('[data-logo]').forEach(el=>{el.src='assets/logos/SOLID_'+el.dataset.logo+'_'+variant+'.svg';});
 document.querySelector('link[rel=icon]').href='assets/logos/SOLID_symbol_'+variant+'.svg';
 document.querySelector('[data-theme-toggle]').textContent=light?'شغّل الوضع الداكن':'شغّل الوضع الفاتح';
}
function close(){
 if(!shown)return;
 shown.setAttribute('aria-expanded','false');
 document.getElementById(shown.getAttribute('aria-controls')).hidden=true;
 shown=null;
}
function render(){
 close();
 const [,section,role,requested,variant]=location.hash.slice(1).split('/');
 const r=section==='role'&&Object.hasOwn(roles,role)?roles[role]:null;
 const view=r&&(['home','projects','project','work','notifications','settings','reports',...(role==='manager'?[]:['task','review','done']),...(role==='engineer'?['plot-alerts','plot-report']:[]),...(canAdd(role)?['clients','customer']:[]),...(role==='manager'?['admin','permissions','quote','pdf','delivery']:[]),...(r.money?['money']:[])].includes(requested))?requested:'home';
 root.innerHTML=header(r,role,view)+(r?screen(role,r,view,variant):entry(section));
 root.dataset.route=location.hash;
 syncTheme();window.scrollTo(0,0);
 if(variant==='add') {const form=document.getElementById('add-'+view); if(form){form.open=true;form.scrollIntoView({block:'center'});}}
}
document.addEventListener('click',event=>{
 const tab=event.target.closest('[data-tab]');
 if(tab){homeTab=Number(tab.dataset.tab);render();return;}
 const button=event.target.closest('.help-button');
 if(button){
  if(shown===button){close();return;}
  close();shown=button;button.setAttribute('aria-expanded','true');
  document.getElementById(button.getAttribute('aria-controls')).hidden=false;return;
 }
 if(!event.target.closest('.help-text'))close();
 if(event.target.closest('[data-theme-toggle]')){
  doc.dataset.theme=doc.dataset.theme==='dark'?'light':'dark';syncTheme();
 }
});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&shown){const trigger=shown;close();trigger.focus();}});
window.addEventListener('hashchange',render);
render();
