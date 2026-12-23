(()=>{
  const icon=n=>`<i class="bi bi-${n}" aria-hidden="true"></i>`;
  const COLOR=['#9A5BA5','#F47B30','#00A8E8','#26B8B0','#B39B4E','#1E8A70','#D94848'];
  const ICON={Makanan:'cup-hot',Transportasi:'bus-front',Tagihan:'receipt',Pendidikan:'mortarboard',Kesehatan:'heart-pulse',Belanja:'cart3',Hiburan:'controller','Rumah tangga':'house',Gaji:'cash-stack',Bonus:'gift','Hasil usaha':'shop',Hadiah:'gift'};
  let type='Expense', rows=[], seq=0;
  const months=[...Array(12)].map((_,i)=>{ const d=new Date(); d.setDate(1); d.setMonth(d.getMonth()-i); return [d.toLocaleDateString('en-CA').slice(0,7), d.toLocaleDateString('id-ID',{month:'long',year:'numeric'})]; });
  $('#app').insertAdjacentHTML('beforeend',`<dialog id="ovd" class="sheet" aria-label="Overview"><button type="button" class="ghost x" aria-label="Tutup">${icon('x-lg')}</button><h2>Overview</h2><label>Bulan<select id="ov-month">${months.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label>
<div class="ov-tabs" role="group" aria-label="Jenis arus kas">${[['Income','arrow-down-circle','Masuk'],['Expense','arrow-up-circle','Keluar'],['Transfer','arrow-left-right','Transfer']].map(([v,i,l])=>`<button type="button" data-ov="${v}">${icon(i)}<span>${l}</span></button>`).join('')}</div>
<div id="donut"></div><ul id="ov-list"></ul><button type="button" id="ov-detail" class="ghost">Lihat detail arus kas</button></dialog>`);
  const label=t=> t.transaction_type==='Transfer' ? 'Ke '+(data.accounts.find(a=>a.account_id===t.destination_account_id)?.account_name||'rekening lain') : data.categories.find(c=>c.category_id===t.category_id)?.category_name||'Lainnya';
  const iconFor=name=>iconOf(data.categories.find(c=>c.category_name===name)?.icon || data.accounts.find(a=>'Ke '+a.account_name===name)?.icon, icon(ICON[name]||(type==='Transfer'?'bank':'three-dots')));
  function draw(){
    const hide=$('#app').classList.contains('masked'), money=v=>hide?'Rp ******':rp(v), sum={};
    rows.forEach(t=>sum[label(t)]=(sum[label(t)]||0)+t.amount);
    let parts=Object.entries(sum).sort((a,b)=>b[1]-a[1]);
    if(parts.length>6) parts=[...parts.slice(0,5),['Lainnya',parts.slice(5).reduce((s,x)=>s+x[1],0)]];
    const total=parts.reduce((s,x)=>s+x[1],0); let at=0, arcs='', dots='';
    parts.forEach(([name,v],i)=>{ const pct=v/total*100, mid=(at+pct/2)/100*2*Math.PI;
      arcs+=`<circle r="40" cx="50" cy="50" pathLength="100" stroke="${COLOR[i]}" stroke-dasharray="${Math.max(pct-.8,.5)} ${100-Math.max(pct-.8,.5)}" stroke-dashoffset="${-at}"/>`;
      if(pct>=7) dots+=`<span class="dot" style="left:${50+40*Math.sin(mid)}%;top:${50-40*Math.cos(mid)}%;color:${COLOR[i]}">${iconFor(name)}</span>`;
      at+=pct; });
    $('#donut').innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true">${arcs||'<circle r="40" cx="50" cy="50" stroke="var(--color-border)"/>'}</svg>${dots}<div class="mid"><small>Total ${TYPE[type].toLowerCase()}</small><strong>${money(total)}</strong><button type="button" id="ov-eye" class="ghost" aria-label="${hide?'Tampilkan':'Sembunyikan'} nominal">${icon(hide?'eye-slash':'eye')}</button></div>`;
    $('#ov-list').innerHTML=parts.map(([name,v],i)=>`<li><button type="button" class="row" data-part="${esc(name)}"><span><i class="bi bi-circle-fill" style="color:${COLOR[i]}" aria-hidden="true"></i> ${iconFor(name)} ${esc(name)} (${Math.round(v/total*100)}%)</span><b>${money(v)}</b></button></li>`).join('')||'<li>Belum ada transaksi pada bulan ini.</li>';
    document.querySelectorAll('[data-ov]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ov===type));
  }
  async function load_(){
    const m=$('#ov-month').value, mine=++seq; $('#donut').innerHTML=`<p role="status">${icon('arrow-repeat spin')} Memuat…</p>`; $('#ov-list').textContent='';
    try{ const r=await api('reports.export',{from:m+'-01',to:m+'-31',type}); if(mine===seq){ rows=r.rows; draw(); } }
    catch(e){ if(mine===seq){ $('#donut').textContent=''; $('#msg').textContent=e.message; } }
  }
  function detail(q){
    const m=$('#ov-month').value; $('#ovd').close(); show('trx');
    Object.assign(trxList,{from:m+'-01',to:m+'-31',q}); trxList.sync(); $(`[data-tab="${type}"]`).click();
  }
  $('#ov-month').onchange=load_;
  document.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.id==='ov'){ $('#ovd').showModal(); load_(); }
    if(b.dataset.ov){ type=b.dataset.ov; load_(); }
    if(b.id==='ov-eye'){ $('#eye').click(); draw(); }
    if(b.id==='ov-detail') detail('');
    if(b.dataset.part) detail(b.dataset.part.startsWith('Ke ')?b.dataset.part.slice(3):b.dataset.part==='Lainnya'?'':b.dataset.part);
  });

  // Sub-menu di dalam Sistem dan Hak akses: kartu ikon, satu panel terbuka
  window.panels=(root,defs)=>{
    const grid=document.createElement('div'); grid.className='cards'; const list=[];
    const pick=k=>{ root.dataset.open=k||''; grid.hidden=!!k; list.forEach(p=>p.hidden=p.dataset.p!==k); };
    for(const [key,name,ic,els] of defs){
      const p=document.createElement('div'); p.dataset.p=key; p.className='panel';
      p.innerHTML=`<button type="button" class="ghost">${icon('chevron-left')} Menu</button><h3>${name}</h3>`; p.firstChild.onclick=()=>pick('');
      p.append(...els.filter(Boolean)); list.push(p);
      const b=document.createElement('button'); b.type='button'; b.innerHTML=`${icon(ic)}<span>${name}</span>`; b.onclick=()=>pick(key); grid.append(b);
    }
    root.append(grid,...list); pick(root.dataset.open);
  };
  const orig=window.systemTools;
  window.systemTools=()=>{
    orig(); const s=$('#system'), brand=$('#brand'); if(!brand || s.querySelector('.panel')) return;
    const lab=sel=>s.querySelector(sel)?.closest('label');
    panels(s,[['help','Help Desk','whatsapp',[s.querySelector('form')]],['img','Logo & gambar','image',[lab('[data-img=LOGO]'),lab('[data-img=HELP]')]],
      ['backup','Backup','cloud-arrow-up',[$('#backup'),lab('#freq'),$('#sched'),lab('#bfile'),lab('#bok'),$('#restore')]]]);
  };
  // Field username tersembunyi untuk pengelola password
  new MutationObserver(()=>{ const i=$('#pwuser'); if(i) i.value=$('#uname').textContent; }).observe($('#uname'),{childList:true});
})();
