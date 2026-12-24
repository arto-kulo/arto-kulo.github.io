(()=>{
  const s=$('[data-view=scan] section'), bi=n=>`<i class="bi bi-${n}" aria-hidden="true"></i>`;
  s.querySelector('p').textContent='Foto struk Anda, lalu periksa hasilnya sebelum disimpan. Pastikan total dan tanggal terlihat jelas.';
  s.insertAdjacentHTML('beforeend',`<div class="cards">${[['cam','camera-fill','Jepret struk'],['gal','image','Pilih dari galeri']].map(([k,i,l])=>`<button type="button" data-pick="${k}">${bi(i)}<span>${l}</span></button>`).join('')}</div><input type="file" id="cam" accept="image/*" capture="environment" hidden><input type="file" id="gal" accept="image/*" hidden><p id="hasil" role="status"></p><dialog id="camdlg" aria-label="Kamera"><button type="button" class="ghost x" aria-label="Tutup">${bi('x-lg')}</button><h2>Arahkan ke struk</h2><video autoplay playsinline muted></video><button type="button" id="shot">${bi('camera-fill')} Jepret</button></dialog>`);
  $('#tf').insertAdjacentHTML('afterbegin','<p id="scannote" role="status"></p>');
  $('#tf').addEventListener('reset',()=>$('#scannote').textContent='');
  const dlg=$('#camdlg'), video=dlg.querySelector('video'); let stream=null;
  const stop=()=>{ stream?.getTracks().forEach(t=>t.stop()); stream=null; };
  dlg.addEventListener('close',stop);
  const scan=(file,btn)=>run(btn, async()=>{
    $('#hasil').textContent='Membaca struk, mohon tunggu…';
    try{
      const r=await api('smartscan.process',{data:await shrink(file,1600)});
      compose(r.transfer?'Transfer':'Expense'); const f=$('#tf').elements; f.amount.value=r.amount?fmt(r.amount):''; f.fee.value=r.fee?fmt(r.fee):''; f.transaction_date.value=r.date; f.description.value=r.merchant;
      $('#scannote').textContent=r.duplicate?'Nominal dan tanggal ini sudah pernah dicatat. Periksa sebelum menyimpan.':r.transfer?'Bukti transfer: pilih rekening tujuan dan periksa biaya admin.':'';
    } finally{ $('#hasil').textContent=''; }
  });
  s.addEventListener('click',async e=>{
    const b=e.target.closest('[data-pick]');
    if(e.target.closest('#shot')){ const c=document.createElement('canvas'); c.width=video.videoWidth; c.height=video.videoHeight; if(!c.width) return; c.getContext('2d').drawImage(video,0,0); c.toBlob(x=>{ dlg.close(); scan(x,s.querySelector('[data-pick=cam]')); },'image/jpeg',.9); }
    if(!b) return;
    if(b.dataset.pick==='gal') return $('#gal').click();
    try{ stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920}}}); video.srcObject=stream; dlg.showModal(); }
    catch{ $('#cam').click(); }
  });
  for(const input of s.querySelectorAll('input[type=file]')) input.onchange=()=>{ const file=input.files[0]; if(!file) return; input.value=''; scan(file,s.querySelector(`[data-pick=${input.id}]`)); };
})();
