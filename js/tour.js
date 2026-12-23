// Tur pengenalan saat pertama kali masuk, bisa dilewati
(()=>{
  const STEPS=[['#total','Total saldo','Jumlah saldo dari semua rekening Anda.'],['#eye','Sembunyikan nominal','Tutup angka saat berada di tempat umum.'],['#ov','Overview','Lihat grafik uang masuk, keluar, dan transfer.'],['.quick','Aksi cepat','Catat pemasukan, pengeluaran, atau transfer.'],['nav [data-go=trx]','Transaksi','Cari dan lihat riwayat transaksi.'],['nav [data-go=scan]','Smart Scan','Foto struk agar isian terisi otomatis.'],['nav [data-go=budget]','Anggaran','Atur anggaran dan tujuan keuangan.'],['nav [data-go=more]','Lainnya','Rekening, aset, tagihan, laporan, dan lainnya.'],['#me','Akun','Data diri, password, tema, dan keluar.']];
  document.body.insertAdjacentHTML('beforeend','<dialog id="tour" aria-labelledby="tt"><div class="hole"></div><div class="tip"><small></small><h2 id="tt"></h2><p></p><button type="button" class="ghost" data-t="skip">Lewati</button><button type="button" data-t="next">Lanjut</button></div></dialog>');
  const d=$('#tour'), hole=d.querySelector('.hole'), tip=d.querySelector('.tip'); let i=0;
  const key=()=>'ak-tour-'+(data?.profile.username||'');
  function place(){
    const [sel,title,text]=STEPS[i], el=$(sel); el.scrollIntoView({block:'nearest'});
    const r=el.getBoundingClientRect(); Object.assign(hole.style,{left:r.left-6+'px',top:r.top-6+'px',width:r.width+12+'px',height:r.height+12+'px'});
    tip.querySelector('small').textContent=`${i+1} dari ${STEPS.length}`; tip.querySelector('h2').textContent=title; tip.querySelector('p').textContent=text;
    const above=r.top>innerHeight/2; tip.style.top=above?'auto':r.bottom+16+'px'; tip.style.bottom=above?innerHeight-r.top+16+'px':'auto';
    tip.querySelector('[data-t=next]').textContent=i===STEPS.length-1?'Selesai':'Lanjut';
  }
  window.startTour=()=>{ i=0; show('home'); scrollTo(0,0); d.showModal(); place(); };
  d.addEventListener('click',e=>{ const t=e.target.closest('[data-t]')?.dataset.t; if(!t) return; if(t==='skip'||i===STEPS.length-1) d.close(); else { i++; place(); } });
  d.addEventListener('close',()=>localStorage.setItem(key(),'1'));
  addEventListener('resize',()=>d.open&&place());
  const check=()=>{ if(document.body.classList.contains('in') && data && !localStorage.getItem(key()) && !d.open) setTimeout(()=>{ if(data && !d.open) startTour(); },600); };
  new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['class']}); check();
  $('#akun #out')?.insertAdjacentHTML('beforebegin','<button type="button" class="am-item" id="retour"><i class="bi bi-signpost-split" aria-hidden="true"></i> Lihat tur aplikasi</button>');
  $('#retour')?.addEventListener('click',()=>{ $('#akun').hidePopover(); startTour(); });
})();
