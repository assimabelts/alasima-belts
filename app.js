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
  if(!S.formKey){ msg.className="err"; msg.textContent="استقبال الطلبات لسه متضبطش. (نسخة تجريبية)"; return; }
  $("#send").disabled = true; msg.className=""; msg.textContent="جاري الإرسال...";
  try{
    const r = await fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({...data,access_key:S.formKey,subject:"طلب جديد من موقع العاصمة للسيور",from_name:"موقع العاصمة للسيور"})});
    const j = await r.json().catch(()=>({}));
    if(!r.ok || j.success===false) throw 0;
    msg.className="ok"; msg.textContent="تم استلام طلبك. هنتواصل معاك قريباً."; f.reset(); picked.clear(); renderPicked();
    grid.querySelectorAll("[data-id]").forEach(b=>b.textContent="أضف للطلب");
  }catch(_){ msg.className="err"; msg.textContent="حصلت مشكلة في الإرسال. جرب تاني أو كلمنا مباشرة."; }
  $("#send").disabled = false;
});

// زرار الطلب على واتساب: بيشتغل بس لو الرقم في config.js رقم موبايل مصري حقيقي
(function(){
  const raw = String(S.whatsapp || "").replace(/[\s-]/g, "");
  const ok = /^01[0125]\d{8}$/.test(raw);
  const btn = document.createElement("a");
  btn.className = "btn wa" + (ok ? "" : " off");
  btn.textContent = ok ? "اطلب على واتساب" : "زرار واتساب (الرقم لسه متحطش)";
  if(ok){
    btn.target = "_blank"; btn.rel = "noopener";
    btn.href = "https://wa.me/20" + raw.slice(1);
    btn.addEventListener("click", () => {
      const f = $("#form");
      const items = [...picked].map(id => PRODUCTS.find(x=>x.id==id).name).join("، ");
      const lines = ["السلام عليكم، عايز أطلب من العاصمة للسيور:"];
      if(items) lines.push("المنتجات: " + items);
      if(f.notes.value.trim()) lines.push("تفاصيل: " + f.notes.value.trim());
      if(f.name.value.trim()) lines.push("الاسم: " + f.name.value.trim());
      btn.href = "https://wa.me/20" + raw.slice(1) + "?text=" + encodeURIComponent(lines.join("\n"));
    });
  } else {
    btn.setAttribute("aria-disabled", "true");
    btn.addEventListener("click", e => e.preventDefault());
  }
  $("#send").insertAdjacentElement("afterend", btn);
  if(ok && !S.phoneDisplay) $("#contact").textContent = raw;
})();
