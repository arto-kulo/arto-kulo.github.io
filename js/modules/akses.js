(()=>{
  if(!data.perms.includes('users.manage')) return;
  const box=$('#access'); box.insertAdjacentHTML('beforeend','<div></div>');
  const opt=(list,v)=>list.map(([k,l])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(l)}</option>`).join('');
  const MOD={dashboard:'Beranda',accounts:'Rekening',categories:'Kategori',transactions:'Transaksi',users:'Pengguna',budgets:'Anggaran',goals:'Tujuan',assets:'Aset',liabilities:'Kewajiban',receivables:'Piutang',bills:'Tagihan',investments:'Investasi',smartscan:'Smart Scan',reports:'Laporan',helpdesk:'Help Desk',backup:'Backup'};
  const ACT={view:'lihat',create:'tambah',edit:'ubah',delete:'arsipkan'};
  async function draw(){
    const r=await api('users.list'), roles=r.roles.map(x=>[x.id,x.name]);
    box.lastElementChild.innerHTML='<div data-panel="users">'+r.users.map(u=>`<details><summary>${esc(u.name)} (${esc(u.username)})</summary><div data-user="${esc(u.id)}"><label>Role<select name="role">${opt(roles,u.role)}</select></label><label>Status<select name="status">${opt([['Active','Aktif'],['Inactive','Nonaktif']],u.status)}</select></label><label>Password baru (kosongkan jika tetap)<input type="password" name="pw" autocomplete="new-password"></label><button type="button" data-act="user">Simpan pengguna</button></div></details>`).join('')
      +'</div><div data-panel="roles">'+r.roles.filter(x=>x.id!=='ROLE-SUPER').map(x=>`<details><summary>${esc(x.name)}</summary><div data-role="${esc(x.id)}">${r.perms.map(p=>{const [m,a]=p.split('.');return `<label><input type="checkbox" value="${esc(p)}"${x.perms.includes(p)?' checked':''}> ${esc(MOD[m]||m)}: ${ACT[a]||a}</label>`}).join('')}<button type="button" data-act="role">Simpan izin</button></div></details>`).join('')
      +'<label>Role baru<input id="rname" maxlength="30"></label><button type="button" data-act="new">Tambah role</button></div><div data-panel="audit"><ul>'+r.audit.map(a=>`<li><small>${esc(new Date(a.at).toLocaleString('id-ID'))}</small><br>${esc(a.user)}: ${esc(a.action)} (${esc(a.status)})</li>`).join('')+'</ul></div>';
    const root=box.lastElementChild, el=k=>[root.querySelector(`[data-panel=${k}]`)];
    panels(root,[['users','Pengguna','people',el('users')],['roles','Role & izin','shield-check',el('roles')],['audit','Audit log','clock-history',el('audit')]]);
  }
  box.addEventListener('click',e=>{ const b=e.target.closest('[data-act]'); if(!b) return; const d=b.parentElement; run(b,async()=>{
    if(b.dataset.act==='user') await api('users.update',{id:d.dataset.user,role_id:d.querySelector('[name=role]').value,status:d.querySelector('[name=status]').value,new_password:d.querySelector('[name=pw]').value});
    else if(b.dataset.act==='role') await api('roles.save',{id:d.dataset.role,perms:[...d.querySelectorAll(':checked')].map(i=>i.value)});
    else await api('roles.create',{role_name:$('#rname').value});
    await draw(); return 'Tersimpan.';
  }); });
  draw().catch(e=>$('#msg').textContent=e.message);
})();
