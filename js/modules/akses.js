(()=>{
  if(!data.perms.includes('users.manage')) return;
  const icon=n=>`<i class="bi bi-${n}" aria-hidden="true"></i>`;
  const MOD={dashboard:'Beranda',accounts:'Rekening',categories:'Kategori',transactions:'Transaksi',users:'Pengguna',budgets:'Anggaran',goals:'Tujuan',assets:'Aset',liabilities:'Kewajiban',receivables:'Piutang',bills:'Tagihan',investments:'Investasi',smartscan:'Smart Scan',reports:'Laporan',helpdesk:'Help Desk',backup:'Backup'};
  const ACT={view:'lihat',create:'tambah',edit:'ubah',delete:'arsipkan'};
  const STATUS={SUCCESS:['ok','check-circle','Berhasil'],FAILED:['bad','x-circle','Gagal'],DENIED:['warn','exclamation-triangle','Ditolak']};
  const name=p=>{ const [m,a]=p.split('.'); return `${MOD[m]||m}: ${ACT[a]||a}`; };
  let r={users:[],roles:[],perms:[],audit:[]};
  const sec=$('#access'), root=document.createElement('div'); sec.append(root);
  const lists={}, pages={};
  const els=['users','roles','audit'].map(k=>{ const ul=lists[k]=document.createElement('ul'); const w=document.createElement('div'); w.append(ul); pages[k]=tools(ul,false,()=>show_(k)); return w; });
  panels(root,[['users','Pengguna','people',[els[0]]],['roles','Role & izin','shield-check',[els[1]]],['audit','Audit log','clock-history',[els[2]]]]);
  const back=sec.querySelector('[data-back]'), bar=document.createElement('div'); bar.className='bar'; back.before(bar); bar.append(back);
  bar.insertAdjacentHTML('beforeend',`<button type="button" class="plus" data-x="new" aria-label="Tambah role">${icon('plus-lg')}</button>`);
  $('#app').insertAdjacentHTML('beforeend',`<dialog id="akd" class="sheet"><button type="button" class="ghost x" aria-label="Tutup">${icon('x-lg')}</button><h2></h2><div></div></dialog>`);
  const dlg=$('#akd'), open=(title,html)=>{ dlg.querySelector('h2').textContent=title; dlg.lastElementChild.innerHTML=html; dlg.showModal(); };
  const roleName=id=>r.roles.find(x=>x.id===id)?.name||'Tanpa role';
  const btns=(kind,id,label,edit,del)=>`<div class="acts">${[['detail','eye','Detail',true],['edit','pencil','Ubah',edit],['del','trash','Hapus',del]].filter(x=>x[3]).map(([a,i,l])=>`<button type="button" class="ghost" data-x="${a}" data-kind="${kind}" data-id="${esc(id)}" aria-label="${l} ${esc(label)}">${icon(i)} ${l}</button>`).join('')}</div>`;
  const ROW={
    users:u=>`<strong>${esc(u.name)}</strong> <span class="badge info">${esc(roleName(u.role))}</span><br><small>${esc(u.username)}, ${u.status==='Active'?'Aktif':'Nonaktif'}</small>${btns('user',u.id,u.name,u.id!==r.me,u.id!==r.me)}`,
    roles:x=>`<strong>${esc(x.name)}</strong><br><small>${x.perms.length} izin, ${r.users.filter(u=>u.role===x.id).length} pengguna</small>${btns('role',x.id,x.name,x.id!=='ROLE-SUPER',!x.system)}`,
    audit:a=>{ const [c,i,l]=STATUS[a.status]||['info','info-circle',a.status]; return `<strong>${esc(a.action)}</strong> <span class="badge ${c}">${icon(i)} ${esc(l)}</span><br><small>${esc(a.user)}, ${esc(new Date(a.at).toLocaleString('id-ID'))}</small>`; }
  };
  function show_(k){
    const s=pages[k], hit=r[k].filter(x=>{ const d=document.createElement('div'); d.innerHTML=ROW[k](x); d.querySelector('.acts')?.remove(); return d.textContent.toLowerCase().includes(s.q.toLowerCase()); });
    s.pages=Math.max(1,Math.ceil(hit.length/s.size)); s.page=Math.min(s.page,s.pages);
    lists[k].innerHTML=hit.slice((s.page-1)*s.size,s.page*s.size).map(x=>`<li class="ucard">${ROW[k](x)}</li>`).join('')||'<li>Tidak ada data.</li>'; s.info();
  }
  const draw=async()=>{ r=await api('users.list'); Object.keys(lists).forEach(show_); };
  const act=(b,job,msg)=>run(b,async()=>{ await job(); dlg.close(); await draw(); return msg; });
  document.addEventListener('click',e=>{ const b=e.target.closest('[data-x]'); if(!b) return;
    const {x,kind,id}=b.dataset, u=r.users.find(v=>v.id===id), role=r.roles.find(v=>v.id===id);
    if(x==='new'){ open('Tambah role',`<label>Nama role<input id="rname" maxlength="30"></label><button type="button" data-x="save-new">${icon('check-lg')} Simpan</button>`); }
    if(x==='save-new') act(b,()=>api('roles.create',{role_name:$('#rname').value}),'Role ditambahkan. Atur izinnya lewat Ubah.');
    if(x==='detail'){ const perms=(kind==='user'?r.roles.find(v=>v.id===u.role):role)?.perms||[]; open(kind==='user'?`${u.name}: ${roleName(u.role)}`:role.name,'<ul>'+(perms.map(p=>`<li>${icon('check-circle-fill')} ${esc(name(p))}</li>`).join('')||'<li>Belum ada izin.</li>')+'</ul>'); }
    if(x==='edit' && kind==='user') open('Ubah '+u.name,`<label>Role<select id="urole">${r.roles.map(v=>`<option value="${esc(v.id)}"${v.id===u.role?' selected':''}>${esc(v.name)}</option>`).join('')}</select></label><label>Status<select id="ustat"><option value="Active">Aktif</option><option value="Inactive"${u.status!=='Active'?' selected':''}>Nonaktif</option></select></label><label>Password baru (kosongkan jika tetap)<input type="password" id="upw" autocomplete="new-password"></label><button type="button" data-x="save-user" data-id="${esc(id)}">${icon('check-lg')} Simpan</button>`);
    if(x==='save-user') act(b,()=>api('users.update',{id,role_id:$('#urole').value,status:$('#ustat').value,new_password:$('#upw').value}),'Pengguna disimpan.');
    if(x==='edit' && kind==='role') open('Izin '+role.name,r.perms.map(p=>`<label class="chk"><input type="checkbox" value="${esc(p)}"${role.perms.includes(p)?' checked':''}> ${esc(name(p))}</label>`).join('')+`<button type="button" data-x="save-role" data-id="${esc(id)}">${icon('check-lg')} Simpan izin</button>`);
    if(x==='save-role') act(b,()=>api('roles.save',{id,perms:[...dlg.querySelectorAll(':checked')].map(i=>i.value)}),'Izin disimpan.');
    if(x==='del'){ const d=$('#ask'); d.querySelector('p').textContent=`Hapus ${kind==='user'?'pengguna '+u.name:'role '+role.name}?`; d.showModal();
      $('#yes').onclick=()=>{ d.close(); act(b,()=>api(kind==='user'?'users.delete':'roles.delete',{id}),'Berhasil dihapus.'); }; }
  });
  onOpen(sec,()=>draw().catch(e=>$('#msg').textContent=e.message));
})();
