(()=>{
  const bi=n=>`<i class="bi bi-${n}" aria-hidden="true"></i>`;
  const read=k=>{ try{ return JSON.parse(localStorage.getItem(k))||{}; }catch{ return {}; } };
  const who=()=>data?.profile.username||localStorage.getItem('ak-user')||'';

  // Notifikasi: belum dibaca / sudah dibaca, dan tautan ke formnya
  let notes=[];
  const seen=()=>read('ak-read')[who()]||[];
  const mark=ids=>{ const all=read('ak-read'); all[who()]=[...new Set([...seen(),...ids])].slice(-200); localStorage.setItem('ak-read',JSON.stringify(all)); paint(); };
  function paint(){
    const done=seen(), unread=notes.filter(n=>!done.includes(n.id)).length;
    $('#nlist').innerHTML=notes.map((n,i)=>{ const r=done.includes(n.id); return `<li><button type="button" class="note${r?' read':''}" data-note="${i}">${bi(r?'envelope-open':'envelope-fill')}<span>${esc(n.text)}<br><small>${r?'Sudah dibaca':'Belum dibaca'}</small></span></button>${r?'':`<button type="button" class="ghost" data-read="${i}">Tandai dibaca</button>`}</li>`; }).join('')||'<li>Tidak ada notifikasi.</li>';
    $('#readall').hidden=!unread; $('#count').textContent=unread||''; $('#bell').classList.toggle('has',!!unread); $('#bell').setAttribute('aria-label',`Notifikasi, ${unread} belum dibaca`);
  }
  $('#nlist').insertAdjacentHTML('beforebegin',`<button type="button" class="ghost" id="readall">${bi('check2-all')} Tandai semua dibaca</button>`);
  const build=()=>{
    const soon=d=>(Date.parse(d)-Date.now())/864e5<=7; notes=[];
    for(const [k,title] of [['bills','Tagihan'],['liabilities','Kewajiban'],['receivables','Piutang']]) (data.items[k]||[]).filter(x=>x.value>0&&soon(x.date)).forEach(x=>notes.push({id:k+x.id+x.date,text:`${title} ${x.name}: jatuh tempo ${x.date}`,view:'more',title,click:`[data-item="${k}"][data-id="${x.id}"]`}));
    data.budgets.filter(b=>b.used>=b.amount*.8).forEach(b=>notes.push({id:'b'+b.budget_id+(b.used>b.amount),text:`Anggaran ${data.categories.find(c=>c.category_id===b.category_id)?.category_name||''} ${b.period} terpakai ${Math.round(b.used/b.amount*100)}%`,view:'budget',title:'Anggaran',budget:b}));
    paint();
  };
  const baseUi=ui; window.ui=()=>{ baseUi(); localStorage.setItem('ak-user',data.profile.username); build(); paintLock(); };
  function go(n){
    mark([n.id]); $('#notif').close(); show(n.view);
    const sec=secs(n.view).find(s=>s.dataset.title===n.title); if(!sec) return; open_(n.view,sec);
    if(n.click) sec.querySelector(n.click)?.click();
    else { sec.querySelector('.plus').click(); const f=sec.querySelector('form'); f.elements.period.value=n.budget.period; f.elements.category_id.value=n.budget.category_id; f.elements.amount.value=fmt(n.budget.amount); }
  }

  // Rekap per tanggal di beranda
  const KIND=[['Income','arrow-down-circle','Pemasukan'],['Expense','arrow-up-circle','Pengeluaran'],['Transfer','arrow-left-right','Transfer']];
  window.dayHead=(d,days)=>`<div class="day"><h3>${esc(d)}</h3>${KIND.map(([t,i,l])=>`<button type="button" class="${t}" data-sum="${days[d]?.[t]||0}" data-label="${l}" data-kind="${t}" aria-pressed="false" aria-label="${l} tanggal ${esc(d)}">${bi(i)}</button>`).join('')}<output></output></div>`;

  // Kunci aplikasi (PIN atau pola) di perangkat ini
  const hash=async(secret,salt)=>{ const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),'PBKDF2',false,['deriveBits']);
    return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256)))); };
  const mine=()=>read('ak-lock')[who()];
  document.body.insertAdjacentHTML('beforeend',`<dialog id="lock" aria-labelledby="lt"><h2 id="lt"></h2><p role="status"></p><input type="password" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="PIN 6 angka"><div class="pattern">${[...Array(9)].map((_,i)=>`<button type="button" data-dot="${i}" aria-label="Titik ${i+1}" aria-pressed="false"></button>`).join('')}</div><button type="button" data-l="ok">Lanjut</button><button type="button" class="ghost" data-l="cancel"></button></dialog>`);
  const L=$('#lock'), pin=L.querySelector('input'), pad=L.querySelector('.pattern'); let type='pin', dots=[], job=null, tries=0, locked=false, drawing=false;
  const reset=()=>{ dots=[]; pin.value=''; pad.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false')); };
  const dot=b=>{ const n=b?.dataset?.dot; if(n===undefined||dots.includes(n)) return; dots.push(n); b.setAttribute('aria-pressed','true'); };
  pad.onpointerdown=e=>{ e.preventDefault(); reset(); drawing=true; dot(e.target); e.target.releasePointerCapture?.(e.pointerId); };
  pad.onpointermove=e=>{ if(drawing) dot(document.elementFromPoint(e.clientX,e.clientY)); };
  addEventListener('pointerup',()=>drawing=false);
  pad.onclick=e=>{ if(e.detail===0) dot(e.target); };
  const ask=(t,title,cancel,fn)=>{ type=t; job=fn; reset(); $('#lt').textContent=title; L.querySelector('p').textContent=t==='pin'?'Masukkan 6 angka.':'Hubungkan minimal 4 titik.'; pin.hidden=t!=='pin'; pad.hidden=t==='pin'; L.querySelector('[data-l=cancel]').textContent=cancel; if(!L.open) L.showModal(); if(t==='pin') pin.focus(); };
  const say=m=>{ reset(); L.querySelector('p').textContent=m; };
  const check=async v=>{ const c=mine(); return await hash(v,c.salt)===c.hash; };
  const save=c=>{ const all=read('ak-lock'); if(c) all[who()]=c; else delete all[who()]; localStorage.setItem('ak-lock',JSON.stringify(all)); paintLock(); };
  const unlock=()=>{ const c=mine(); if(!c||!token) return; locked=true; tries=0;
    ask(c.type,'Aplikasi terkunci','Lupa? Keluar dan masuk dengan password',async v=>{ if(await check(v)){ locked=false; L.close(); } else if(++tries>=5) forget(); else say(`Belum cocok. Sisa ${5-tries} percobaan.`); }); };
  const forget=()=>{ save(null); locked=false; L.close(); api('auth.logout').catch(()=>{}).finally(signOut); };
  const create=t=>{ let first=null; const step=v=>{ if(!first){ first=v; ask(t,t==='pin'?'Ulangi PIN':'Ulangi pola','Batal',step); } else if(v!==first){ first=null; ask(t,'Buat ulang','Batal',step); say('Tidak sama. Ulangi dari awal.'); } else { const salt=crypto.randomUUID(); hash(v,salt).then(h=>{ save({type:t,salt,hash:h}); L.close(); }); } }; ask(t,t==='pin'?'Buat PIN baru':'Buat pola baru','Batal',step); };
  L.addEventListener('cancel',e=>{ if(locked) e.preventDefault(); });
  L.addEventListener('close',()=>{ if(locked && token) setTimeout(()=>{ if(!L.open) L.showModal(); }); });
  L.querySelector('[data-l=ok]').onclick=()=>{ const v=type==='pin'?pin.value:dots.join('-'); if(type==='pin'?!/^\d{6}$/.test(v):dots.length<4) return say(type==='pin'?'PIN harus 6 angka.':'Minimal 4 titik.'); job(v); };
  L.querySelector('[data-l=cancel]').onclick=()=>locked?forget():L.close();
  let away=0; document.addEventListener('visibilitychange',()=>{ if(document.hidden) away=Date.now(); else if(away && Date.now()-away>30000 && !L.open) unlock(); });
  $('#applock').insertAdjacentHTML('beforeend',`<p id="lockstate"></p><p>Diminta saat aplikasi dibuka atau ditinggal lebih dari 30 detik. Berlaku di perangkat ini.</p><div class="cards"><button type="button" data-set="pin">${bi('123')}<span>Pakai PIN</span></button><button type="button" data-set="pattern">${bi('grid-3x3-gap')}<span>Pakai pola</span></button><button type="button" data-set="off">${bi('unlock')}<span>Matikan</span></button></div>`);
  function paintLock(){ const c=mine(); $('#lockstate').textContent='Status: '+(c?(c.type==='pin'?'PIN aktif':'Pola aktif'):'Belum aktif'); $('#applock [data-set=off]').hidden=!c; }

  document.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.note!==undefined) go(notes[b.dataset.note]);
    if(b.dataset.read!==undefined) mark([notes[b.dataset.read].id]);
    if(b.id==='readall') mark(notes.map(n=>n.id));
    if(b.dataset.sum!==undefined){ const box=b.parentElement, o=box.querySelector('output'); box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); o.classList.add('fade');
      setTimeout(()=>{ o.className=b.dataset.kind; o.textContent=`${b.dataset.label}: ${$('#app').classList.contains('masked')?'Rp ******':rp(+b.dataset.sum)}`; },220); }
    if(b.dataset.set){ const t=b.dataset.set, c=mine(), next=()=>t==='off'?(save(null),L.close()):create(t);
      if(!c) next(); else ask(c.type,'Masukkan kunci saat ini','Batal',async v=>{ if(await check(v)) next(); else say('Belum cocok.'); }); }
  });
  if(data){ build(); paintLock(); }
  unlock();
})();
