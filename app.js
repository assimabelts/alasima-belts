const PRODUCTS = [
  {id:1,name:"سير نقل حركة (Power Transmission Belt)",desc:"سيور لنقل الحركة بين المحركات والماكينات."},
  {id:2,name:"سير PVC للمواد الغذائية",desc:"سطح أملس وسهل التنظيف للمصانع والمخابز."},
  {id:3,name:"سير PU للأغذية",desc:"مقاوم للزيوت والتآكل، مناسب لخطوط التعبئة."},
  {id:4,name:"سير ناقل (Conveyor Belt) مطاطي",desc:"للأحمال والخطوط الصناعية العامة."},
  {id:5,name:"سير مسنن (Timing Belt)",desc:"لنقل حركة دقيق بدون انزلاق."},
  {id:6,name:"تفصيل وتوصيل سيور حسب الطلب",desc:"اكتب المقاس وهنجهزه ونوصله بالطريقة المناسبة."}
];
const S = window.SITE || {}, picked = new Set();
const $ = s => document.querySelector(s);
const grid = $("#grid");
grid.innerHTML = PRODUCTS.map(p => `<article class="card"><div class="ph">⚙</div><h3>${p.name}</h3><p>${p.desc}</p><button type="button" class="btn sm" data-id="${p.id}">أضف للطلب</button></article>`).join("");
function renderPicked(){
  const el = $("#picked");
  if(!picked.size){ el.innerHTML = "<em>لسه ما اخترتش منتجات. اختار من الأعلى أو اكتب طلبك في الملاحظات.</em>"; return; }
  el.innerHTML = [...picked].map(id => { const p = PRODUCTS.find(x=>x.id==id); return `<span class="chip">${p.name} <button type="button" data-rm="${id}" aria-label="حذف">×</button></span>`; }).join("");
}
grid.addEventListener("click", e => { const b = e.target.closest("[data-id]"); if(!b) return; const id=+b.dataset.id; picked.add(id); b.textContent="✓ تمت الإضافة"; renderPicked(); });
$("#picked").addEventListener("click", e => { const b=e.target.closest("[data-rm]"); if(!b) return; picked.delete(+b.dataset.rm); const g=grid.querySelector(`[data-id="${b.dataset.rm}"]`); if(g) g.textContent="أضف للطلب"; renderPicked(); });
if(S.phoneDisplay) $("#contact").textContent = S.phoneDisplay;
$("#form").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, msg = $("#msg");
  if(!f.name.value.trim() || !f.phone.value.trim()){ msg.className="err"; msg.textContent="من فضلك اكتب الاسم ورقم الموبايل."; return; }
  if(f._honey.value) return;
  const items = [...picked].map(id => PRODUCTS.find(x=>x.id==id).name).join("، ") || "—";
  const data = {"الاسم":f.name.value,"الموبايل":f.phone.value,"الشركة":f.company.value,"المحافظة":f.city.value,"المنتجات":items,"ملاحظات":f.notes.value};
  if(!S.orderEmail){ msg.className="err"; msg.textContent="إيميل استقبال الطلبات لسه متضبطش. (نسخة تجريبية)"; return; }
  $("#send").disabled = true; msg.className=""; msg.textContent="جاري الإرسال...";
  try{
    const r = await fetch("https://formsubmit.co/ajax/"+encodeURIComponent(S.orderEmail),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({...data,_subject:"طلب جديد من موقع العاصمة للسيور",_template:"table"})});
    if(!r.ok) throw 0;
    msg.className="ok"; msg.textContent="تم استلام طلبك. هنتواصل معاك قريباً."; f.reset(); picked.clear(); renderPicked();
    grid.querySelectorAll("[data-id]").forEach(b=>b.textContent="أضف للطلب");
  }catch(_){ msg.className="err"; msg.textContent="حصلت مشكلة في الإرسال. جرب تاني أو كلمنا مباشرة."; }
  $("#send").disabled = false;
});
