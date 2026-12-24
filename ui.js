const ic = n => `<i class="bi bi-${n}" aria-hidden="true"></i>`;
const MENU = {budget:[['Perencanaan',[['Anggaran','pie-chart'],['Tujuan keuangan','bullseye'],['Tambah tabungan','piggy-bank']]]],
  more:[['Keuangan',[['Rekening','wallet2'],['Kategori','tags']]],['Harta & utang',[['Aset','house-door'],['Investasi','graph-up'],['Piutang','person-up'],['Kewajiban','credit-card']]],['Rutin',[['Tagihan','receipt']]],['Data',[['Laporan','file-earmark-bar-graph']]],['Administrasi',[['Gestur','hand-index'],['Kunci aplikasi','shield-lock'],['Tambah pengguna','person-plus'],['Sistem','gear'],['Hak akses','shield-lock']]]]};
let view='home';
const secs = v => [...document.querySelectorAll(`[data-view=${v}]>section`)];
const allowed = s => { const p = s.id==='admin'?'users.create':s.dataset.perm; return !p || data?.perms.includes(p); };
// Modul sekunder dimuat saat menunya dibuka
const MODULES = {scan:'scan', more:'extra'}, loaded = {};
function lazy(v){
  const m=MODULES[v]; if(!m || loaded[m] || !data) return;
  const s=loaded[m]=document.createElement('script'); s.src=`js/modules/${m}.js`;
  s.onerror=()=>{ delete loaded[m]; s.remove(); $('#msg').textContent='Modul gagal dimuat. Periksa koneksi.'; };
  document.body.append(s);
}
function open_(v,s){
  secs(v).forEach(x=>x.hidden=x!==s);
  $(`[data-view=${v}]>.hub`).hidden=!!s;
  if(s){ s.tabIndex=-1; s.focus(); } scrollTo(0,0);
}
const cards = v => MENU[v].map(([g,list])=>{
  const btn = list.map(([t,i])=>{ const s=secs(v).find(x=>x.querySelector('h2').textContent===t); s.dataset.title=t; return allowed(s)?`<button data-open="${esc(t)}" data-v="${v}">${ic(i)}<span>${t}</span></button>`:''; }).join('');
  return btn?`<h3>${g}</h3><div class="cards">${btn}</div>`:'';
}).join('');
for(const v of Object.keys(MENU)){
  secs(v).forEach(s=>s.insertAdjacentHTML('afterbegin',`<button type="button" class="ghost" data-back="${v}">${ic('arrow-left')} Kembali</button>`));
  $(`[data-view=${v}]`).insertAdjacentHTML('afterbegin','<div class="hub"></div>');
}
function onShow(v){ if(v!=='trx') window.hlId=null; view=v; lazy(v); $('#kebab').hidden=!MENU[v]; if(MENU[v] && data){ $(`[data-view=${v}]>.hub`).innerHTML=cards(v); open_(v,null); } }
function ui(){
  document.body.classList.add('in');
  for(const v in MENU) $(`[data-view=${v}]>.hub`).innerHTML=cards(v);
  const current = MENU[view] && secs(view).find(s=>!s.hidden); if(MENU[view]) open_(view,current||null);
  const p=data.profile; $('#uname').textContent=p.username; if($('#pf fieldset').disabled) ['full_name','email','phone'].forEach(k=>$('#pf').elements[k].value=p[k]||'');
  const soon = d => (Date.parse(d)-Date.now())/864e5<=7, notes=[];
  for(const [k,l] of [['bills','Tagihan'],['liabilities','Kewajiban'],['receivables','Piutang']]) (data.items[k]||[]).filter(x=>x.value>0&&soon(x.date)).forEach(x=>notes.push(`${l} ${x.name}: jatuh tempo ${x.date}`));
  data.budgets.filter(b=>b.used>=b.amount*.8).forEach(b=>notes.push(`Anggaran ${data.categories.find(c=>c.category_id===b.category_id)?.category_name||''} ${b.period} terpakai ${Math.round(b.used/b.amount*100)}%`));
  $('#nlist').innerHTML=notes.map(n=>`<li>${esc(n)}</li>`).join('')||'<li>Tidak ada notifikasi.</li>';
  $('#count').textContent=notes.length||''; $('#bell').setAttribute('aria-label',`Notifikasi, ${notes.length}`);
}
function uiOut(){
  if($('#akun')?.matches(':popover-open')) $('#akun').hidePopover();
  $('#pf fieldset').disabled=true; $('#savs')?.replaceChildren();
  document.body.classList.remove('in'); document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  $('#me').innerHTML=ic('person-circle'); $('#count').textContent=''; $('#nlist').textContent=''; $('#uname').textContent=''; $('#login').hidden=false;
}
// Konfirmasi: tahan klik aksi berisiko sampai disetujui
document.addEventListener('click', e=>{
  const b=e.target.closest('[data-void],[data-arch],[data-bud],[data-del],[data-pay]'); if(!b) return;
  if(b.dataset.ok){ delete b.dataset.ok; return; }
  e.stopPropagation();
  const d=$('#ask'); d.querySelector('p').textContent=(b.getAttribute('aria-label')||b.textContent)+'?';
  d.showModal(); $('#yes').onclick=()=>{ d.close(); b.dataset.ok=1; b.click(); };
}, true);
document.addEventListener('click', e=>{
  if(e.target.tagName==='DIALOG'){ const r=e.target.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) e.target.close(); return; }
  const b=e.target.closest('button'); if(!b) return;
  if(b.classList.contains('x')) b.closest('dialog').close();
  if(b.id==='eye') b.firstElementChild.className='bi bi-eye'+($('#app').classList.contains('masked')?'-slash':'');
  if(b.id==='help'){ $('#hd').showModal(); const box=$('#hd div'); box.textContent='Memuat…';
    api('helpdesk.public').then(h=>box.innerHTML=h.wa?`${!token&&h.image?`<img class="hd-img" alt="Gambar Help Desk" src="data:image/png;base64,${esc(h.image)}">`:''}<p>${esc(h.admin)}<br>${esc(h.info)}</p><a class="wa-btn" href="https://wa.me/${esc(h.wa)}" target="_blank" rel="noopener"><i class="bi bi-whatsapp" aria-hidden="true"></i> Hubungi lewat WhatsApp</a>`:'Kontak belum diatur. Super Admin bisa mengisinya di Lainnya > Sistem.').catch(e=>box.textContent=e.message); }
  if(b.id==='logo') $('#about').showModal();
  if(b.id==='bell') $('#notif').showModal();
  if(b.id==='kebab'){ $('#menu>div').innerHTML=cards(view); $('#menu').showModal(); }
  if(b.dataset.open){ $('#menu').close(); open_(b.dataset.v, secs(b.dataset.v).find(s=>s.dataset.title===b.dataset.open)); }
  if(b.dataset.back) open_(b.dataset.back,null);
  if(b.closest('.quick') && b.dataset.go==='more') open_('more',secs('more').find(s=>s.dataset.title==='Rekening'));
  if(b.dataset.see){
    window.hlId=b.dataset.see; $('[data-tab=""]').click(); show('trx');
    const li=$(`#trx li[data-id="${CSS.escape(b.dataset.see)}"]`);
    if(li){ li.classList.add('hl'); li.scrollIntoView({block:'center'}); li.focus({preventScroll:true}); }
  }
});
let timer;
new MutationObserver(()=>{ const t=$('#toast'); if(!$('#msg').textContent) return; if(!t.open) t.showModal(); clearTimeout(timer); timer=setTimeout(()=>t.close(),5000); }).observe($('#msg'),{childList:true});
document.addEventListener('input', e=>{ const i=e.target; if(i.name==='username'){ const p=i.selectionStart; i.value=i.value.toLowerCase(); i.setSelectionRange(p,p); } });
// Geser satu jari: pindah submenu atau menu. Cubit dua jari tetap untuk zoom.
let start=null;
addEventListener('touchstart',e=>{ const t=e.touches[0]; start = e.touches.length===1 && data && !e.target.closest('input,select,textarea,dialog,#akun') && t.clientX>24 && t.clientX<innerWidth-24 ? [t.clientX,t.clientY] : null; },{passive:true});
addEventListener('touchmove',e=>{ if(e.touches.length>1) start=null; },{passive:true});
addEventListener('touchend',e=>{
  if(!start || (window.visualViewport?.scale||1)>1.01) return;
  const dx=e.changedTouches[0].clientX-start[0], dy=e.changedTouches[0].clientY-start[1];
  if(Math.abs(dx)<70 || Math.abs(dx)<2*Math.abs(dy)) return;
  const step=dx<0?1:-1, g=window.gest?.()||{main:true,sub:true,subsub:true}, list=MENU[view]?secs(view).filter(allowed):[], i=list.findIndex(s=>!s.hidden);
  if(i>=0){
    const panel=list[i].querySelector('.panel:not([hidden])');
    if(panel){ if(!g.subsub) return; const all=[...list[i].querySelectorAll('.panel')], j=all.indexOf(panel)+step; if(all[j]) all[0].parentElement.querySelector(':scope>.cards').children[j].click(); else if(step<0) panel.firstElementChild.click(); return; }
    if(g.sub) open_(view, list[i+step]||(step<0?null:list[i])); return;
  }
  const order=['home','trx','scan','budget','more'], next=order[order.indexOf(view)+step];
  if(g.main && order.includes(view) && next) show(next);
},{passive:true});
net();
if(token) run($('#login button'), load).then(()=>{ $('#load').hidden=true; if(!data) $('#login').hidden=false; });
else { $('#load').hidden=true; $('#login').hidden=false; }
