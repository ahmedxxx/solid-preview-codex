'use strict';
const arabicFonts=['بلكس عربي','نوتو عربي','نوتو كوفي','الإسكندرية','المراعي','تجوال','ريدكس برو','شهرزاد','نوتو نسخ','أميري'];
const latinFonts=['إنتر','سورس سانس','بلكس لاتيني'];
const options=arabicFonts.flatMap((ar,i)=>latinFonts.map((en,j)=>({id:i*3+j,ar,en})));
const records=[
 {id:'surra',client:'هند تجريبي',plot:'فيلا السرة تجريبي',reference:'القسيمة ١٢',area:'السرة',phase:'التشطيب',completion:65},
 {id:'bayan',client:'ليلى تجريبي',plot:'منزل بيان تجريبي',reference:'القسيمة ٢١',area:'بيان',phase:'الهيكل',completion:35},
 {id:'rumaithiya',client:'بدر تجريبي',plot:'منزل الرميثية تجريبي',reference:'القسيمة ٤٢',area:'الرميثية',phase:'تم التسليم',completion:100}
];
const roleRecords={manager:[0,1,2],engineer:[0,1,2],accountant:[0,1,2],supplier:[0,1],subcontractor:[0,2],client:[0]};
const screens={home:'الرئيسية',record:'ملف المشروع',work:'طلبات عروض الأسعار',approvals:'الموافقات',admin:'الإدارة',operations:'متابعة التشغيل',permissions:'الصلاحيات',settings:'الإعدادات',reports:'التقارير',tasks:'المهام',money:'كشف الحساب',expenses:'مصروفات الشركة',salaries:'الرواتب',contractors:'مقاولو الباطن',suppliers:'الموردون',notifications:'الإشعارات'};
const finance=['accountant','supplier','subcontractor','client'];
const roleNavigation={manager:['home','work','approvals','admin','settings'],engineer:['home','reports','tasks','settings'],accountant:['home','expenses','salaries','contractors','suppliers'],supplier:['home','money','reports','settings'],subcontractor:['home','money','reports','settings'],client:['home','money','reports','settings']};
const mainTask={manager:'اكتب تقريرًا للعميل',engineer:'إنشاء تقرير',accountant:'سجّل دفعة',supplier:'اطلب دفعة',subcontractor:'أرسل مستخلصًا',client:'اطلب تعديلًا'};
const taskDescriptions={manager:'تقرير حالة المشروع تجريبي',engineer:'تقرير أعمال الموقع تجريبي',accountant:'دفعة أعمال التشطيب تجريبي',supplier:'طلب دفعة توريد تجريبي',subcontractor:'مستخلص أعمال التشطيب تجريبي',client:'تعديل مدخل الفيلا تجريبي'};
const mainShortcuts=[
 ['أضف عميلًا','add-client'],['أضف إلى قائمة أعمالنا','portfolio'],['أضف تقريرًا لعميل','report'],
 ['أضف حساب موظف','staff'],['أضف حساب عميل','client-account'],['أضف مشروعًا وعقدًا','contract'],
 ['أضف مقاول باطن','contractor'],['أضف موردًا','supplier']
];
const demoMovements=[];
const demoClients=[];
const demoOffers=new Map();
const demoUploads=new Map();
const docAsset='assets/documents/';
const download=(name,file)=>'<a class="quiet" href="'+docAsset+file+'" download>'+name+'</a>';
const offerDownloads=()=>'<div class="quick">'+download('نزّل العرض بصيغة المستند المحمول','surra-offer.pdf')+download('نزّل العرض بصيغة وورد','surra-offer.docx')+'</div>';
function uploadBox(role, item) {
 if(role==='client')return '';
 const key=role+':'+item;
 return '<div class="item-files" data-file-item="'+safe(key)+'"><label class="demo-upload">أرفق ملفًا بهذا البند<span class="file-caption">اختر ملفًا</span><input class="journey-file" type="file" data-item-upload multiple></label><div class="file-entries">'+uploadedFiles(key)+'</div></div>';
}
function uploadedFiles(key) {
 return (demoUploads.get(key)||[]).map(({name,url},index)=>'<p class="file-entry"><a href="'+url+'" download="'+safe(name)+'">'+safe(name)+'</a><button class="quiet" type="button" data-remove-file="'+index+'">أزل المرفق</button></p>').join('');
}
let stageForm=null;
let prefFont=Number(localStorage.getItem('solid-demo-font'));
let prefHelp=localStorage.getItem('solid-demo-help')==='yes';
let prefTheme=localStorage.getItem('solid-demo-theme')==='light'?'light':'dark';

const safe=value=>esc(String(value));
function collapsed(title,body,id='',description='') {
 return '<details class="outline"'+(id?' id="'+id+'"':'')+'><summary><strong>'+title+'</strong>'+(description?'<span>'+description+'</span>':'')+'</summary><div class="outline-body">'+body+'</div></details>';
}
function links(role,items){
 const rows='<ul class="record-links">'+items.map(([label,to,detail])=>'<li><a href="'+path(role,to)+'"><strong>'+label+'</strong>'+(detail?'<small>'+detail+'</small>':'')+'</a></li>').join('')+'</ul>';
 if(items.length<2)return rows;
 return '<div class="filterable-records"><label class="record-filter">ابحث في القائمة<input type="search" data-filter-records autocomplete="off" placeholder="اكتب الاسم أو رقم القسيمة"></label><p class="record-filter-status" role="status" hidden></p>'+rows+'</div>';
}
function summary(title,fields){
 const firstFigure=fields.findIndex(([,value])=>/^[١٢٣٤٥٦٧٨٩٠0-9]/.test(value));
 return '<section class="panel record-summary"><h2>'+title+'</h2><dl>'+fields.map(([key,value],index)=>{
  const percent=/^([٠-٩0-9]{1,3})[٪%]$/.exec(value);
  const completed=percent?Number(percent[1].replace(/[٠-٩]/g,digit=>'٠١٢٣٤٥٦٧٨٩'.indexOf(digit))):null;
  return '<div'+(index===(firstFigure<0?0:firstFigure)?' class="key-figure"':'')+'><dt>'+key+'</dt><dd>'+value+'</dd>'+
   (completed===null?'':'<progress class="progress-track" max="100" value="'+completed+'" aria-label="'+safe(key)+'"></progress>')+'</div>';
 }).join('')+'</dl></section>';
}
function task(label,kind='general',hint='يفتح نموذج المعاينة في القسم نفسه.'){
 return '<div class="action"><button class="quiet" type="button" data-task="'+kind+'" data-task-label="'+label+'">'+label+'</button>'+help(label,hint)+'</div>';
}
function nextButton(label,attribute,value,why){
 return '<div class="action"><button class="primary" type="button" '+attribute+'="'+value+'">'+label+'</button>'+help(label,why)+'</div>';
}
function taskPrimary(label,kind){
 return nextButton(label,'data-task',kind,'يفتح الخطوة التالية داخل الصفحة.');
}
function financeLine({attachment='',title='دفعة مرحلة تجريبية',plot='القسيمة ١٢',by='عمر تجريبي',date='٣ ديسمبر ٢٠٢٦',total='١٢٬٠٠٠٫٠٠٠',spent='٤٬٥٠٠٫٠٠٠',remaining='٧٬٥٠٠٫٠٠٠',due='١٬٢٥٠٫٠٠٠'}={}){
 return '<article class="finance-line"><h3>'+title+'</h3><p>'+plot+' · '+date+' · سجّلها '+by+'</p><dl>'+[['الإجمالي',total],['المنصرف',spent],['المتبقي',remaining],['المستحق',due]].map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+' د.ك</dd></div>').join('')+'</dl>'+attachment+'</article>';
}
const roleRecordRows=(role,list)=>list.map(rec=>[role==='manager'||role==='accountant'?rec.client:rec.plot,'record/'+rec.id,rec.reference+' · '+rec.phase]);
function managerQuick(role){
 return '<div class="quick org-quick">'+mainShortcuts.map(([label,key])=>key==='report'?'<a class="quiet" href="'+path(role,'record/surra')+'">'+label+'</a>':task(label,key)).join('')+'</div>';
}
function orgHome(role){
 const allowed=roleRecords[role].map(index=>records[index]);
 const current=allowed.filter(r=>r.id!=='rumaithiya'),finished=allowed.filter(r=>r.id==='rumaithiya');
 const clientList=role==='manager'||role==='accountant',listTitle=clientList?'العملاء':'المشاريع الجارية';
 const list=collapsed(listTitle,links(role,roleRecordRows(role,current))+(clientList?demoClients.map(name=>'<p>'+safe(name)+'</p>').join(''):''),'current',current.length===1?'سجل واحد':current.length===2?'سجلان':'');
 const rest=finished.length?collapsed('المشاريع المنتهية',links(role,roleRecordRows(role,finished)),'finished','التسليمات السابقة'):'';
 if(role==='manager')return studioHome(role);
 return {title:'حساب '+roles[role].name,desc:roles[role].person,primary:nextButton(clientList?'افتح قائمة العملاء':'افتح المشاريع الجارية','data-open','current','يفتح القائمة دون مغادرة الرئيسية.'),body:list+rest+(role==='subcontractor'?demoLink('early','تنبيه الدفعة المبكرة'):role==='accountant'?'<div class="quick">'+['bank','marks','outside','custody','partners','expense','due'].map(key=>demoLink(key,requestedFeatures[key][0])).join('')+'</div>':'')};
}
function orgRecord(role,rec,variant){
 const isEngineer=role==='engineer',isAccountant=role==='accountant';
 const completion=['نسبة الإنجاز',rec.completion.toLocaleString('ar-KW')+'٪'];
 const summaryFields=isEngineer?[['التقارير المنجزة','٣'],['المطلوب','تقرير أعمال التشطيب'],completion]:finance.includes(role)
  ?[['الإجمالي','١٢٬٠٠٠٫٠٠٠ د.ك'],['المتبقي','٧٬٥٠٠٫٠٠٠ د.ك'],['المستحق','١٬٢٥٠٫٠٠٠ د.ك']]:[['حالة المشروع',rec.phase],['القسيمة',rec.reference],completion];
 if(role==='client'){
  return {title:rec.plot,desc:rec.reference+' · '+rec.area,primary:nextButton('افتح المستندات','data-open','record-documents','يفتح ملفات مشروعك للتنزيل.'),
   body:summary('ملخص مشروعك',[['حالة المشروع',rec.phase],['المدفوع','٤٬٥٠٠٫٠٠٠ د.ك'],['المتبقي','٧٬٥٠٠٫٠٠٠ د.ك'],completion])+
   collapsed('تقارير المهندس','<p>تقرير أعمال الهيكل تجريبي · يوسف تجريبي</p><p>تقرير تقدم التشطيب تجريبي · يوسف تجريبي</p>','record-reports')+
   collapsed('دفعاتي','<p>المدفوع ٤٬٥٠٠٫٠٠٠ د.ك.</p><p>المتبقي ٧٬٥٠٠٫٠٠٠ د.ك.</p>','record-payments')+
   collapsed('مخططاتي وعقودي','<div class="quick">'+download('نزّل المخطط','surra-plans.pdf')+download('نزّل العقد','surra-contract.pdf')+'</div>','record-documents')+
   collapsed('إشعارات مشروعي','<p>أضيف تقرير تقدم التشطيب إلى المشروع.</p>'+demoLink('photo','أرسل تنبيهًا بصورة'),'record-alerts')};
 }
 const managerActions=role==='manager'?'<div class="quick org-quick">'+task('اكتب تقريرًا للمهندس','engineer-report')+task('اكتب ملاحظة للمحاسب','accountant-note')+'</div>':'';
 const shortcuts='<div class="quick org-quick">'+
  '<button class="quiet" type="button" data-open="record-reports">افتح التقارير</button>'+
  '<button class="quiet" type="button" data-open="record-drawings">افتح المخططات</button>'+
  '<button class="quiet" type="button" data-open="record-contracts">افتح العقود</button></div>';
 const fieldActions=isEngineer?'<div class="quick org-quick">'+task('اطلب دفعة مرحلة','stage-payment')+'</div>':role==='subcontractor'?'<div class="quick org-quick">'+task('اطلب مواد للمشروع','material-request')+task('أضف تقرير موقع','trade-report')+'</div>':'';
 const quick=shortcuts+managerActions+fieldActions+(isAccountant?'<div class="quick org-quick">'+task('سجّل مصروفًا للعميل','client-expense')+'</div>':'');
 const file=(item)=>uploadBox(role,rec.id+':'+item);
 const report=collapsed('التقارير','<p>تقرير أعمال الهيكل تجريبي · ٢ ديسمبر ٢٠٢٦</p>'+file('structure-report')+'<p>تقرير تقدم التشطيب تجريبي · ٣ ديسمبر ٢٠٢٦</p>'+file('finishing-report'),'record-reports');
 const drawings=collapsed('المخططات','<p>مخطط الدور الأرضي تجريبي · النسخة المعتمدة</p>'+file('plan'),'record-drawings');
 const info=collapsed('بيانات المشروع','<p>'+rec.reference+' · '+rec.area+' · '+rec.phase+'</p>'+file('info'),'record-info');
 const payments=finance.includes(role)||role==='manager'?collapsed(isAccountant?'الحسابات والدفعات':'الدفعات',financeLine({plot:rec.reference,attachment:file('payment')}),'record-payments'):'';
 const contracts=collapsed('العقود','<p>عقد '+rec.reference+' تجريبي · وثيقة معتمدة</p>'+file('contract'),'record-contracts');
 const localAlerts=collapsed('إشعارات المشروع','<p>موعد فحص أعمال '+rec.phase+' · '+rec.reference+'</p>','record-alerts');
 const photos=['engineer','accountant','manager'].includes(role)&&rec.id==='surra'?collapsed('صور العميل في القسيمة',imageRows(demoState.photos)||'<p>لم يصل تنبيه بصور في هذه الجلسة.</p>','record-photo'):'';
 const data=(isAccountant?info+payments+contracts+report+drawings:report+drawings+info+contracts+payments)+photos;
 return {title:(role==='manager'||isAccountant)?rec.client:rec.plot,desc:rec.reference+' · '+rec.area,
  primary:taskPrimary(mainTask[role],'record'),
  body:summary(isEngineer?'التقارير والمطلوب':isAccountant?'الحسابات':'ملخص المشروع',summaryFields)+quick+data+(isEngineer?demoLink('voice','حوّل تسجيلًا إلى تقرير'):'')+(role==='manager'?collapsed('عروض الأسعار',(demoOffers.has(rec.id)?'<p>'+safe(demoOffers.get(rec.id))+'</p>'+offerDownloads():'<p>لا توجد عروض محفوظة في هذه الجلسة.</p>')+file('offer'), 'record-offers')+collapsed('ملفات العميل',file('client-files'),'record-uploads'):'')+localAlerts,
  open:variant==='alerts'?'record-alerts':variant==='report'?'record-reports':undefined};
}
function orgSettings(role){
 const rows=options.map(f=>'<option value="'+f.id+'" '+(prefFont===f.id?'selected':'')+'>'+f.ar+' مع '+f.en+'</option>').join('');
 return {title:'الإعدادات',primary:nextButton('جرّب الخطوط','data-open','font-options','يفتح خيارات الخط للنص العربي والإنجليزي.'),
  body:'<div class="quick">'+demoLink('labels','حرّر اسم زر أو وصفه')+demoLink('assistant','افتح مساعد الاستخدام')+'</div>'+summary('المظهر',[['الوضع',prefTheme==='light'?'فاتح':'داكن'],['نقاط الشرح',prefHelp?'ظاهرة':'مخفية']])+
  collapsed('المظهر ونقاط الشرح','<div class="settings-controls"><label>المظهر<select id="theme-setting"><option value="dark"'+(prefTheme==='dark'?' selected':'')+'>داكن</option><option value="light"'+(prefTheme==='light'?' selected':'')+'>فاتح</option></select></label><label class="check"><input type="checkbox" id="help-setting" '+(prefHelp?'checked':'')+'> أظهر نقاط الشرح</label></div>','look')+
  collapsed('٣٠ خيارًا للخط','<div class="settings-controls"><label for="font-setting">اختر الخطين العربي والإنجليزي</label><select id="font-setting">'+rows+'</select></div><p class="font-sample">مشروع السرة تجريبي · الرصيد ١٬٢٥٠٫٠٠٠ د.ك<br><bdi dir="ltr" lang="en">Solid project · Sample balance 1,250.000</bdi></p>','font-options')
 };
}
function postedLines(role,direction){
 const label=direction==='in'?'إيرادات الشركة':'مصروفات الشركة';
 return demoMovements.filter(row=>row.direction===direction).map((row,index)=>financeLine({
  title:safe(row.text),attachment:uploadBox(role, 'company-entry:'+direction+':'+index),plot:label,total:row.amount,spent:direction==='out'?row.amount:'٠٫٠٠٠',remaining:'٠٫٠٠٠',due:'٠٫٠٠٠',
 })).join('');
}
function balanceFor(direction){
 const fils=demoMovements.filter(row=>row.direction===direction).reduce((sum,row)=>{
  const [major,fraction='']=row.amount.split('.');
  return sum+Number(major)*1000+Number(fraction.padEnd(3,'0'));
 },direction==='in'?2000000:750000);
 return (fils/1000).toLocaleString('ar-KW',{minimumFractionDigits:3,maximumFractionDigits:3})+' د.ك';
}
function accountingSection(role,view){
 const descriptor={expenses:['مصروفات الشركة','أضف حركة للشركة','الحركات المالية'],salaries:['الرواتب','افتح قائمة الرواتب','رواتب جميع الموظفين'],contractors:['مقاولو الباطن','افتح قائمة المقاولين','المقاولون والمشاريع'],suppliers:['الموردون','افتح قائمة الموردين','الموردون والقسائم']}[view];
 const [title,next,listTitle]=descriptor;
 const content={
  expenses:()=>collapsed('الوارد',financeLine({attachment:uploadBox(role,'company-in'),title:'دخل أعمال صيانة تجريبي',plot:'دخل الشركة العام',total:'٢٬٠٠٠٫٠٠٠',spent:'٠٫٠٠٠',remaining:'٢٬٠٠٠٫٠٠٠',due:'٠٫٠٠٠'})+postedLines(role,'in')+'<p>تظهر الحركة الواردة تلقائيًا ضمن إيرادات الشركة في مثال المعاينة.</p>')+
   collapsed('الصادر',financeLine({attachment:uploadBox(role,'company-out'),title:'إيجار المكتب تجريبي',plot:'مصروفات الشركة العامة',total:'٧٥٠٫٠٠٠',spent:'٧٥٠٫٠٠٠',remaining:'٠٫٠٠٠',due:'٠٫٠٠٠'})+postedLines(role,'out')+'<p>تظهر الحركة الصادرة تلقائيًا ضمن مصروفات الشركة في مثال المعاينة.</p>'),
  salaries:()=>[['سالم تجريبي','المدير'],['يوسف تجريبي','المهندس'],['عمر تجريبي','المحاسب'],['مريم تجريبي','المهندس']].map(([name,job],index)=>collapsed(name,financeLine({attachment:uploadBox(role,'salary-'+index),title:'راتب '+name,plot:'رواتب الشركة · '+job,total:'٩٠٠٫٠٠٠',spent:'٦٠٠٫٠٠٠',remaining:'٣٠٠٫٠٠٠',due:'٣٠٠٫٠٠٠'}),undefined,job)).join(''),
  contractors:()=>collapsed('مقاول تشطيبات تجريبي',collapsed('فيلا السرة تجريبي',financeLine({attachment:uploadBox(role,'contractor-surra'),title:'دفعة تشطيب تجريبية',plot:'القسيمة ١٢ · أعمال التشطيب'})+task('سجّل دفعة مقاول','contractor-payment')+'<p>تظهر الدفعة المسجلة ضمن المصروفات في المعاينة.</p>')+collapsed('منزل بيان تجريبي',financeLine({attachment:uploadBox(role,'contractor-bayan'),title:'دفعة الهيكل تجريبية',plot:'القسيمة ٢١ · الهيكل'}))),
  suppliers:()=>collapsed('مورد مواد تجريبي',financeLine({attachment:uploadBox(role,'supplier-surra'),title:'توريد إسمنت تجريبي',plot:'القسيمة ١٢ · إسمنت',total:'١٬٨٠٠٫٠٠٠',spent:'١٬٠٠٠٫٠٠٠',remaining:'٨٠٠٫٠٠٠',due:'٨٠٠٫٠٠٠'})+task('سجّل دفعة مورد','supplier-payment'))
 }[view]();
 return {title,primary:view==='expenses'?taskPrimary(next,'company-entry'):nextButton(next,'data-open','accounting-list','يفتح القائمة في القسم نفسه.'),body:summary('الحسابات',view==='expenses'?[['الوارد',balanceFor('in')],['الصادر',balanceFor('out')]]:[['الإجمالي','١٢٬٠٠٠٫٠٠٠ د.ك'],['المنصرف','٤٬٥٠٠٫٠٠٠ د.ك'],['المتبقي','٧٬٥٠٠٫٠٠٠ د.ك'],['المستحق','١٬٢٥٠٫٠٠٠ د.ك']])+collapsed(listTitle,content,'accounting-list')};
}
const byTarget={manager:'work',engineer:'reports',accountant:'expenses',supplier:'money',subcontractor:'money',client:'reports'};
function orgOther(role,view,variant){
 if(view==='settings')return orgSettings(role);
 if(view==='operations'){
  const blocks=[
   ['inventory','المشتريات والمخزون','طلب إسمنت للقسيمة ١٢ · رصيد المخزن ٤٠ كيسًا · مطلوب مراجعة','سجّل طلب شراء'],
   ['cheques','الشيكات والعهد','شيك توريد تجريبي · بانتظار التحصيل · عهدة مهندس الموقع ١٥٠٫٠٠٠ د.ك.','راجع الشيك أو العهدة'],
   ['handover','التسليم والضمان والصيانة','معاينة مدخل الفيلا · مطلوب قبل التسليم · متابعة ضمان تجريبية','سجّل ملاحظة تسليم'],
   ['leads','متابعة العملاء المحتملين','هند تجريبي · طلب تسعير · الموعد التالي ٤ ديسمبر','سجّل متابعة'],
   ['messages','رسائل الفريق','تقرير التشطيب · موجّه إلى يوسف تجريبي','اكتب رسالة داخلية'],
   ['private','حسابات المدير الخاصة','حساب متابعة تجريبي · وارد ٥٠٠٫٠٠٠ د.ك. · صادر ١٥٠٫٠٠٠ د.ك. · صافي ٣٥٠٫٠٠٠ د.ك.','سجّل حركة خاصة'],
  ];
  return {title:screens.operations,primary:nextButton('افتح قائمة التشغيل','data-open','inventory','يفتح المشتريات والمخزون.'),body:
   summary('متابعة التشغيل',[['طلب شراء','١'],['تسليم للمراجعة','١'],['متابعة عميل','١']])+
   blocks.map(([id,label,text,verb])=>collapsed(label,'<p>'+text+'</p>'+task(verb,id)+uploadBox(role,'operations:'+id),id)).join('')};
 }
 if(['expenses','salaries','contractors','suppliers'].includes(view))return accountingSection(role,view);
 if(view==='work'||view==='approvals'){
  const isQuote=view==='work';
  return {title:screens[view],primary:taskPrimary(isQuote?'جهّز عرض السعر':'راجع الموافقة',view),body:summary(isQuote?'طلبات الأسعار':'طلبات بانتظار القرار',[[isQuote?'طلبات جديدة':'مطلوب اعتمادها','١']])+
   collapsed(isQuote?'طلبات العملاء':'الموافقات المطلوبة','<p>'+(isQuote?'هند تجريبي · تجديد مدخل الفيلا':'دفعة أعمال التشطيب · القسيمة ١٢')+'</p>'+links(role,[['افتح ملف العميل','record/surra']])+(isQuote?demoGuestIntake():'')+uploadBox(role,'surra:'+view),'work-items')+(isQuote?collapsed('رفع ملفات العميل',uploadBox(role,'surra:client-files'),'quote-uploads'):'')};
 }
 if(view==='admin')return {title:'الإدارة',primary:action(path(role,'permissions'),'افتح الصلاحيات','يفتح قائمة الأشخاص وكل الصلاحيات.'),body:
  summary('الحسابات والإدارة',[['حسابات للاختبار',previewPeople.length.toLocaleString('ar-KW')]])+'<div class="quick">'+['switches','labels','clarification','partners','partner-grants','partner','assistant','confirm'].map(key=>demoLink(key,requestedFeatures[key][0])).join('')+'</div>'+collapsed('إدارة الحسابات',managerQuick(role)+links(role,[['متابعة التشغيل','operations']]),'manage-accounts')+collapsed('أقسام المحاسب',links(role,[['مصروفات الشركة','expenses'],['الرواتب','salaries'],['مقاولو الباطن','contractors'],['الموردون','suppliers']]),'accountant-views')+collapsed('النسخ والاستعادة','<p>النسخ والاستعادة بيد المدير. اختر نسخة، وافحص بصمتها، ثم جرّب الاستعادة في مجلد منفصل قبل اعتمادها في التشغيل. هذا مثال للمعاينة.</p>','backup-preview')};
 if(view==='permissions'){
  const account=/^\d+$/.test(variant||'')?previewPeople[Number(variant)]:null;
  const list=links(role,previewPeople.map(([name,job],index)=>[name,'permissions/'+index,job]));
  return {title:account?account.join(' · '):'الصلاحيات',primary:account?nextButton('راجع الصلاحيات','data-open','permission-list','يعرض صلاحيات هذا الحساب.'):nextButton('افتح قائمة الحسابات','data-open','people-list','اعرض الحسابات التجريبية واحدًا تلو الآخر.'),
   body:summary('إدارة الصلاحيات',[['الحسابات',previewPeople.length.toLocaleString('ar-KW')],['الصلاحيات المتاحة',previewPermissions.length.toLocaleString('ar-KW')]])+
    demoLink('bulk','امنح صلاحية حسب الفئة')+(account?collapsed('الصلاحيات المتاحة',permissionsScreen(variant),'permission-list'):task('أضف حسابًا','staff')+collapsed('الأشخاص',list,'people-list'))+
    collapsed('صلاحيات المحاسب بالترتيب',links(role,[['عملاء المحاسب','home'],['مصروفات الشركة','expenses'],['الرواتب','salaries'],['مقاولو الباطن','contractors'],['الموردون','suppliers']])+
     '<ol class="accounting-grants">'+previewPermissions.filter(([,defaults])=>defaults[2]).map(([label])=>'<li>'+label+'</li>').join('')+'</ol>','accounting-list')};
 }
 if(role==='client'){
  const target=view==='money'?'record/surra/payments':view==='reports'?'record/surra/report':'record/surra/alerts';
  return {title:screens[view],primary:action(path(role,target),'افتح مشروعي','يفتح القسم المناسب في مشروعك.'),
   body:summary('مشروعك',[['المشروع',records[0].plot],...(view==='money'?[['المدفوع','٤٬٥٠٠٫٠٠٠ د.ك'],['المتبقي','٧٬٥٠٠٫٠٠٠ د.ك']]:[])])+
    collapsed(screens[view],links(role,[[records[0].reference,target]]),'own-section')};
 }
 const row=records[roleRecords[role][0]];
 const item={
  reports:['التقارير حسب المشروع','تقرير أعمال الموقع تجريبي','أحدث تقرير · '+row.reference],
  notifications:['الإشعارات الأخيرة','موعد فحص التشطيب','إشعار مشروع · '+row.reference],
  money:['الحركات حسب المشروع','دفعات المشروع',row.reference],
  tasks:['المهام حسب المشروع','أكمل تقرير التشطيب تجريبي','مطلوب هذا الأسبوع']
 }[view];
 return {title:screens[view],primary:nextButton('افتح '+item[0],'data-open','section-list','يفتح القائمة داخل هذا القسم.'),body:
  summary(screens[view],[['المشروع',row.reference],[view==='money'?'المستحق':'السجلات الجديدة',view==='money'?'١٬٢٥٠٫٠٠٠ د.ك':'١']])+
  collapsed(item[0],(view==='money'?financeLine({plot:row.reference}):'')+
   links(role,[[item[1],'record/'+row.id+(view==='reports'?'/report':view==='notifications'?'/alerts':''),item[2]]])+(view==='notifications'?'':uploadBox(role,row.id+':'+view)),'section-list')};
}
function orgNav(role,view){
 return '<nav class="bank-nav" aria-label="القائمة الرئيسية">'+(role==='manager'?studioNav:roleNavigation[role]).filter(link=>!demoState.disabled.has(link)).map(link=>'<a href="'+path(role,link)+'"'+(link===(view==='record'?'home':view)?' aria-current="page"':'')+'>'+pict(({expenses:'money',contractors:'projects',suppliers:'clients',salaries:'money',tasks:'work',approvals:'work',settings:'admin'})[link]||link)+(role==='manager'&&studioNames[link]||screens[link])+'</a>').join('')+'</nav>';
}
function flowPanel(role,group,primary){
 if(!group)return null;
 const {kind,label,step,text,amount,attached,direction}=group;
 if(step==='done')return {primary:nextButton('ارجع إلى القسم','data-flow','reset','يغلق نتيجة المعاينة.'),body:'<section class="panel flow-panel"><h2>نتيجة المعاينة</h2><p role="status">اكتملت المحاكاة. التغيير في هذه المعاينة فقط.</p></section>'};
 if(step==='review')return {primary:nextButton('حاكِ '+(kind==='work'?'إرسال العرض':kind==='approvals'?'اعتماد الدفعة':'التسجيل'),'data-flow','done','يعرض النتيجة التجريبية.'),body:'<section class="panel flow-panel"><h2>راجع البيانات</h2><p>'+safe(text)+(amount?' · '+safe(amount)+' د.ك':'')+'</p>'+(attached?'<p>أُضيف مرفق محلي للمعاينة.</p>':'')+(kind==='work'?'<p>نموذج عرض سعر تجريبي. الإرسال الفعلي يمر بموافقة المدير افتراضيًا.</p>'+offerDownloads():'')+'<button class="quiet" type="button" data-flow="edit">عدّل البيانات</button></section>'};
 const numeric=finance.includes(role)||kind==='approvals'||kind==='work';
 const submission='<div class="action"><button class="primary" type="submit" form="org-form">راجع البيانات</button>'+help('راجع البيانات','يعرض البيانات قبل المحاكاة.')+'</div>';
 return {primary:submission,body:'<section class="panel flow-panel"><h2>'+label+'</h2><form class="journey-form" id="org-form"><label>البيان<input name="text" value="'+safe(text||taskDescriptions[role])+'" maxlength="100" required></label>'+
  (numeric?'<label>المبلغ بالدينار الكويتي<input name="amount" value="'+safe(amount||'1250.000')+'" type="number" min="0.001" step="0.001" max="99999.999" required></label>':'')+
  (kind==='company-entry'?'<label>نوع الحركة<select name="direction"><option value="in"'+(direction==='in'?' selected':'')+'>وارد</option><option value="out"'+(direction==='out'?' selected':'')+'>صادر</option></select></label>':'')+
  '<label>المرفق التجريبي'+help('المرفق','يبقى الملف على جهازك.')+'<span class="file-caption">اختر ملفًا</span><input class="journey-file" name="file" type="file"></label></form></section>'};
}
const allowedScreen=(role,view)=>['home','record','notifications','settings','reports'].includes(view)||roleNavigation[role].includes(view)||
 role==='manager'&&['permissions','expenses','salaries','contractors','suppliers','operations',...studioNav,'search'].includes(view);
function orgRoute(role,requested,variant,detail){
 if(['project','customer','task','review','done','plot-alerts','plot-report'].includes(requested))return ['record','surra',requested==='plot-alerts'?'alerts':requested==='plot-report'?'report':variant];
 if((role!=='manager'&&requested==='projects')||requested==='clients')return ['home'];
 if(['quote','pdf','delivery'].includes(requested))return ['work'];
 if(requested==='work'&&role!=='manager')return [byTarget[role]];
 return [allowedScreen(role,requested)?requested:'home',variant,detail];
}
function orgScreen(role,view,variant,detail){
 const permitted=roleRecords[role].map(index=>records[index]);
 const rec=permitted.find(row=>row.id===variant)||permitted[0];
 const data=view==='home'?orgHome(role):view==='record'?orgRecord(role,rec,detail):(role==='manager'&&studioPage(role,view))||orgOther(role,view,variant);
 if(demoState.disabled.has(view))return '<main id="main" class="bank-main organized"><h1>القسم موقوف</h1><p>أوقف المدير هذا القسم في جلسة المعاينة.</p>'+action(path(role,'home'),'ارجع إلى الرئيسية','يعود إلى الأقسام المتاحة.')+'</main>'+orgNav(role,view);
 const flow=flowPanel(role,stageForm);
 return '<main id="main" class="bank-main organized studio-workspace'+(view==='home'?' studio-home':'')+'"><div class="page-head"><div><h1>'+data.title+'</h1>'+(data.desc?'<p>'+data.desc+'</p>':'')+'</div>'+(flow?.primary||data.primary||'<div class="studio-head-actions"><a class="quiet" href="'+path(role,'search')+'">بحث</a><a class="quiet" href="'+path(role,'notifications')+'">'+bell+'<span class="sr-only">التنبيهات</span></a></div>')+'</div>'+
  (flow?.body||'')+data.body+'<p class="notice screen-help">معاينة تصميم · بيانات تجريبية</p></main>'+orgNav(role,view);
}
function orgPrefs(){
 const index=options[prefFont]?prefFont:0;
 doc.dataset.font=String(index);
 doc.dataset.help=prefHelp?'yes':'no';
 doc.dataset.theme=prefTheme;
}
function focusOpen(id){
 const group=document.getElementById(id);
 if(!group)return;
 group.open=true;
 group.querySelector('summary').focus();
}
function filterText(text) {
 return text.normalize('NFKD').replace(/\p{M}/gu,'').replace(/[٠-٩]/g,digit=>'٠١٢٣٤٥٦٧٨٩'.indexOf(digit)).toLowerCase().trim();
}
document.addEventListener('input',event=>{
 if(!event.target.matches('[data-filter-records]'))return;
 const container=event.target.closest('.filterable-records'), value=filterText(event.target.value);
 const items=[...container.querySelectorAll('.record-links > li')];
 for(const item of items) item.hidden=!filterText(item.textContent).includes(value);
 const count=items.filter(item=>!item.hidden).length, status=container.querySelector('[role=status]');
 status.hidden=!value;
 status.textContent=count?'النتائج الظاهرة '+count.toLocaleString('ar-KW'):'لا توجد نتائج. جرّب اسمًا أو رقمًا آخر.';
});
document.addEventListener('change',event=>{
 const node=event.target;
 if(node.id==='font-setting'){prefFont=Number(node.value);localStorage.setItem('solid-demo-font',String(prefFont));orgPrefs();}
 if(node.id==='help-setting'){prefHelp=node.checked;localStorage.setItem('solid-demo-help',prefHelp?'yes':'no');orgPrefs();}
 if(node.id==='theme-setting'){prefTheme=node.value;localStorage.setItem('solid-demo-theme',prefTheme);orgPrefs();syncTheme();}
 if(node.hasAttribute('data-item-upload')){
  const area=node.closest('[data-file-item]'),key=area.dataset.fileItem;
  if(!key.startsWith(root.dataset.role+':')||root.dataset.role==='client')return;
  const entries=demoUploads.get(key)||[];
  for(const file of node.files)entries.push({name:file.name,url:URL.createObjectURL(file)});
  demoUploads.set(key,entries);
  area.querySelector('.file-entries').innerHTML=uploadedFiles(key);
  node.value='';
  return;
 }
 if(node.classList.contains('journey-file'))node.previousElementSibling.textContent=node.files.length?'تم اختيار ملف':'اختر ملفًا';
});
document.addEventListener('click',event=>{
 const remove=event.target.closest('[data-remove-file]');
 if(remove){
  const area=remove.closest('[data-file-item]'), key=area.dataset.fileItem;
  const entries=demoUploads.get(key);
  if(!key.startsWith(root.dataset.role+':')||!entries)return;
  const [file]=entries.splice(Number(remove.dataset.removeFile),1);
  if(file)URL.revokeObjectURL(file.url);
  area.querySelector('.file-entries').innerHTML=uploadedFiles(key);
  area.querySelector('input').focus();
  return;
 }
 const open=event.target.closest('[data-open]');if(open){focusOpen(open.dataset.open);return;}
 const task=event.target.closest('[data-task]');
 if(task){stageForm={kind:task.dataset.task,label:task.dataset.taskLabel||task.textContent.trim(),step:'edit'};render(true);return;}
 const flow=event.target.closest('[data-flow]');
 if(flow&&stageForm){
  if(flow.dataset.flow==='reset')stageForm=null;
  else {
   stageForm.step=flow.dataset.flow;
   if(stageForm.step==='done'){
    const {kind,text,amount,direction}=stageForm;
    if(kind==='company-entry'||['contractor-payment','supplier-payment','client-expense'].includes(kind)){
     demoMovements.push({text,amount,direction:direction||'out'});
    }
    if(kind==='work')demoOffers.set('surra',text);
    if(kind==='site-report'&&root.dataset.role==='manager')studioReports.unshift({project:'surra',title:text,period:'يومي',status:'بانتظار الاعتماد'});
    if(kind==='staff'||kind==='client-account'){
     previewPeople.push([text.endsWith('تجريبي')?text:text+' تجريبي',kind==='staff'?'موظف':'العميل']);
     previewGrants.push(previewPermissions.map(()=>false));
    }
    if(kind==='add-client')demoClients.push(text.endsWith('تجريبي')?text:text+' تجريبي');
   }
  }
  render(true);
 }
});
document.addEventListener('submit',event=>{
 if(event.target.id!=='org-form'||!stageForm)return;
 event.preventDefault();
 const form=new FormData(event.target);
 Object.assign(stageForm,{step:'review',text:form.get('text'),amount:form.get('amount'),attached:Boolean(form.get('file')?.name)||stageForm.attached,direction:form.get('direction')});
 render(true);
});
