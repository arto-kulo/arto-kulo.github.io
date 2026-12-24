(()=>{
  const s=$('[data-view=scan] section'), bi=n=>`<i class="bi bi-${n}" aria-hidden="true"></i>`;
  s.querySelector('p').textContent='Foto struk Anda, lalu periksa hasilnya sebelum disimpan. Pastikan total dan tanggal terlihat jelas.';
  s.insertAdjacentHTML('beforeend',`<div class="cards">${[['cam','camera-fill','Jepret struk'],['gal','image','Pilih dari galeri']].map(([k,i,l])=>`<button type="button" data-pick="${k}">${bi(i)}<span>${l}</span></button>`).join('')}</div><input type="file" id="cam" accept="image/*" capture="environment" hidden><input type="file" id="gal" accept="image/*" hidden><p id="hasil" role="status"></p><div id="preview" hidden><img alt="Foto struk yang sedang dibaca"><i></i></div>`);
  $('#tf').insertAdjacentHTML('afterbegin','<p id="scannote" role="status"></p>');
  $('#tf').addEventListener('reset',()=>$('#scannote').textContent='');
  const scan=(file,btn)=>run(btn, async()=>{
    $('#hasil').textContent='Membaca struk, mohon tunggu…';
    const box=$('#preview'), url=URL.createObjectURL(file); box.querySelector('img').src=url; box.hidden=false;
    try{
      const r=await api('smartscan.process',{data:await shrink(file,1600)});
      compose(r.transfer?'Transfer':'Expense'); const f=$('#tf').elements; f.amount.value=r.amount?fmt(r.amount):''; f.fee.value=r.fee?fmt(r.fee):''; f.transaction_date.value=r.date; f.description.value=r.merchant;
      $('#scannote').textContent=r.duplicate?'Nominal dan tanggal ini sudah pernah dicatat. Periksa sebelum menyimpan.':r.transfer?'Bukti transfer: pilih rekening tujuan dan periksa biaya admin.':'';
    } finally{ $('#hasil').textContent=''; box.hidden=true; URL.revokeObjectURL(url); }
  });
  // Kamera bawaan ponsel: langsung terbuka tanpa permintaan izin dari browser
  s.addEventListener('click',e=>{ const b=e.target.closest('[data-pick]'); if(b) $('#'+b.dataset.pick).click(); });
  for(const input of s.querySelectorAll('input[type=file]')) input.onchange=()=>{ const file=input.files[0]; if(!file) return; input.value=''; scan(file,s.querySelector(`[data-pick=${input.id}]`)); };
})();
