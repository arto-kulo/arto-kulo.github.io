(()=>{
  const icon = n => `<i class="bi bi-${n}" aria-hidden="true"></i>`;
  // Menu akun gaya dropdown
  document.body.insertAdjacentHTML('beforeend',`<div id="akun" popover class="akun-menu"><div class="am-head"><strong id="am-name"></strong><small id="am-user"></small></div>
<button type="button" class="am-item" data-am="profile">${icon('person')} Data diri</button><button type="button" class="am-item" data-am="password">${icon('key')} Ganti password</button>
<div class="am-theme" role="group" aria-label="Tema"><small>Tema</small><div>${[['','circle-half','Ikuti sistem'],['light','sun','Terang'],['dark','moon-stars','Gelap']].map(([v,i,l])=>`<button type="button" data-theme-set="${v}">${icon(i)}<span>${l}</span></button>`).join('')}</div></div></div>`);
  const menu=$('#akun'), out=$('#out'); out.className='am-item am-keluar'; menu.append(out);
  $('#theme').closest('label').hidden=true;
  const mark=()=>menu.querySelectorAll('[data-theme-set]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.themeSet===$('#theme').value));
  $('#me').setAttribute('popovertarget','akun');
  menu.addEventListener('toggle',()=>{ $('#am-name').textContent=data?.profile.full_name||''; $('#am-user').textContent=data?.profile.username||''; mark(); });
  menu.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.themeSet!==undefined){ $('#theme').value=b.dataset.themeSet; $('#theme').onchange({target:$('#theme')}); mark(); return; }
    menu.hidePopover();
    if(b.dataset.am){ $(b.dataset.am==='password'?'#pwdlg':'#profile').showModal(); }
  });
  // Data diri dan password: terkunci sampai tombol Ubah ditekan
  $('#pwedit').onclick=()=>{ $('#pwdlg fieldset').disabled=false; $('#pwdlg input[type=password]').focus(); };
  $('#pwdlg').addEventListener('close',()=>{ const f=$('#pwdlg form'); f.reset(); f.querySelector('fieldset').disabled=true; });
  $('#profile').addEventListener('close',()=>{ dropPhoto(); $('#pf').reset(); $('#pf fieldset').disabled=true; if(data) for(const k of ['full_name','email','phone']) $('#pf').elements[k].value=data.profile[k]||''; });
  // Ubah kategori dan beli/jual investasi
  const cf=$('[data-action="categories.create"]'); cf.dataset.create='categories.create';
  const addBtn=(ul,sel,attr,label,key)=>new MutationObserver(()=>ul.querySelectorAll(sel).forEach(b=>{ if(!b.parentElement.querySelector(`[${attr}]`)) b.insertAdjacentHTML('beforebegin',`<button type="button" class="ghost" ${attr}="${esc(b.dataset[key])}">${label}</button> `); })).observe(ul,{childList:true,subtree:true});
  addBtn($('#cats'),'[data-arch]','data-cat',icon('pencil')+' Ubah','arch');
  addBtn($('#l-investments'),'[data-del]','data-trade',icon('arrow-left-right')+' Beli / Jual','id');
  document.body.querySelector('#app').insertAdjacentHTML('beforeend',`<dialog class="sheet" id="trade"><button type="button" class="ghost x" aria-label="Tutup">${icon('x-lg')}</button><h2>Beli atau jual</h2><form data-action="investments.trade"><label>Aksi<select name="side"><option value="Buy">Beli</option><option value="Sell">Jual</option></select></label><label>Jumlah unit<input name="units" inputmode="decimal" required></label><label>Total (Rp)<input name="amount" class="rp" inputmode="numeric" required></label><label>Rekening<select name="account_id" class="acc" required></select></label><label>Tanggal<input type="date" name="date" required></label><button>${icon('check-lg')} Simpan</button></form></dialog>`);
  document.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.cat){ const c=data.categories.find(x=>x.category_id===b.dataset.cat); clearEdit(cf); Object.assign(cf.dataset,{id:c.category_id,action:'categories.update'}); cf.category_name.value=c.category_name; cf.category_type.value=c.category_type; cf.closest('dialog').showModal(); }
    if(b.dataset.trade){ const f=$('#trade form'); clearEdit(f); f.dataset.id=b.dataset.trade; f.querySelector('.acc').innerHTML=data.accounts.map(a=>`<option value="${esc(a.account_id)}">${esc(a.account_name)}</option>`).join(''); f.elements.date.value=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Jakarta'}); $('#trade').showModal(); }
  });
  // Logo, gambar Help Desk, jadwal dan pemulihan backup
  const apply=img=>{ if(img.LOGO) document.querySelectorAll('#logo img,#about img').forEach(i=>i.src='data:image/png;base64,'+img.LOGO);
    $('#hd .hd-img')?.remove(); if(img.HELP) $('#hd h2').insertAdjacentHTML('afterend',`<img class="hd-img" alt="Gambar Help Desk" src="data:image/png;base64,${esc(img.HELP)}">`); };
  try{ apply(JSON.parse(localStorage.getItem('ak-img'))||{}); }catch{}
  let fetched=false;
  const refresh=()=>api('image.get').then(r=>{ apply(r); try{ localStorage.setItem('ak-img',JSON.stringify(r)); }catch{} }).catch(()=>{});
  $('#me').addEventListener('click',()=>{ if(!fetched){ fetched=true; refresh(); } });
  $('#help').addEventListener('click',()=>{ if(token) refresh(); });
  window.systemTools=()=>{
    const s=$('#system'); if($('#brand')||!data.perms.includes('helpdesk.edit')) return;
    s.insertAdjacentHTML('beforeend',`<div id="brand">${[['LOGO','Ganti logo aplikasi'],['HELP','Gambar Help Desk']].map(([k,l])=>`<label>${l}<input type="file" accept="image/*" data-img="${k}"></label>`).join('')}
<label>Jadwal backup<select id="freq"><option value="Daily">Harian</option><option value="Weekly">Mingguan</option><option value="Off">Nonaktif</option></select></label><button type="button" id="sched">Simpan jadwal</button>
<label>Pulihkan dari backup<select id="bfile"></select></label><label>Ketik PULIHKAN<input id="bok" autocapitalize="characters"></label><button type="button" id="restore">${icon('arrow-counterclockwise')} Pulihkan data</button></div>`);
    api('backup.list').then(l=>$('#bfile').innerHTML=l.map(f=>`<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('')).catch(()=>{});
    s.querySelectorAll('[data-img]').forEach(i=>i.onchange=()=>{ const file=i.files[0]; if(file) run(i,async()=>{
      const bmp=await createImageBitmap(file), c=document.createElement('canvas'), k=Math.min(1,192/Math.max(bmp.width,bmp.height)); c.width=bmp.width*k; c.height=bmp.height*k; c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
      await api('image.save',{kind:i.dataset.img,data:c.toDataURL('image/png').split(',')[1]}); i.value=''; await refresh(); return 'Gambar tersimpan.'; }); });
    $('#sched').onclick=e=>run(e.currentTarget,async()=>{ await api('backup.schedule',{frequency:$('#freq').value}); return 'Jadwal tersimpan.'; });
    $('#restore').onclick=e=>run(e.currentTarget,async()=>{ await api('backup.restore',{file_id:$('#bfile').value,confirm:$('#bok').value}); store.clear(); await load(); return 'Data dipulihkan.'; });
  };
})();
