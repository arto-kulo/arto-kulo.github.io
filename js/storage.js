// Snapshot untuk tampil instan. Ikut "Ingat saya"; email dan nomor HP tidak disimpan.
const box = () => localStorage.getItem('ak') ? localStorage : sessionStorage;
const read = (s,k) => { try{ return JSON.parse(s.getItem(k)); }catch{ return null; } };
const store = {
  load(){ const d=read(box(),'ak-snap'); return d && d.v===1 ? {...d.data, cached:true} : null; },
  save(data){ try{ const {full_name,username}=data.profile; box().setItem('ak-snap',JSON.stringify({v:1,saved_at:Date.now(),data:{...data,profile:{full_name,username}}})); }catch{} },
  draft: () => read(localStorage,'ak-draft'),
  clearDraft: () => localStorage.removeItem('ak-draft'),
  clear(){ ['ak-snap','ak-draft','ak-idem'].forEach(k=>{ localStorage.removeItem(k); sessionStorage.removeItem(k); }); }
};
document.addEventListener('input', e=>{
  const f=e.target.closest('#tf'); if(f && !f.dataset.action.endsWith('update')) try{ localStorage.setItem('ak-draft',JSON.stringify(Object.fromEntries(new FormData(f)))); }catch{}
});
