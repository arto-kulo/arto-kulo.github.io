// Cari, filter tanggal, pagination 25/50/100, dan form tambah dalam bottom sheet
const bi = n => `<i class="bi bi-${n}" aria-hidden="true"></i>`;
function tools(ul, dated, change){
  const s={q:'',from:'',to:'',page:1,size:25,pages:1};
  const top=document.createElement('div'), nav=document.createElement('div'); nav.className='pager';
  top.innerHTML=`<button type="button" class="find" aria-expanded="false" aria-label="Cari dan filter">${bi('search')} Cari</button><div class="filter" hidden><label>Kata kunci<input type="search" data-k="q"></label>${dated?'<label>Dari<input type="date" data-k="from"></label><label>Sampai<input type="date" data-k="to"></label>':''}</div>`;
  nav.innerHTML=`<button type="button" aria-label="Halaman sebelumnya">${bi('chevron-left')}</button><span role="status"></span><button type="button" aria-label="Halaman berikutnya">${bi('chevron-right')}</button><select aria-label="Baris per halaman"><option>25</option><option>50</option><option>100</option></select>`;
  ul.before(top); ul.after(nav);
  const [prev,next]=nav.querySelectorAll('button'), find=top.querySelector('.find'), box=top.querySelector('.filter');
  find.onclick=()=>{ box.hidden=!box.hidden; find.setAttribute('aria-expanded',!box.hidden); };
  let wait;
  box.oninput=e=>{ s[e.target.dataset.k]=e.target.value; s.page=1; clearTimeout(wait); wait=setTimeout(change,350); };
  prev.onclick=()=>{ s.page--; change(); }; next.onclick=()=>{ s.page++; change(); };
  nav.querySelector('select').onchange=e=>{ s.size=+e.target.value; s.page=1; change(); };
  s.info=()=>{ nav.querySelector('span').textContent=`${s.page}/${s.pages}`; prev.disabled=s.page<2; next.disabled=s.page>=s.pages; };
  s.sync=()=>{ box.querySelectorAll('input').forEach(i=>i.value=s[i.dataset.k]); nav.querySelector('select').value=s.size; };
  return s;
}
// Daftar di browser (anggaran, tujuan, rekening, aset, dan lainnya)
for(const ul of document.querySelectorAll('#buds,#goals,#accs,#cats,[id^=l-]')){
  const apply=()=>{
    const hit=[...ul.children].filter(li=>{
      li.hidden=true;
      const text=li.textContent.toLowerCase(), d=text.match(/\d{4}-\d{2}(-\d{2})?/)?.[0];
      return text.includes(s.q.toLowerCase()) && (!d || ((!s.from||d>=s.from.slice(0,d.length)) && (!s.to||d<=s.to.slice(0,d.length))));
    });
    s.pages=Math.max(1,Math.ceil(hit.length/s.size)); s.page=Math.min(s.page,s.pages);
    hit.slice((s.page-1)*s.size,s.page*s.size).forEach(li=>li.hidden=false); s.info();
  };
  const s=tools(ul, !['accs','cats','l-investments'].includes(ul.id), ()=>apply());
  new MutationObserver(apply).observe(ul,{childList:true}); apply();
}
// Daftar dari server
$('[data-view=trx] section p')?.remove();
const sv=[...document.querySelectorAll('[data-view=budget]>section')].find(x=>x.querySelector('h2').textContent==='Tambah tabungan');
sv.querySelector('h2').insertAdjacentHTML('afterend','<ul id="savs"></ul>');
const row = (t,see) => {
  const a=data.accounts.find(x=>x.account_id===(t.account_id||t.destination_account_id)), c=data.categories.find(x=>x.category_id===t.category_id);
  const body=`${iconOf(catIcon(c)||a?.icon,`<i class="bi bi-${t.transaction_type==='Transfer'?'arrow-left-right':'wallet2'}" aria-hidden="true"></i>`)}<span>${see?TYPE[t.transaction_type]:esc(t.transaction_date)}<br><small>${esc(a?.account_name)} ${esc(c?.category_name)} ${see?'':esc(t.description)}</small></span><b class="money">${rp(t.amount)}</b>`;
  return `<li class="${esc(t.transaction_type)}">${see?`<button class="row" data-see="${esc(t.transaction_id)}">${body}</button>`:`<div class="row">${body}</div>`}</li>`;
};
function server(ul, type, draw){
  const s=tools($(ul), true, ()=>s.load());
  let seq=0;
  s.load=async()=>{
    if(!data) return;
    const mine=++seq;
    // Halaman pertama tanpa filter sudah ada di data awal: tidak perlu request
    if(!s.q&&!s.from&&!s.to&&!type()&&s.page===1&&s.size===25&&data.txTotal!==undefined){ s.pages=Math.max(1,Math.ceil(data.txTotal/25)); draw(data.transactions.slice(0,25),data.days); s.info(); return; }
    try{
      const r=await api('transactions.list',{page:s.page,size:s.size,q:s.q,from:s.from,to:s.to,type:type()});
      if(mine!==seq) return; s.page=r.page; s.pages=r.pages; draw(r.rows,r.days); s.info();
    }catch(e){ $('#msg').textContent=e.message; }
  };
  return s;
}
const homeList=server('#rlist', ()=>'', (rows,days={})=>{ let day=''; $('#rlist').innerHTML=rows.map(t=>(t.transaction_date!==day?`<li>${dayHead(day=t.transaction_date,days)}</li>`:'')+row(t,true)).join('')||'<li>Belum ada transaksi.</li>'; });
const trxList=server('#trx', ()=>tab, rows=>{ shown=rows; list(); if(!rows.length) $('#trx').innerHTML='<li>Tidak ada transaksi.</li>'; });
const savList=server('#savs', ()=>'Savings', rows=>$('#savs').innerHTML=rows.map(t=>row(t)).join('')||'<li>Belum ada tabungan.</li>');
// Hanya daftar pada menu yang sedang dibuka yang dimuat
const LISTS={home:homeList,trx:trxList,budget:savList}, dirty=new Set();
const flush=v=>{ if(data && dirty.delete(v)) LISTS[v].load(); };
window.refreshPage=()=>{ Object.keys(LISTS).forEach(k=>dirty.add(k)); flush(view); };
const baseShow=onShow; window.onShow=v=>{ baseShow(v); flush(v); };
// Jalankan fn setiap kali sebuah sub-menu benar-benar dibuka
window.onOpen=(el,fn)=>{ new MutationObserver(m=>{ if(!el.hidden && m[0].oldValue!==null) fn(); }).observe(el,{attributeFilter:['hidden'],attributeOldValue:true}); if(!el.hidden) fn(); };
document.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.tab!==undefined){ trxList.page=1; trxList.load(); }
  if(b.dataset.see){ ['q','from','to','page','size'].forEach(k=>trxList[k]=homeList[k]); trxList.sync(); trxList.load(); }
});
// Tombol tambah di kanan atas, form muncul sebagai sheet
for(const s of document.querySelectorAll('[data-view=budget]>section,[data-view=more]>section')){
  const form=s.querySelector(':scope>form'), back=s.querySelector('[data-back]');
  if(!form||!back) continue;
  const title=s.querySelector('h2').textContent, d=document.createElement('dialog'), bar=document.createElement('div');
  bar.className='bar'; back.before(bar); bar.append(back);
  bar.insertAdjacentHTML('beforeend',`<button type="button" class="plus" aria-label="Tambah: ${title}">${bi('plus-lg')}</button>`);
  d.className='sheet'; d.setAttribute('aria-label',title);
  d.innerHTML=`<button type="button" class="ghost x" aria-label="Tutup">${bi('x-lg')}</button><h2>${title}</h2>`; d.append(form); s.append(d);
  bar.lastChild.onclick=()=>{ clearEdit(form); plan(); extra(); d.showModal(); };
}
document.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.acc) $('#af').closest('dialog').showModal();
  if(b.dataset.item) $('#f-'+b.dataset.item).closest('dialog').showModal();
  if(b.id==='acancel'||b.hasAttribute('data-clear')) b.closest('dialog')?.close();
  if(b.id==='edit'){ $('#pf fieldset').disabled=false; $('#pf input').focus(); }
});
refreshPage();
