(()=>{
  const icon=n=>`<i class="bi bi-${n}" aria-hidden="true"></i>`;
  // Pengaturan gestur (tersimpan per perangkat)
  window.gest=()=>{ try{ return {main:true,sub:true,subsub:true,...JSON.parse(localStorage.getItem('ak-gest'))}; }catch{ return {main:true,sub:true,subsub:true}; } };
  $('#gesture').insertAdjacentHTML('beforeend','<p>Geser layar ke kiri atau kanan untuk berpindah. Pilih di bagian mana gestur aktif.</p>'+[['main','Menu utama'],['sub','Sub menu'],['subsub','Sub-sub menu']].map(([k,l])=>`<label class="switch"><span>${l}</span><input type="checkbox" role="switch" data-g="${k}"${gest()[k]?' checked':''}></label>`).join(''));
  $('#gesture').addEventListener('change',e=>{ const k=e.target.dataset.g; if(!k) return; localStorage.setItem('ak-gest',JSON.stringify({...gest(),[k]:e.target.checked})); });
  // Kunci latar selama pop-up terbuka
  let y=null;
  new MutationObserver(()=>{
    const open=!!document.querySelector('dialog[open]:not(#tour)'), s=document.body.style;
    if(open && y===null){ y=scrollY; Object.assign(s,{position:'fixed',top:-y+'px',left:'0',right:'0'}); }
    else if(!open && y!==null){ Object.assign(s,{position:'',top:'',left:'',right:''}); scrollTo(0,y); y=null; }
  }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  // Pop-up mengikuti area yang terlihat saat keyboard muncul (iPhone)
  const vv=window.visualViewport;
  if(vv){ const fit=()=>{ const s=document.documentElement.style; s.setProperty('--vvt',vv.offsetTop+'px'); s.setProperty('--vvh',vv.height+'px'); }; vv.addEventListener('resize',fit); vv.addEventListener('scroll',fit); fit(); }
  // Tombol form tidak mengambil fokus, agar keyboard tidak menutup dan menggeser tombol sebelum klik diterima
  document.addEventListener('mousedown',e=>{ if(e.target.closest('form button, dialog button')) e.preventDefault(); });
  // Tombol Simpan mengikuti status terkunci
  window.syncBars=()=>document.querySelectorAll('.formbar').forEach(b=>b.querySelector('button:not([type=button])').disabled=b.closest('form').querySelector('fieldset').disabled);
  document.querySelectorAll('.formbar').forEach(b=>new MutationObserver(syncBars).observe(b.closest('form').querySelector('fieldset'),{attributeFilter:['disabled']}));
  syncBars();
  // Info rumus
  $('#app').insertAdjacentHTML('beforeend',`<dialog id="rumus" aria-label="Cara hitung"><button type="button" class="ghost x" aria-label="Tutup">${icon('x-lg')}</button><h2>Cara hitung</h2><p><b>Selisih</b><br>Pemasukan dikurangi pengeluaran bulan ini.</p><p><b>Kekayaan bersih</b><br>Saldo rekening + aset + investasi + piutang, dikurangi kewajiban.</p></dialog>`);
  $('#info').onclick=()=>$('#rumus').showModal();
  // Warna, ikon, dan judul pesan
  new MutationObserver(()=>{
    const m=$('#msg').textContent; if(!m) return;
    const [type,ic,title]= /sepertinya|peringatan/i.test(m)?['warn','exclamation-triangle-fill','Perlu dicek']
      : /(tersimpan|disimpan|berhasil|ditambahkan|diarsipkan|dibayar|dibatalkan|dipulihkan|terbaca)(?!.*(belum|gagal))/i.test(m) && !/belum|gagal|tidak/i.test(m)?['ok','check-circle-fill','Berhasil']
      : ['bad','x-circle-fill','Belum berhasil'];
    const t=$('#toast'); t.dataset.type=type; t.querySelector(':scope>i').className='bi bi-'+ic; let h=t.querySelector('h2'); if(!h){ h=document.createElement('h2'); $('#msg').before(h); } h.textContent=title;
  }).observe($('#msg'),{childList:true});
})();
