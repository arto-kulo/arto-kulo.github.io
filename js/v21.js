(()=>{
  const bi=n=>`<i class="bi bi-${n}" aria-hidden="true"></i>`;
  const read=k=>{ try{ return JSON.parse(localStorage.getItem(k))||{}; }catch{ return {}; } };
  const who=()=>data?.profile.username||localStorage.getItem('ak-user')||'';

  // Notifikasi: belum dibaca / sudah dibaca, dan tautan ke formnya
  let notes=[];
  const seen=()=>data?.read||[];
  // Status dibaca tersimpan di akun, sama di semua perangkat
  const mark=ids=>{ const fresh=ids.filter(x=>!seen().includes(x)); if(!fresh.length) return; data.read=[...seen(),...fresh]; paint();
    api('notif.read',{ids:fresh}).catch(()=>$('#msg').textContent='Status dibaca belum tersimpan. Periksa koneksi.'); };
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
  let synced=0;
  const resync=async()=>{ if(!data||!token||Date.now()-synced<5000) return; synced=Date.now();
    try{ const f=await api('app.bootstrap'); data.read=f.read; build(); }catch{} };
  $('#bell').addEventListener('click',resync);
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) resync(); });
  $('#akun').insertAdjacentHTML('beforeend','<small class="ver">ArtoKulo versi 24</small>');
  const baseUi=ui; window.ui=()=>{ baseUi(); build(); syncLock(); paintLock(); };
  function go(n){
    mark([n.id]); $('#notif').close(); show(n.view);
    const sec=secs(n.view).find(s=>s.dataset.title===n.title); if(!sec) return; open_(n.view,sec);
    if(n.click) sec.querySelector(n.click)?.click();
    else { sec.querySelector('.plus').click(); const f=sec.querySelector('form'); f.elements.period.value=n.budget.period; f.elements.category_id.value=n.budget.category_id; f.elements.amount.value=fmt(n.budget.amount); }
  }

  // Rekap per tanggal di beranda
  const KIND=[['Income','arrow-down-circle','Pemasukan'],['Expense','arrow-up-circle','Pengeluaran'],['Transfer','arrow-left-right','Transfer']];
  window.dayHead=(d,days)=>`<div class="day"><h3>${esc(d)}</h3>${KIND.map(([t,i,l])=>`<button type="button" class="${t}" data-sum="${days[d]?.[t]||0}" data-label="${l}" data-kind="${t}" aria-pressed="false" aria-label="${l} tanggal ${esc(d)}">${bi(i)}</button>`).join('')}<output></output></div>`;

  // Kunci aplikasi: tersimpan di akun, diminta hanya saat aplikasi dibuka ulang dalam keadaan masih login
  const hash=async(secret,salt)=>{ const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),'PBKDF2',false,['deriveBits']);
    return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256)))); };
  const mine=()=>{ const c=read('ak-lock2'); return c.hash?c:null; };
  let cold=!!token && !sessionStorage.getItem('ak-open'), locked=false, type='pin', value=[], job=null, tries=0, drawing=false, busy=false;
  const keys=['1','2 ABC','3 DEF','4 GHI','5 JKL','6 MNO','7 PQRS','8 TUV','9 WXYZ','','0','del'];
  document.body.insertAdjacentHTML('beforeend',`<dialog id="lock" aria-labelledby="lt">${bi('lock-fill')}<h2 id="lt" tabindex="-1"></h2><p role="status"></p><div class="pins" aria-hidden="true">${'<i></i>'.repeat(6)}</div>
<div class="pad">${keys.map(k=>{ const [n,a]=k.split(' '); return k===''?'<span></span>':k==='del'?`<button type="button" data-key="del" aria-label="Hapus angka">${bi('backspace')}</button>`:`<button type="button" data-key="${n}">${n}<small>${a||''}</small></button>`; }).join('')}</div>
<div class="pattern"><svg viewBox="0 0 3 3" aria-hidden="true"><polyline/></svg>${[...Array(9)].map((_,i)=>`<button type="button" data-dot="${i}" aria-label="Titik ${i+1}" aria-pressed="false"></button>`).join('')}</div>
<div class="lockfoot"><button type="button" data-l="forgot">Lupa?</button><button type="button" data-l="cancel">Batal</button></div></dialog>`);
  const L=$('#lock'), pins=L.querySelector('.pins'), pad=L.querySelector('.pad'), pat=L.querySelector('.pattern'), line=pat.querySelector('polyline');
  const paintValue=()=>{ [...pins.children].forEach((d,i)=>d.classList.toggle('on',i<value.length));
    pat.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',value.includes(b.dataset.dot))); line.setAttribute('points',type==='pattern'?value.map(n=>`${n%3+.5},${Math.floor(n/3)+.5}`).join(' '):''); };
  const reset=()=>{ value=[]; paintValue(); };
  const say=m=>{ reset(); L.querySelector('p').textContent=m; };
  const submit=async()=>{ if(busy) return; if(type==='pattern'&&value.length<4) return say('Hubungkan minimal 4 titik.'); busy=true; try{ await job(value.join(type==='pin'?'':'-')); }finally{ busy=false; } };
  const ask=(t,title,fn,hint)=>{ type=t; $('#lock').dataset.type=t; job=fn; reset(); $('#lt').textContent=title; L.querySelector('p').textContent=hint||(t==='pin'?'Masukkan 6 angka.':'Gambar pola Anda.');
    pins.hidden=pad.hidden=t!=='pin'; pat.hidden=t==='pin'; L.querySelector('[data-l=forgot]').style.visibility=locked?'visible':'hidden'; if(!L.open) L.showModal(); $('#lt').focus(); };
  const digit=k=>{ if(busy) return; if(k==='del') value.pop(); else if(value.length<6) value.push(k); paintValue(); if(value.length===6) setTimeout(submit,120); };
  pad.onclick=e=>{ const k=e.target.closest('[data-key]')?.dataset.key; if(k) digit(k); };
  L.addEventListener('keydown',e=>{ if(type!=='pin') return; if(/^\d$/.test(e.key)) digit(e.key); if(e.key==='Backspace') digit('del'); });
  const dot=b=>{ const n=b?.dataset?.dot; if(n===undefined||value.includes(n)) return; value.push(n); paintValue(); };
  pat.onpointerdown=e=>{ e.preventDefault(); if(busy) return; reset(); drawing=true; dot(e.target); e.target.releasePointerCapture?.(e.pointerId); };
  pat.onpointermove=e=>{ if(drawing) dot(document.elementFromPoint(e.clientX,e.clientY)); };
  addEventListener('pointerup',()=>{ if(!drawing) return; drawing=false; if(value.length) submit(); });
  // Keyboard: tekan titik satu per satu, tekan titik terakhir sekali lagi untuk selesai
  pat.onclick=e=>{ if(e.detail!==0) return; if(value.at(-1)===e.target.dataset.dot) submit(); else dot(e.target); };
  const check=async v=>{ const c=mine(); return c ? await hash(v,c.salt)===c.hash : true; };
  const save=async c=>{ try{ await api('lock.set',c||{type:'off'}); if(c) localStorage.setItem('ak-lock2',JSON.stringify(c)); else localStorage.removeItem('ak-lock2'); data.lock=c; paintLock(); $('#msg').textContent=c?'Kunci aplikasi tersimpan di akun Anda.':'Perubahan kunci sudah tersimpan.'; }catch(e){ $('#msg').textContent='Kunci belum berhasil disimpan. Periksa koneksi lalu coba lagi.'; } };
  const open_app=()=>{ locked=false; sessionStorage.setItem('ak-open','1'); L.close(); };
  const unlock=()=>{ const c=mine(); if(!c||!token) return; locked=true; cold=false; tries=0;
    ask(c.type,c.type==='pin'?'Masukkan PIN':'Gambar pola',async v=>{ if(await check(v)) open_app(); else if(++tries>=5) forget(); else say(`Belum cocok. Sisa ${5-tries} percobaan.`); }); };
  const forget=()=>{ locked=false; L.close(); api('auth.logout').catch(()=>{}).finally(signOut); };
  const create=t=>{ let first=null; const step=async v=>{ if(!first){ first=v; ask(t,t==='pin'?'Ulangi PIN':'Ulangi pola',step); } else if(v!==first){ first=null; ask(t,t==='pin'?'Buat PIN baru':'Buat pola baru',step,'Tidak sama. Ulangi dari awal.'); } else { const salt=crypto.randomUUID(), h=await hash(v,salt); L.close(); await save({type:t,salt,hash:h}); } }; ask(t,t==='pin'?'Buat PIN baru':'Buat pola baru',step); };
  L.addEventListener('cancel',e=>{ if(locked) e.preventDefault(); });
  L.addEventListener('close',()=>{ if(locked && token) setTimeout(()=>{ if(!L.open) L.showModal(); }); });
  L.querySelector('[data-l=forgot]').onclick=forget;
  L.querySelector('[data-l=cancel]').onclick=()=>locked?reset():L.close();
  const baseOut=uiOut; window.uiOut=()=>{ locked=false; cold=false; sessionStorage.removeItem('ak-open'); localStorage.removeItem('ak-lock2'); baseOut(); };
  // Data segar dari server: samakan kunci dengan akun
  function syncLock(){ if(data.cached) return; if(data.lock) localStorage.setItem('ak-lock2',JSON.stringify(data.lock)); else localStorage.removeItem('ak-lock2');
    if(cold){ cold=false; if(data.lock) return unlock(); } if(!locked) sessionStorage.setItem('ak-open','1'); }
  $('#applock').insertAdjacentHTML('beforeend',`<p id="lockstate"></p><p>Tersimpan di akun. Diminta saat aplikasi ditutup lalu dibuka lagi dan Anda masih masuk (centang Ingat saya).</p><div class="cards"><button type="button" data-set="pin">${bi('123')}<span>Pakai PIN</span></button><button type="button" data-set="pattern">${bi('grid-3x3-gap')}<span>Pakai pola</span></button><button type="button" data-set="off">${bi('unlock')}<span>Matikan</span></button></div>`);
  function paintLock(){ const c=mine(); $('#lockstate').textContent='Status: '+(c?(c.type==='pin'?'PIN aktif':'Pola aktif'):'Belum aktif'); $('#applock [data-set=off]').hidden=!c; }

  document.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.note!==undefined) go(notes[b.dataset.note]);
    if(b.dataset.read!==undefined) mark([notes[b.dataset.read].id]);
    if(b.id==='readall') mark(notes.map(n=>n.id));
    if(b.dataset.sum!==undefined){ const box=b.parentElement, o=box.querySelector('output'); box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); o.classList.add('fade');
      clearTimeout(o.hideTimer); o.hideTimer=setTimeout(()=>{ o.classList.add('fade'); setTimeout(()=>{ o.textContent=''; o.className=''; b.setAttribute('aria-pressed','false'); },250); },5000);
      setTimeout(()=>{ o.className=b.dataset.kind; o.textContent=`${b.dataset.label}: ${$('#app').classList.contains('masked')?'Rp ******':rp(+b.dataset.sum)}`; },220); }
    if(b.dataset.set){ const t=b.dataset.set, c=mine(), next=()=>t==='off'?(L.close(),save(null)):create(t);
      if(!c) next(); else ask(c.type,'Masukkan kunci saat ini',async v=>{ if(await check(v)) next(); else say('Belum cocok.'); }); }
  });
  if(data){ build(); syncLock(); paintLock(); }
  if(cold) { if(mine()) unlock(); }
})();
