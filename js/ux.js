(()=>{
  const icon=n=>`<i class="bi bi-${n}" aria-hidden="true"></i>`;
  // Pengaturan gestur (tersimpan per perangkat)
  window.gest=()=>{ try{ return {main:true,sub:true,subsub:true,...JSON.parse(localStorage.getItem('ak-gest'))}; }catch{ return {main:true,sub:true,subsub:true}; } };
  $('#gesture').insertAdjacentHTML('beforeend','<p>Geser layar ke kiri atau kanan untuk berpindah. Pilih di bagian mana gestur aktif.</p>'+[['main','Menu utama'],['sub','Sub menu'],['subsub','Sub-sub menu']].map(([k,l])=>`<label class="switch"><span>${l}</span><input type="checkbox" role="switch" data-g="${k}"${gest()[k]?' checked':''}></label>`).join(''));
  $('#gesture').addEventListener('change',e=>{ const k=e.target.dataset.g; if(!k) return; const g={...gest(),[k]:e.target.checked}; localStorage.setItem('ak-gest',JSON.stringify(g));
    api('settings.gest',g).then(()=>{ data.gest=JSON.stringify(g); }).catch(()=>$('#msg').textContent='Pengaturan gestur belum tersimpan. Periksa koneksi lalu coba lagi.'); });
  window.syncGest=()=>document.querySelectorAll('[data-g]').forEach(i=>i.checked=gest()[i.dataset.g]);
  // Latar tidak ikut bergeser saat pop-up terbuka
  document.addEventListener('touchmove',e=>{ if(!document.querySelector('dialog[open]:not(#tour)') || e.target.closest('canvas,input[type=range]')) return;
    let n=e.target.closest('.icons')||e.target.closest('dialog'); if(!n || n.scrollHeight<=n.clientHeight) e.preventDefault(); },{passive:false});
  // Tombol form tidak mengambil fokus, agar keyboard tidak menutup dan menggeser tombol sebelum klik diterima
  document.addEventListener('mousedown',e=>{ if(e.target.closest('form button, dialog button')) e.preventDefault(); });
  // Tombol Simpan mengikuti status terkunci
  window.syncBars=()=>document.querySelectorAll('.formbar').forEach(b=>b.querySelector('button:not([type=button])').disabled=b.closest('form').querySelector('fieldset').disabled);
  document.querySelectorAll('.formbar').forEach(b=>new MutationObserver(syncBars).observe(b.closest('form').querySelector('fieldset'),{attributeFilter:['disabled']}));
  syncBars();
  // Info rumus
  $('#app').insertAdjacentHTML('beforeend',`<dialog id="rumus" aria-label="Cara hitung"><button type="button" class="ghost x" aria-label="Tutup">${icon('x-lg')}</button><h2>Cara hitung</h2><p><b>Selisih</b><br>Pemasukan dikurangi pengeluaran bulan ini.</p><p><b>Kekayaan bersih</b><br>Saldo rekening + aset + investasi + piutang, dikurangi kewajiban.</p></dialog>`);
  $('#info').onclick=()=>$('#rumus').showModal();
  document.body.insertAdjacentHTML('beforeend',`<div id="snack" popover="manual" role="status">${icon('check-circle-fill')}<span></span><b></b></div>`);
  const sn=$('#snack');
  // 4 detik, tambah 1 detik tiap 10 kata; jeda saat disorot
  function snack(m){ if(sn.matches(':popover-open')) sn.hidePopover(); sn.querySelector('span').textContent=m;
    const bar=sn.querySelector('b'), fresh=bar.cloneNode(); fresh.style.animationDuration=Math.min(8,4+Math.floor(m.split(/\s+/).length/10))+'s';
    fresh.onanimationend=()=>{ if(sn.matches(':popover-open')) sn.hidePopover(); }; bar.replaceWith(fresh); sn.showPopover(); }
  $('#toast').insertAdjacentHTML('beforeend','<button type="button" class="tutup x">Tutup</button>');
  $('#ask').insertAdjacentHTML('afterbegin',`<button type="button" class="ghost x" aria-label="Tutup">${icon('x-lg')}</button>`);
  // Fokus langsung ke username saat halaman masuk tampil
  const login=$('#login'), focusUser=()=>{ if(!login.hidden) setTimeout(()=>login.elements.username.focus(),50); };
  login.elements.username.autofocus=true; new MutationObserver(focusUser).observe(login,{attributes:true,attributeFilter:['hidden']}); focusUser();
  // Warna, ikon, dan judul pesan
  new MutationObserver(()=>{
    const m=$('#msg').textContent; if(!m) return;
    const [type,ic,title]= /sepertinya|peringatan/i.test(m)?['warn','exclamation-triangle-fill','Perlu dicek']
      : /(tersimpan|disimpan|berhasil|ditambahkan|diarsipkan|dibayar|dibatalkan|dipulihkan|terbaca)(?!.*(belum|gagal))/i.test(m) && !/belum|gagal|tidak/i.test(m)?['ok','check-circle-fill','Berhasil']
      : ['bad','x-circle-fill','Belum berhasil'];
    const t=$('#toast');
    if(type==='ok'){ if(t.open) t.close(); snack(m); return; }
    t.dataset.type=type; t.querySelector(':scope>i').className='bi bi-'+ic; let h=t.querySelector('h2'); if(!h){ h=document.createElement('h2'); $('#msg').before(h); } h.textContent=title; if(!t.open) t.showModal();
  }).observe($('#msg'),{childList:true});
})();
