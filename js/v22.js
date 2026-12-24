(()=>{
  // Batal (kiri) dan Simpan (kanan) pada setiap form tambah
  for(const form of document.querySelectorAll('dialog.sheet form, #tf, #trade form')){
    const save=form.querySelector('button:not([type=button])'); if(!save || save.closest('.actbar')) continue;
    const bar=document.createElement('div'); bar.className='actbar';
    bar.innerHTML='<button type="button" class="ghost" data-batal><i class="bi bi-x-lg" aria-hidden="true"></i> Batal</button>';
    save.before(bar); bar.append(save);
  }
  document.addEventListener('click',e=>{ const b=e.target.closest('[data-batal]'); if(!b) return; const f=b.closest('form'), d=f.closest('dialog');
    if(d){ clearEdit(f); d.close(); } else { store.clearDraft(); compose('Expense'); show('home'); } });
})();
