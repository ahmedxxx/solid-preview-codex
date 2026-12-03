'use strict';
const requestedFeatures={
 "manager-actions":["إجراءات المدير","الإدارة"],
 execution:['طريقة تنفيذ المشروع','المواصفة ١'],bulk:['منح دفعي حسب الفئة','الصلاحيات'],
 switches:['إيقاف الأقسام وإعادتها','الإدارة'],labels:['تحرير الأزرار والأوصاف','الإعدادات'],
 clarification:['طلب توضيح مع صور','مراجعة الواجهة'],early:['تنبيه طلب مبكر','مقاول الباطن'],
 bank:['كشف البنك','المحاسبة'],marks:['علامات دفعات المقاول','المحاسبة والمراجعة'],
 photo:['إشعار العميل بصورة','القسيمة ١٢'],outside:['دفعة خارج العقد','المحاسبة والمراجعة'],
 custody:['عهدة نقدية باسم موظف','المحاسبة'],partners:['الشركاء والتفويض','الإدارة والمحاسبة'],
 expense:['تقارير المصروفات','المحاسبة'],periods:['تجميعات التقارير','التقارير'],
 due:['دفعات مستحقة عند العملاء','المحاسبة'],partner:['واجهة الشريك','الصلاحيات الفردية'],
 'partner-grants':['منح حساب الشريك','الإدارة'],
 assistant:['مساعد الاستخدام والأرقام','المساعدة'],voice:['تقرير المهندس من تسجيل','تقارير الموقع'],
 confirm:['تأكيد إجراء المساعد','الإدارة']
};
const demoState={
 disabled:new Set(), grants:{reports:true,finance:false,approvals:false}, bulkLog:[], marks:{accountant:false,manager:false},
 photos:[], clarifications:[], custody:[], partners:[], authorized:false, drafts:[], statement:[
  {label:'دفعة عقد مدخلة مرة واحدة',source:'إيصال تجريبي ١٢',fils:250000,way:'in'},
  {label:'دفعة مواد مدخلة مرة واحدة',source:'مستند تجريبي ٥',fils:70000,way:'out'}
 ], report:'', answer:'', proposal:null, log:''
};
const card=(name,body)=>'<section class="panel flow-panel"><h2>'+name+'</h2>'+body+'</section>';
const input=(label,key,extra='')=>'<label>'+label+'<input name="'+key+'" '+extra+' required></label>';
const select=(label,key,values)=>'<label>'+label+'<select name="'+key+'">'+values.map(([value,text])=>'<option value="'+value+'">'+text+'</option>').join('')+'</select></label>';
const mainSubmit=(id,label)=>'<button class="primary" form="'+id+'" type="submit">'+label+'</button>';
const quietSubmit=(label)=>'<button class="quiet" type="submit">'+label+'</button>';
const form=(id,body)=>'<form data-requested-form id="'+id+'" class="journey-form">'+body+'</form>';
const demoLink=(key,label)=>'<a class="quiet" href="#/demo/'+key+'">'+label+'</a>';
const amountEntry=()=>input('المبلغ بالدينار الكويتي','amount','type="number" min="0.001" max="99999.999" step="0.001" value="25.000"');
const toFils=value=>{const [whole,decimal='']=String(value).split('.');return Number(whole)*1000+Number(decimal.padEnd(3,'0'));};
const kd=fils=>(fils/1000).toLocaleString('ar-KW',{minimumFractionDigits:3,maximumFractionDigits:3})+' د.ك';
const demoFile=(label,name,accept)=>'<label class="demo-upload">'+label+'<span class="file-caption">اختر ملفًا</span><input type="file" class="journey-file" name="'+name+'" accept="'+accept+'"></label>';
const listText=items=>items.length?'<ul>'+items.map(item=>'<li>'+safe(item)+'</li>').join('')+'</ul>':'<p>لا توجد سجلات مضافة في هذه الجلسة.</p>';
const viewAs=(role,feature,label)=>'<a class="quiet" href="'+path(role,'record/surra/'+feature)+'">'+label+'</a>';
const periodOptions=[['day','يومي'],['week','أسبوعي'],['month','شهري'],['year','سنوي']];
const labelEdits=new Map();
const labelCatalog=new Map();
let editingButton=false;
let lastEditableRoute='#/role/manager/home';

function writeDemoFile(name,bytes,mime){
 const url=URL.createObjectURL(new Blob([bytes],{type:mime}));const a=document.createElement('a');
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function imageRows(items){
 return items.map(({text,name,url})=>'<figure class="demo-photo"><img src="'+url+'" alt="'+safe(name)+'"><figcaption>'+safe(text)+' · '+safe(name)+'</figcaption></figure>').join('');
}
function reportFilters(){
 return select('الفترة','period',periodOptions)+input('الشخص','person','value="عمر تجريبي"')+input('القسيمة','plot','value="القسيمة ١٢"')+input('العميل','client','value="هند تجريبي"')+input('المقاول','contractor','value="مقاول تشطيبات تجريبي"');
}
function demoPage(key){
 const d=demoState;
 const [title,context]=requestedFeatures[key];
 let body='',next=action('#/checklist','ارجع إلى قائمة التحقق','يعرض بنود المواصفات وأدلتها.');
 switch(key){
 case 'manager-actions':
  body=card('سجّل في حسابات العمل', '<p>تظهر السجلات باسم المدير في هذه الجلسة التجريبية.</p>'+
    form('manager-actions',select('الإجراء','kind',[
      ['receipt','سجّل دفعة عميل'],['expense','سجّل مصروفًا'],['paid','سجّل ما أخذه المقاول'],['due','سجّل مستحقات المقاول وخصوماته']
    ])+select('السجل','record',[['client','هند تجريبي · القسيمة ١٢'],['contractor','مقاول التشطيبات تجريبي · القسيمة ١٢']])+amountEntry()+input('البيان','note','maxlength="100"')))+
    card('سجل إجراءات المدير',listText(d.managerActions||[]));
  next=mainSubmit('manager-actions','سجّل الإجراء التجريبي');
  break;
 case 'execution':
  body=card('من الاستفسار إلى التسليم','<ol class="execution-steps">'+[
   ['طلب العميل','#/guest-request','استلام المطلوب والمخططات'],['التسعير','#/role/manager/work','مراجعة العرض وإرساله'],['التعاقد','#/role/manager/record/surra','حفظ العقد وإسناد القسيمة'],['التنفيذ','#/role/engineer/record/surra','التقارير والرسومات والمرحلة'],['الحسابات','#/demo/bank','اعتماد الدفعات ومراجعة الأثر'],['التسليم','#/role/client/record/surra','مراجعة المستندات والمدفوع والمتبقي']
  ].map(([label,href,detail])=>'<li><a href="'+href+'">'+label+'</a><p>'+detail+'</p></li>').join('')+'</ol>');
  next=action('#/guest-request','ابدأ بطلب تجريبي','يفتح طلبًا دون تسجيل.');
  break;
 case 'bulk':
  next=mainSubmit('bulk','طبّق المنح على الفئة');
  body=card('اختر الفئة والصلاحية',form('bulk',select('فئة الحساب','category',[['المهندس','المهندسون'],['المحاسب','المحاسبون'],['المورد','الموردون']])+select('الصلاحية','permission',[[0,previewPermissions[0][0]],[1,previewPermissions[1][0]]])+select('الإجراء','grant',[['grant','امنح'],['remove','اسحب']])))+
   card('السجل لكل شخص',listText(d.bulkLog));
  break;
 case 'switches':
  body=card('حالة الأقسام','<p>تختفي الروابط ويظهر إشعار إيقاف عند فتح مسار القسم مباشرة.</p>'+form('switches',['reports','work','expenses'].map(section=>'<label class="feature-check"><input type="checkbox" name="'+section+'" '+(d.disabled.has(section)?'':'checked')+'> '+screens[section]+'</label>').join('')));
  next=mainSubmit('switches','احفظ حالة الأقسام');break;
 case 'labels':
  body=card('اختر عنصرًا من أي شاشة','<p>افتح شاشة ثم اختر زرًا منها. يحفظ المحرر الاسم والوصف لهذا العنصر في المعاينة.</p>'+form('label-start',select('الشاشة','route',[[lastEditableRoute,'آخر شاشة مفتوحة'],['#/role/manager/home','رئيسية المدير'],['#/role/engineer/record/surra','قسيمة المهندس'],['#/role/accountant/expenses','مصروفات الشركة'],['#/role/client/record/surra','مشروع العميل'],['#/demo/partner','واجهة الشريك']].filter(([href],i,rows)=>rows.findIndex(row=>row[0]===href)===i))));
  next=mainSubmit('label-start','اختر الزر من الشاشة');break;
 case 'clarification':
  body=card('أرسل ملاحظة مرئية',form('clarification',input('ما المطلوب توضيحه؟','note','maxlength="160"')+demoFile('صورة توضيحية','image','image/*')))+card('الصور في الجلسة',imageRows(d.clarifications)||'<p>لم تُضف صورة بعد.</p>');
  next=mainSubmit('clarification','أضف طلب التوضيح');break;
 case 'early':
  body=card('تنبيه صرف مبكر','<p role="alert">طلب مقاول التشطيبات الصرف في ٣ ديسمبر. موعد الدفعة ١٠ ديسمبر، والدفعة المقابلة من العميل غير مستلمة.</p><p>القسيمة ١٢ · المطلوب '+kd(125000)+' · القرار بيد المدير.</p>'+demoLink('outside','راجع الدفعة'));
  next=action(path('manager','approvals'),'افتح الموافقات','يستعرض المدير طلبات الصرف.');break;
 case 'bank':{
  const incoming=d.statement.filter(row=>row.way==='in').reduce((n,row)=>n+row.fils,0),outgoing=d.statement.filter(row=>row.way==='out').reduce((n,row)=>n+row.fils,0);
  body=summary('الحساب البنكي التجريبي',[['الرصيد',kd(incoming-outgoing)],['الوارد',kd(incoming)],['الصادر',kd(outgoing)]])+card('مصدر الحركة مرة واحدة','<ul>'+d.statement.map(row=>'<li>'+safe(row.label)+' · '+safe(row.source)+' · '+(row.way==='in'?'وارد':'صادر')+' '+kd(row.fils)+'</li>').join('')+'</ul>')+
   card('حركة مستقلة',form('bank',input('مرجع مستقل','source','maxlength="50"')+amountEntry()+select('الاتجاه','way',[['in','وارد'],['out','صادر']])));
  next=mainSubmit('bank','أضف حركة مستقلة');break;
 }
 case 'marks':
  body=card('دفعة تشطيب · القسيمة ١٢','<p>دفعة تجريبية '+kd(125000)+' · عمر تجريبي / سالم تجريبي</p>'+
    form('marks',select('العرض','actor',[['accountant','المحاسب'],['manager','المدير']])+select('العلامة','mark',[['yes','علّم الدفعة'],['no','أزل العلامة']]))+
    '<p>علامة المحاسب: '+(d.marks.accountant?'مسجلة':'غير مسجلة')+' · علامة المدير: '+(d.marks.manager?'مراجَعة':'بانتظار المراجعة')+'</p>');
  next=mainSubmit('marks','احفظ العلامة');break;
 case 'photo':
  body=card('ملاحظة العميل عن القسيمة ١٢',form('photo',input('الوصف','note','maxlength="160"')+demoFile('صورة الموقع','image','image/*')))+card('من يراها داخل القسيمة؟','<div class="quick">'+viewAs('engineer','photo','المهندس')+viewAs('accountant','photo','المحاسب')+viewAs('manager','photo','المدير')+'</div>');
  next=mainSubmit('photo','أرسل تنبيهًا تجريبيًا');break;
 case 'outside':
  body=card('دفعة خارج العقد',form('outside',select('الطرف','party',[['supplier','مورد مواد تجريبي'],['contractor','مقاول تشطيبات تجريبي']])+input('سبب الدفع','note','maxlength="160"')+amountEntry()))+
   card('قائمة مراجعة المدير',d.drafts.length?d.drafts.map((row,i)=>'<p>'+safe(row.note)+' · '+(row.party==='supplier'?'المورد':'مقاول الباطن')+' · '+kd(row.fils)+' · '+(row.approved?'اعتمد في المعاينة':'بانتظار المراجعة <button class="quiet" data-review-outside="'+i+'">اعتمد في المعاينة</button>')+'</p>').join(''):'<p>لا توجد دفعات مضافة بعد.</p>');
  next=mainSubmit('outside','أرسل للمراجعة');break;
 case 'custody':
  body=card('فتح عهدة نقدية',form('custody',select('الموظف','employee',[['يوسف تجريبي','يوسف تجريبي'],['مريم تجريبي','مريم تجريبي']])+amountEntry()))+card('العهد المسجلة',listText(d.custody));
  next=mainSubmit('custody','افتح عهدة تجريبية');break;
 case 'partners':
  body=card('المدير · أضف شريكًا دون دخول',form('partners',input('اسم الشريك','partner','maxlength="70"')))+card('التفويض للمحاسب','<p>'+(d.authorized?'التفويض نشط':'التفويض موقوف')+'</p><button class="quiet" data-partner-auth>'+ (d.authorized?'اسحب التفويض':'فوّض المحاسب')+'</button>'+
   (d.authorized&&d.partners.length?form('partner-spend',select('الشريك','index',d.partners.map((p,i)=>[i,p.name]))+amountEntry()+quietSubmit('سجّل الصرف')):'<p>يتاح التسجيل عند وجود شريك وتفويض.</p>')+
   listText(d.partners.map(p=>p.name+' · سجل دون دخول · مصروف '+kd(p.spent))));
  next=mainSubmit('partners','أضف شريكًا');break;
 case 'expense':
  body=card('صفِّ تقرير المصروفات',form('expense',reportFilters()))+card('نتيجة التصفية',d.report?'<p>'+safe(d.report)+'</p><p>مصروف تشطيب تجريبي · '+kd(125000)+'</p>':'<p>اختر عوامل التصفية ثم اعرض التقرير.</p>')+
   '<button class="quiet" data-month-export>صدّر عينة الشهر</button>';
  next=mainSubmit('expense','اعرض التقرير');break;
 case 'periods':
  body=card('التجميع حسب الفترة',periodOptions.map(([id,label],i)=>collapsed(label,'<p>إجمالي مصروفات عينة الفترة '+kd((i+1)*125000)+'</p>','period-'+id)).join(''));
  next=nextButton('افتح التجميع الشهري','data-open','period-month','يعرض عينة تجميع الشهر.');break;
 case 'due':
  body=summary(title,[['هند تجريبي',kd(125000)],['ليلى تجريبي',kd(90000)]])+card('الاستحقاقات','<p>هند · القسيمة ١٢ · ١٠ ديسمبر</p><p>ليلى · القسيمة ٢١ · ٢٢ ديسمبر</p>');
  next=action(path('accountant','record/surra'),'افتح حساب العميل','يعرض الدفعات في ملف العميل.');break;
 case 'partner':{
  const grants=Object.entries(d.grants).filter(([,value])=>value);
  body=summary('حساب الشريك · نورة تجريبي',[['الأقسام الممنوحة',grants.length.toLocaleString('ar-KW')]])+
   card('الأقسام المتاحة',grants.length?grants.map(([type])=>'<p data-granted="'+type+'">'+({reports:demoLink('periods','التقارير'),finance:demoLink('bank','كشف البنك'),approvals:'موافقات للقراءة في المعاينة'})[type]+'</p>').join(''):'<p>لا توجد أقسام ممنوحة لهذا الحساب.</p>');
  break;
 }
 case 'partner-grants':
  body=card('المدير · المنح الخاصة بحساب نورة',form('partner-grants',Object.entries(d.grants).map(([key,value])=>'<label class="feature-check"><input type="checkbox" name="'+key+'" '+(value?'checked':'')+'> '+({reports:'التقارير',finance:'المالية',approvals:'الموافقات'})[key]+'</label>').join('')))+demoLink('partner','افتح شاشة الشريك');
  next=mainSubmit('partner-grants','احفظ منح المدير في المعاينة');break;
 case 'assistant':
  body=card('اختر كيف تساعدك المعاينة',form('assistant',select('صلاحيات المثال','scope',[['manager','مدير · يرى المالية'],['engineer','مهندس · دون المالية']])+select('السؤال','question',[['usage','كيف أفتح تقرير القسيمة؟'],['money','ما الرقم الذي يثبته كشف البنك؟']]))+
   '<p>إجابات تجريبية جاهزة مع روابط الدليل المتاح.</p>')+(d.answer?card('الإجابة',d.answer):'');
  next=mainSubmit('assistant','اعرض جوابًا');break;
 case 'voice':
  body=card('حضّر التقرير',form('voice',select('طريقة الإدخال','mode',[['recording','من تسجيل مرفق'],['manual','أدخل التقرير يدويًا']])+demoFile('تسجيل المهندس','recording','audio/*')+input('ملاحظات التقرير اليدوي','note','maxlength="160" placeholder="مثال تجريبي"').replace(' required','')))+
    (d.voice?card('نموذج تقرير سوليد',logo('ar','arabic-logo')+'<p>القسيمة ١٢ · يوسف تجريبي</p><p>'+safe(d.voice)+'</p><p>يُستخدم نص تجريبي للتسجيل في هذه المعاينة.</p>'):'');
  next=mainSubmit('voice','اعرض التقرير');break;
 case 'confirm':
  body=card('اقترح تغييرًا',form('proposal',select('الإجراء','operation',[['section','أوقف قسم التقارير'],['permission','امنح الشريك حق عرض المالية']])))+
   (d.proposal?card('مراجعة الاقتراح قبل التنفيذ','<p>'+(d.proposal==='section'?'سيُوقف قسم التقارير.':'ستظهر المالية للشريك التجريبي.')+'</p><button class="quiet" data-confirm-demo="yes">أؤكد تنفيذ التغيير التجريبي</button> <button class="quiet" data-confirm-demo="no">ألغِ الاقتراح</button>'):'')+
   (d.log?'<p role="status">'+d.log+'</p>':'');
  next=mainSubmit('proposal','اعرض الاقتراح');break;
 }
 return '<main id="main" class="entry requested"><div class="page-head"><div><h1>'+title+'</h1><p>'+context+' · بيانات تجريبية</p></div>'+next+'</div>'+body+'<p class="note"><a href="#/checklist">قائمة التحقق</a></p></main>';
}
function putDemoPhoto(formData,items){
 const file=formData.get('image');
 if(!file?.size||!file.type.startsWith('image/'))throw Error('اختر صورة لإرفاقها.');
 items.push({text:String(formData.get('note')),name:file.name,url:URL.createObjectURL(file)});
}
function requestedSubmit(id,v){
 const d=demoState;
 switch(id){
 case 'bulk':{
  const grant=v.grant==='grant';
  previewPeople.forEach(([name,role],i)=>{
   if(role!==v.category)return;
   previewGrants[i][Number(v.permission)]=grant;
   d.bulkLog.push(name+' · '+previewPermissions[Number(v.permission)][0]+' · '+(grant?'ممنوحة':'مسحوبة'));
  });
  break;
 }
 case 'switches':
  ['reports','work','expenses'].forEach(key=>v[key]?d.disabled.delete(key):d.disabled.add(key));break;
 case 'label-start':
  editingButton=true;
  if(location.hash===v.route)render();
  else location.hash=v.route;
  return false;
 case 'clarification':putDemoPhoto(v.data,d.clarifications);break;
 case 'photo':putDemoPhoto(v.data,d.photos);break;
 case 'bank':
  if(d.statement.some(row=>row.source===v.source.trim()))throw Error('هذا المرجع مسجل مسبقًا.');
  d.statement.push({label:'حركة مستقلة',source:v.source.trim(),fils:toFils(v.amount),way:v.way});break;
 case 'manager-actions':{
  const actionLabels={receipt:'دفعة عميل',expense:'مصروف',paid:'دفعة مقاول',due:'مستحق مقاول بانتظار المراجعة'};
  const requiresContractor=['paid','due'].includes(v.kind);
  if(v.kind!=='expense' && (v.record==='contractor')!==requiresContractor)throw Error('اختر السجل المناسب لهذا الإجراء.');
  (d.managerActions??=[]).push(actionLabels[v.kind]+' · '+kd(toFils(v.amount))+' · '+v.note.trim()+' · سجّلها المدير');
  break;
 }
 case 'marks':d.marks[v.actor]=v.mark==='yes';break;
 case 'outside':d.drafts.push({party:v.party,note:v.note,fils:toFils(v.amount),approved:false});break;
 case 'custody':d.custody.push(v.employee+' · '+kd(toFils(v.amount)));break;
 case 'partners':d.partners.push({name:v.partner.endsWith('تجريبي')?v.partner:v.partner+' تجريبي',spent:0});break;
 case 'partner-spend':
  if(!d.authorized||!d.partners[v.index])throw Error('يلزم تفويض المدير.');
  d.partners[v.index].spent+=toFils(v.amount);break;
 case 'partner-grants':Object.keys(d.grants).forEach(key=>d.grants[key]=Boolean(v[key]));break;
 case 'expense':
  d.report=[periodOptions.find(([key])=>key===v.period)[1],v.person,v.plot,v.client,v.contractor].join(' · ');break;
 case 'assistant':
  d.answer=v.question==='usage'?'<p>افتح القسيمة ثم قائمة التقارير.</p>'+viewAs('engineer','report','اذهب إلى تقرير القسيمة'):
    v.scope==='manager'?'<p>الحركة الواردة المثبتة في عينة كشف البنك '+kd(250000)+'.</p>'+demoLink('bank','افتح دليل كشف البنك'):'<p>صلاحية هذا الحساب لا تعرض أرقام المالية.</p>';
  break;
 case 'voice':
  if(v.mode==='recording'&&!v.recording?.size)throw Error('أرفق تسجيلًا تجريبيًا أولًا.');
  if(v.mode==='manual'&&!v.note.trim())throw Error('اكتب ملاحظات التقرير أولًا.');
  d.voice=v.mode==='manual'?v.note:'التسجيل المرفق: '+v.recording.name+' · ملخص تجريبي: اكتملت معاينة أعمال التشطيب.';
  break;
 case 'proposal':d.proposal=v.operation;d.log='';break;
 case 'label-save':{
  const target=labelCatalog.get(v.target);
  if(target)labelEdits.set(v.target,{label:v.label,description:v.description});
  editingButton=false;break;
 }
 }
 return true;
}
document.addEventListener('submit',event=>{
 const node=event.target.closest('[data-requested-form]');
 if(!node)return;
 event.preventDefault();
 const data=new FormData(node);
 try{
  if(requestedSubmit(node.id,{...Object.fromEntries(data),data}))render(true);
 }catch(error){
  let result=node.querySelector('.demo-error');
  if(!result){result=document.createElement('p');result.className='demo-error';result.setAttribute('role','alert');node.append(result);}
  result.textContent=error.message;
 }
});
document.addEventListener('click',event=>{
 const action=event.target.closest('[data-review-outside],[data-partner-auth],[data-confirm-demo],[data-month-export]');
 if(!action)return;
 const d=demoState;
 if(action.hasAttribute('data-review-outside'))d.drafts[Number(action.dataset.reviewOutside)].approved=true;
 if(action.hasAttribute('data-partner-auth'))d.authorized=!d.authorized;
 if(action.hasAttribute('data-confirm-demo')&&d.proposal){
  if(action.dataset.confirmDemo==='yes'){
   if(d.proposal==='section')d.disabled.add('reports');
   else d.grants.finance=true;
   d.log='تم تأكيد التغيير في المعاينة.';
  }else d.log='أُلغي الاقتراح دون تغيير.';
  d.proposal=null;
 }
 if(action.hasAttribute('data-month-export')){
  writeDemoFile('مصروفات-تجريبي.csv','\uFEFFالفترة,القسيمة,المصروف بالفلس\nشهري,١٢,125000\n','text/csv;charset=utf-8');return;
 }
 render(true);
});
function applyDemoLabels(){
 const main=root.querySelector('main');
 const route=location.hash||'#/';
 if(!main||route==='#/demo/labels')return;
 if(!route.endsWith('/settings'))lastEditableRoute=route;
 const targets=[...root.querySelectorAll('button:not(.help-button), a.primary, nav a')];
 targets.forEach((node,index)=>{
  const key=route+':'+index,sample=node.textContent.trim(),info=node.parentElement.querySelector('.help-text');
  labelCatalog.set(key,{sample,description:info?.textContent||node.title||''});
  node.dataset.editableLabel=key;
  const edit=labelEdits.get(key);
  if(edit){
   node.textContent=edit.label;node.title=edit.description;
   if(info)info.textContent=edit.description;
  }
 });
 if(editingButton){
  const hint=document.createElement('p');hint.className='notice';hint.textContent='اختر الزر الذي تريد تحريره من هذه الشاشة.';
  main.prepend(hint);
 }
}
document.addEventListener('click',event=>{
 const control=event.target.closest('[data-editable-label]');
 if(!editingButton||!control)return;
 event.preventDefault();event.stopImmediatePropagation();
 const key=control.dataset.editableLabel,original=labelEdits.get(key)||labelCatalog.get(key);
 root.querySelector('.label-editor')?.remove();
 const region=document.createElement('section');region.className='panel flow-panel label-editor';region.innerHTML='<h2>حرّر الاسم والوصف</h2>'+
 form('label-save','<input type="hidden" name="target" value="'+safe(key)+'">'+input('اسم الزر','label','maxlength="65" value="'+safe(original.label||original.sample)+'"')+
 '<label>الوصف<input name="description" maxlength="140" value="'+safe(original.description)+'"></label>'+quietSubmit('احفظ الاسم والوصف'));
 root.querySelector('main').prepend(region);
 region.querySelector('[name=label]').focus();
},true);
