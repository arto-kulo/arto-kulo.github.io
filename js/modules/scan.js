(()=>{
  const s=$('[data-view=scan] section');
  s.querySelector('p').textContent='Foto struk dikecilkan sampai 100 KB. Periksa hasilnya sebelum disimpan.';
  s.insertAdjacentHTML('beforeend','<label>Foto struk<input type="file" id="receipt" accept="image/*" capture="environment"></label><p id="hasil" role="status"></p>');
  $('#receipt').onchange=e=>{ const file=e.target.files[0]; if(!file) return; run(e.target, async()=>{
    const r=await api('smartscan.process',{data:await shrink(file,1600)}); e.target.value='';
    compose('Expense'); const f=$('#tf').elements; f.amount.value=r.amount?fmt(r.amount):''; f.transaction_date.value=r.date; f.description.value=r.merchant;
    return r.duplicate?'Peringatan: ada transaksi dengan nominal dan tanggal yang sama. Periksa sebelum menyimpan.':'Periksa nominal, tanggal, dan kategori, lalu simpan.';
  }); };
})();
