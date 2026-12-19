/* لوحة تحكم إليها للأزهار: منتجات / طلبات / إعدادات */
(function(){
'use strict';
const K={p:'elaiha_products_v1',o:'elaiha_orders_v1',s:'elaiha_settings_v1'};
const CAT={bouquets:'بوكيهات ورد',satin:'ورد ستان',artificial:'ورد صناعي',chocolate:'شوكولاتة',candy:'كاندي',bears:'دباديب'};
const STATUS=['جديد','قيد التجهيز','خرج للتوصيل','تم التسليم','ملغي'];
const DEF=[
{id:'prod-1',name:'بوكيه همسة ورد',price:450,category:'bouquets',badge:'popular',image:'images/product-1.jpg',desc:'تشكيلة ورد بلدي وبيبي جوري ملفوفة بورق كرافت وشريط ستان.',visible:true},
{id:'prod-2',name:'بوكيه ستان ملكي',price:380,category:'satin',badge:'new',image:'images/product-2.jpg',desc:'ورد ستان يدوي بلمعة ناعمة وتغليف شيك يعيش العمر كله.',visible:true},
{id:'prod-3',name:'بوكس سعادة بالشوكولاتة',price:520,category:'chocolate',badge:'',image:'images/product-3.jpg',desc:'ميكس شوكولاتة متنوعة مع لمسة ورد رقيقة وشريط ستان.',visible:true},
{id:'prod-4',name:'بوكيه كاندي مبهج',price:320,category:'candy',badge:'',image:'images/product-4.jpg',desc:'تشكيلة كاندي ملونة ومبهجة بتغليف وردي وكريمي رايق.',visible:true}];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>Number(n||0).toLocaleString('en-US')+' ج.م';
const rd=(k,d)=>{try{const r=localStorage.getItem(k);return r?JSON.parse(r):d}catch(e){return d}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('تعذر الحفظ (التخزين ممتلئ أو محجوب)');return false}};
const prods=()=>{const p=rd(K.p,null);if(Array.isArray(p))return p;wr(K.p,DEF);return[...DEF]};
const ords=()=>rd(K.o,[]),sets=()=>({wa:'201061913677',pass:'admin123',...rd(K.s,{})});
let tt;function toast(m){document.querySelectorAll('.toast').forEach(x=>x.remove());const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);clearTimeout(tt);tt=setTimeout(()=>t.remove(),1900)}
const dt=d=>new Date(d).toLocaleDateString('ar-EG',{day:'numeric',month:'short',year:'numeric'});

/* دخول */
function gate(){if(sessionStorage.getItem('elaiha_adm')==='1'){$('#login').classList.add('hidden');$('#app').classList.remove('hidden');show('dash')}}
$('#loginForm').onsubmit=e=>{e.preventDefault();if($('#pw').value===sets().pass){sessionStorage.setItem('elaiha_adm','1');gate()}else $('#loginErr').textContent='كلمة السر غلط'};
$('#logout').onclick=()=>{sessionStorage.removeItem('elaiha_adm');location.reload()};
const views={dash:vDash,prods:vProds,ords:vOrds,sets:vSets};
function show(t){$$('.sb[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));$$('.panel').forEach(p=>p.classList.toggle('hidden',p.id!=='p-'+t));views[t]()}
$$('.sb[data-tab]').forEach(b=>b.onclick=()=>show(b.dataset.tab));
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());

/* نظرة عامة */
function vDash(){const p=prods(),o=ords(),rev=o.filter(x=>x.status!=='ملغي').reduce((a,x)=>a+Number(x.total||0),0);
  $('#p-dash').innerHTML=`<h2>نظرة عامة</h2><div class="stats">${[['المنتجات',p.length],['ظاهرة في المتجر',p.filter(x=>x.visible!==false).length],['مخفية',p.filter(x=>x.visible===false).length],['كل الطلبات',o.length],['طلبات جديدة',o.filter(x=>x.status==='جديد').length],['الإيرادات',money(rev)]].map(s=>`<div class="stat"><span>${s[0]}</span><b>${s[1]}</b></div>`).join('')}</div><h3>آخر الطلبات</h3>`+
  (o.length?`<div class="list">${o.slice(0,5).map(x=>`<div class="item"><div><h4>${E(x.name)} — ${E(x.product)}</h4><div class="meta">${E(x.id)} • ${money(x.total)} • ${E(x.status)}</div></div></div>`).join('')}</div>`:'<p class="empty">لسه مفيش طلبات متسجلة. سجّل أول طلب من تبويب الطلبات.</p>')}

/* المنتجات */
function vProds(){const l=prods();
  $('#p-prods').innerHTML=`<div class="bar"><h2>المنتجات (${l.length})</h2><div class="acts"><button class="btn-primary" data-a="new">+ إضافة منتج</button><button class="btn-secondary" data-a="exp">نسخ كود HTML</button></div></div><div class="list">${l.length?l.map(p=>{const v=p.visible!==false;return `<div class="item ${v?'':'off'}" data-id="${E(p.id)}"><div class="il"><img class="th" src="${E(p.image)}" alt="" onerror="this.style.visibility='hidden'"><div><h4>${E(p.name)||'بدون اسم'}</h4><div class="meta">${E(CAT[p.category]||p.category)} • <b>${money(p.price)}</b><span class="pill ${v?'on':'offp'}">${v?'ظاهر':'مخفي'}</span></div></div></div><div class="acts"><button class="mini" data-a="tog">${v?'إخفاء':'إظهار'}</button><button class="mini" data-a="edit">تعديل</button><button class="mini del" data-a="del">حذف</button></div></div>`}).join(''):'<p class="empty">مفيش منتجات. أضف أول منتج.</p>'}</div>`}
$('#p-prods').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.closest('.item')?.dataset.id,l=prods();
  if(a==='new')openP();else if(a==='edit')openP(l.find(p=>p.id===id));
  else if(a==='tog'){wr(K.p,l.map(p=>p.id===id?{...p,visible:p.visible===false}:p));vProds();toast('اتحدثت حالة الظهور')}
  else if(a==='del'&&confirm('متأكد إنك عايز تحذف المنتج؟')){wr(K.p,l.filter(p=>p.id!==id));vProds();toast('اتحذف المنتج')}
  else if(a==='exp')exportHtml()};
const pf=$('#pform');let img='';
function openP(p){p=p||{category:'bouquets',badge:'',visible:true};$('#pdlgT').textContent=p.id?'تعديل المنتج':'منتج جديد';
  ['id','name','price','category','badge','desc'].forEach(k=>pf.elements[k].value=p[k]??'');pf.elements.visible.checked=p.visible!==false;
  img=p.image||'';$('#ppre').src=img;$('#pfile').value='';$('#pfb').textContent='';$('#pdlg').showModal()}
function compress(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;fr.onload=()=>{const im=new Image();im.onerror=()=>res(fr.result);im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};im.src=fr.result};fr.readAsDataURL(file)})}
$('#pfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/')){$('#pfb').textContent='اختار ملف صورة صالح.';e.target.value='';return}
  try{img=await compress(f);$('#ppre').src=img;$('#pfb').textContent=''}catch(x){$('#pfb').textContent='حصل خطأ أثناء قراءة الصورة.'}};
pf.onsubmit=e=>{e.preventDefault();const v=pf.elements,price=Number(v.price.value),name=v.name.value.trim(),desc=v.desc.value.trim();
  if(!name||!(price>0)||!desc||!img){$('#pfb').textContent='املأ الاسم والسعر والوصف واختار صورة.';return}
  const l=prods(),p={id:v.id.value||'prod-'+Date.now(),name,price,category:v.category.value,badge:v.badge.value,image:img,desc,visible:v.visible.checked},i=l.findIndex(x=>x.id===p.id);
  i>=0?l[i]=p:l.unshift(p);if(wr(K.p,l)){$('#pdlg').close();vProds();toast(i>=0?'اتحفظت التعديلات ✓':'اتضاف المنتج ✓')}};
function exportHtml(){const wa=sets().wa;const out=prods().filter(p=>p.visible!==false).map(p=>`<article class="product-card" data-category="${E(p.category)}">
  <div class="product-img-wrapper">${p.badge==='popular'?'\n    <span class="product-badge">الأكثر طلباً</span>':p.badge==='new'?'\n    <span class="product-badge new">جديد</span>':''}
    <img src="${E(p.image)}" alt="${E(p.name)}" loading="lazy" class="product-img">
  </div>
  <div class="product-info">
    <span class="product-category">${E(CAT[p.category]||p.category)}</span>
    <h3 class="product-name">${E(p.name)}</h3>
    <p class="product-desc">${E(p.desc)}</p>
    <div class="product-footer">
      <span class="product-price">${p.price} ج.م</span>
      <a href="https://wa.me/${wa}?text=${encodeURIComponent('أهلاً إليـها للأزهار، حابب أطلب '+p.name)}" target="_blank" rel="noopener noreferrer" class="btn-order">اطلب</a>
    </div>
  </div>
</article>`).join('\n\n');
  (navigator.clipboard?navigator.clipboard.writeText(out):Promise.reject()).then(()=>toast('اتنسخ كود HTML ✓'),()=>{const w=window.open('','_blank');if(w){w.document.write('<pre dir="ltr"></pre>');w.document.querySelector('pre').textContent=out}})}

/* الطلبات (تسجيل يدوي من محادثات واتساب) */
function vOrds(){const l=ords();
  $('#p-ords').innerHTML=`<div class="bar"><h2>الطلبات (${l.length})</h2><button class="btn-primary" data-a="new">+ تسجيل طلب</button></div><div class="list">${l.length?l.map(o=>`<div class="item ord" data-id="${E(o.id)}" style="display:block"><div class="bar" style="margin:0"><b>${E(o.id)} • ${dt(o.date)}</b><select>${STATUS.map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select></div><div class="meta">${E(o.name)} — <a href="https://wa.me/${E(sets().wa.slice(0,2))}${E(String(o.phone).replace(/^0/,''))}" target="_blank" rel="noopener">${E(o.phone)}</a><br>${E(o.product)} × ${E(o.qty)}${o.addr?'<br>'+E(o.addr):''}${o.due?'<br>التوصيل: '+E(o.due):''}${o.notes?'<br>ملاحظات: '+E(o.notes):''}</div><div class="bar" style="margin:0"><b>${money(o.total)}</b><button class="mini del" data-a="del">حذف</button></div></div>`).join(''):'<p class="empty">لسه مفيش طلبات. لما حد يطلب على واتساب سجّله هنا عشان تتابع حالته وإيراداتك.</p>'}</div>`}
$('#p-ords').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='new'){openO();return}
  const id=b.closest('.item').dataset.id;if(confirm('حذف الطلب نهائيًا؟')){wr(K.o,ords().filter(o=>o.id!==id));vOrds()}};
$('#p-ords').onchange=e=>{if(e.target.tagName!=='SELECT')return;const id=e.target.closest('.item').dataset.id;wr(K.o,ords().map(o=>o.id===id?{...o,status:e.target.value}:o));toast('اتحدثت الحالة')};
const of=$('#oform');
function calcTotal(){const p=prods().find(x=>x.id===of.elements.product.value);if(p)$('#ototal').value=p.price*(Number(of.elements.qty.value)||1)}
function openO(){of.reset();$('#oprod').innerHTML=prods().map(p=>`<option value="${E(p.id)}">${E(p.name)}</option>`).join('')+'<option value="">طلب مخصوص</option>';calcTotal();$('#odlg').showModal()}
$('#oprod').onchange=calcTotal;of.elements.qty.oninput=calcTotal;
of.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(of)),p=prods().find(x=>x.id===v.product);
  const o={id:'ORD-'+Date.now().toString().slice(-6),date:new Date().toISOString(),name:v.name.trim(),phone:v.phone.replace(/[\s-]/g,''),product:p?p.name:'طلب مخصوص',qty:Number(v.qty)||1,total:Number(v.total)||0,addr:v.addr.trim(),due:v.due,notes:v.notes.trim(),status:'جديد'};
  if(wr(K.o,[o,...ords()])){$('#odlg').close();vOrds();toast('اتسجل الطلب ✓')}};

/* الإعدادات */
function vSets(){const s=sets();
  $('#p-sets').innerHTML=`<h2>الإعدادات</h2><div class="card set"><form id="sform"><div class="fg"><label>رقم واتساب (بصيغة دولية بدون +)</label><input name="wa" value="${E(s.wa)}" dir="ltr" required></div><div class="fg"><label>كلمة سر جديدة (سيبها فاضية لو مش عايز تغيّرها)</label><input name="pass" type="password" autocomplete="new-password"></div><button class="btn-primary" style="width:100%">حفظ الإعدادات</button></form>
  <div class="tools"><button class="btn-secondary" id="exp">تصدير نسخة احتياطية</button><label class="btn-secondary" style="display:inline-flex;align-items:center;padding:0 18px;cursor:pointer;border-radius:50px;font-weight:700;font-size:.9rem;min-height:40px">استيراد نسخة<input type="file" id="imp" accept=".json" hidden></label><button class="btn-danger" id="rst">استرجاع المنتجات الافتراضية</button><button class="btn-danger" id="clr">مسح كل الطلبات</button></div></div>`;
  $('#sform').onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));wr(K.s,{wa:v.wa.replace(/\D/g,''),pass:v.pass||s.pass});toast('اتحفظت الإعدادات ✓')};
  $('#exp').onclick=()=>{const d={};Object.values(K).forEach(k=>d[k]=rd(k,null));const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='elaiha-backup.json';a.click()};
  $('#imp').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());Object.values(K).forEach(k=>{if(d[k]!=null)localStorage.setItem(k,JSON.stringify(d[k]))});alert('تم الاستيراد');location.reload()}catch(x){alert('ملف غير صالح')}};
  $('#rst').onclick=()=>{if(confirm('هيتمسح كل منتجاتك ويرجع الافتراضي. متأكد؟')){wr(K.p,DEF);toast('اترجعت المنتجات الافتراضية')}};
  $('#clr').onclick=()=>{if(confirm('مسح كل الطلبات؟')){wr(K.o,[]);toast('اتمسحت الطلبات')}}}
gate();
})();
