'use strict';
const roles = {
  manager: { name:'المدير', person:'سالم تجريبي', money:'المحاسبة', work:'الطلبات', stats:[['المشاريع النشطة','٣'],['بانتظار المراجعة','٤'],['رصيد الخزينة','٢٤٬٨٥٠٫٠٠٠ د.ك']], summary:'تابع المشروعات والقرارات والمبالغ من مكان واحد.' },
  engineer:{ name:'المهندس', person:'يوسف تجريبي', work:'الطلبات', stats:[['قسائمي','٢'],['إنجاز القسيمة','٦٥٪'],['تقارير مطلوبة','١']], summary:'اطّلع على القسائم المسندة وطلبات الموقع وتقاريره.' },
  accountant:{ name:'المحاسب', person:'عمر تجريبي', money:'المحاسبة', work:'الطلبات', stats:[['رصيد الخزينة','٢٤٬٨٥٠٫٠٠٠ د.ك'],['دفعات مستحقة','٢٬٧٥٠٫٠٠٠ د.ك'],['حركات للمراجعة','٣']], summary:'راجع حركة الحسابات والدفعات المرتبطة بالمشروعات.' },
  supplier:{ name:'المورد', person:'مورد مواد تجريبي', money:'كشف الحساب', work:'الطلبات', stats:[['مستحقاتك','١٬٢٥٠٫٠٠٠ د.ك'],['المدفوع','٧٥٠٫٠٠٠ د.ك'],['طلبات مفتوحة','١']], summary:'تابع أوامر توريدك والدفعات الخاصة بحسابك.' },
  subcontractor:{ name:'مقاول الباطن', person:'مقاول تشطيبات تجريبي', money:'كشف الحساب', work:'الطلبات', stats:[['قيمة العقد','٨٬٠٠٠٫٠٠٠ د.ك'],['المدفوع','٣٬١٠٠٫٠٠٠ د.ك'],['المتبقي','٤٬٩٠٠٫٠٠٠ د.ك']], summary:'راجع عقدك والمراحل والمستخلصات الخاصة بك.' },
  client:{ name:'العميل', person:'هند تجريبي', money:'الدفعات', work:'الطلبات', stats:[['مشروعاتي','١'],['إنجاز المشروع','٦٥٪'],['الدفعة المقبلة','٢٬٧٥٠٫٠٠٠ د.ك']], summary:'تابع مشروعك وتقاريره والدفعات الخاصة بك.' }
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
function header(r,role,view,variant){
 if(r){
  const notices=path(role,view==='record'?'record/'+variant+'/alerts':'notifications');
  const theme='<button type="button" class="quiet" data-preview-theme aria-label="تبديل المظهر">'+(prefTheme==='dark'?'☼':'◐')+'</button>';
  const menu='<button type="button" class="quiet" data-dialog="menu">القائمة</button>';
  const bellLink=role==='manager'&&view==='home'?'':'<a class="quiet" aria-label="الإشعارات" href="'+notices+'">'+bell+'</a>';
  return '<header class="top studio-top"><div class="top-inner"><a href="'+path(role,'home')+'" aria-label="سوليد">'+logo('bilingual','studio-logo')+'</a><div class="studio-header-tools">'+bellLink+theme+menu+'</div></div></header>';
 }
 return '<header class="top"><div class="top-inner"><div class="top-group"><a href="#/" aria-label="معاينة سوليد">'+logo('bilingual','desktop-logo')+logo('ar','mobile-logo')+'</a><span class="role-label">'+(r?'حساب '+r.name+' · '+r.person:'معاينة التصميم')+'</span></div><div class="tools">'+(r?'<a class="bell" aria-label="الإشعارات" href="'+path(role,view==='record'?'record/'+variant+'/alerts':'notifications')+'">'+bell+'</a>'+help('الإشعارات','يفتح قائمة الإشعارات لهذا الحساب من الأحدث إلى الأقدم.'):'')+'<a href="#/">الأدوار</a>'+help('الأدوار','يفتح قائمة الأدوار التجريبية. لا يغيّر أي حساب فعلي.')+''+(r?'<a href="'+path(role,'settings')+'">الإعدادات</a>':'')+''+help('المظهر','يغيّر ألوان المعاينة فقط. محتوى الشاشات يظل كما هو.')+'</div></div></header>';
}
const project='فيلا السرة تجريبي';
function panels(a,rows,b,groups){
 return '<div class="workspace"><section class="panel"><div class="panel-head"><h2>'+a+'</h2></div><ul class="list">'+rows.map(([name,desc,state,url,key])=>'<li><div><div class="row-title">'+(url?'<a href="'+url+'">'+name+'</a>':'<strong>'+name+'</strong>')+(key?help(name,key):'')+'</div><p>'+desc+'</p></div><span class="tag">'+state+'</span></li>').join('')+'</ul></section><section class="panel"><div class="panel-head"><h2>'+b+'</h2></div>'+groups.map(([name,description])=>'<details class="group"><summary>'+name+'</summary><p>'+description+'</p></details>').join('')+'</section></div>';
}
function entry(view){
 if(view==='checklist')return checklistPage();
 if(['public','guest-request','track'].includes(view))return publicPage(view);
 if(view==='login') return '<main class="entry auth-preview" id="main">'+logo('bilingual','entry-logo')+
  '<div class="page-head"><div><h1>تسجيل الدخول</h1><p>مثال لواجهة الدخول إلى سوليد.</p></div></div>'+
  '<section class="panel sample"><label for="demo-phone">رقم الهاتف التجريبي</label>'+help('رقم الهاتف','يحدد الحساب في شاشة الدخول الفعلية. الرقم هنا ثابت للمعاينة فقط.')+
  '<input id="demo-phone" dir="ltr" value="+96500000001" readonly>'+action('#/','افتح قائمة الأدوار','يفتح اختيار الدور التجريبي دون طلب رمز أو تسجيل دخول.')+'</section></main>';
 if(view==="review")return `<main class="entry" id="main"><div class="page-head"><h1>مراجعة الأسماء وتجميع الوظائف</h1>${action("#/","ارجع إلى الأدوار","يعود إلى قائمة الأدوار في المعاينة.")}</div>${review}</main>`;

 return '<main class="entry" id="main">'+logo('bilingual','entry-logo')+'<div class="page-head identity-welcome"><div><h1>سوليد للتجارة العامة والمقاولات</h1><p>معاينة الواجهات · اختر دورًا لاستكشاف أعماله ببيانات تجريبية.</p></div>'+action(path('manager','settings'),'جرّب الخطوط','يفتح إعدادات الخطوط في المعاينة.')+'</div><div class="role-grid">'+Object.entries(roles).map(([key,r])=>'<a href="'+path(key,'home')+'" class="role-link"><strong>'+r.name+'</strong><p>'+r.summary+'</p></a>').join('')+'</div><p class="note"><a href="#/review">مراجعة الأسماء وتجميع الوظائف</a> · <a href="#/checklist">قائمة التحقق</a> · <a href="#/public">الواجهة العامة</a> · <a href="#/login">شاشة الدخول</a></p></main>';
}
function syncTheme(){
 const light=doc.dataset.theme==='light',variant=light?'Ink':'Ivory';
 document.querySelectorAll('[data-logo]').forEach(el=>{el.src='assets/logos/SOLID_'+el.dataset.logo+'_'+variant+'.svg';});
 document.querySelector('link[rel=icon]').href='assets/logos/SOLID_symbol_'+variant+'.svg';

}
function close(){
 if(!shown)return;
 shown.setAttribute('aria-expanded','false');
 document.getElementById(shown.getAttribute('aria-controls')).hidden=true;
 shown=null;
}
function render(focus=false){
 close();
 const [,section,role,requested,variant,detail]=location.hash.slice(1).split('/');
 const r=section==='role'&&Object.hasOwn(roles,role)?roles[role]:null;
 const [view,record,part]=r?orgRoute(role,requested,variant,detail):[];
 const actualRole=section==='fonts'?'manager':r?role:null;
 const actualView=!r&&section==='fonts'?'settings':view;
 root.dataset.role=actualRole||'';
 orgPrefs();
 root.innerHTML=header(roles[actualRole],actualRole,actualView,record)+(actualRole?orgScreen(actualRole,actualView,record,part):section==='demo'&&Object.hasOwn(requestedFeatures,role)?demoPage(role):entry(section));
 root.dataset.route=location.hash;
 syncTheme();
 const main=root.querySelector('main.organized');
 if(main){
  const head=main.querySelector('.page-head');
  const next=head?.querySelector('.action');
  const dashboard=main.querySelector(':scope > .record-summary');
  if(dashboard&&next){
   dashboard.after(next);
   next.classList.add('section-next');
  }
 }
 if(focus)root.querySelector('main .primary')?.focus();
 else window.scrollTo(0,0);
 if(actualView==='record'&&part)focusOpen({alerts:'record-alerts',report:'record-reports',payments:'record-payments',photo:'record-photo'}[part]);
 applyDemoLabels();
}
document.addEventListener('click',event=>{
 const button=event.target.closest('.help-button');
 if(button){
  if(shown===button){close();return;}
  close();shown=button;button.setAttribute('aria-expanded','true');
  document.getElementById(button.getAttribute('aria-controls')).hidden=false;return;
 }
 if(!event.target.closest('.help-text'))close();

});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&shown){const trigger=shown;close();trigger.focus();}});
window.addEventListener('hashchange',()=>{stageForm=null;render();});
render();
