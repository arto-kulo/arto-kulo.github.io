(()=>{
  const s=$('[data-view=scan] section');
  s.querySelector('p').textContent='Foto struk Anda, lalu periksa hasilnya sebelum disimpan. Pastikan total dan tanggal terlihat jelas.';
  s.insertAdjacentHTML('beforeend',`<div class="cards">${[['cam','camera-fill','Jepret struk'],['gal','image','Pilih dari galeri']].map(([k,i,l])=>`<button type="button" data-pick="${k}"><i class="bi bi-${i}" aria-hidden="true"></i><span>${l}</span></button>`).join('')}</div><input type="file" id="cam" accept="image/*" capture="environment" hidden><input type="file" id="gal" accept="image/*" hidden><p id="hasil" role="status"></p>`);
  s.addEventListener('click',e=>{ const b=e.target.closest('[data-pick]'); if(b) $('#'+b.dataset.pick).click(); });
  for(const input of s.querySelectorAll('input[type=file]')) input.onchange=()=>{ const file=input.files[0]; if(!file) return; input.value=''; const btn=s.querySelector(`[data-pick=${input.id}]`);
    run(btn, async()=>{
      $('#hasil').textContent='Membaca struk, mohon tunggu…';
      try{
        const r=await api('smartscan.process',{data:await shrink(file,1600)});
        compose(r.transfer?'Transfer':'Expense'); const f=$('#tf').elements; f.fee.value=r.fee?fmt(r.fee):''; f.amount.value=r.amount?fmt(r.amount):''; f.transaction_date.value=r.date; f.description.value=r.merchant;
        if(r.transfer) return 'Sepertinya ini bukti transfer. Pilih rekening tujuan dan periksa biaya admin (biasanya 0 jika sesama bank).';
        return r.duplicate?'Sepertinya struk ini sudah pernah dicatat. Periksa sebelum menyimpan.':'Struk terbaca. Periksa nominal dan kategori, lalu simpan.';
      } finally{ $('#hasil').textContent=''; }
    }); };
})();
