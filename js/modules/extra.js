// Laporan, pengaturan Help Desk, dan backup
(()=>{
  const ak=document.createElement('script'); ak.src='js/modules/akses.js'; document.body.append(ak);
  $('#report').insertAdjacentHTML('beforeend','<label>Dari<input type="date" id="r1"></label><label>Sampai<input type="date" id="r2"></label><button id="csv">Unduh CSV (Spreadsheet)</button><button id="pdf" class="ghost">Cetak / simpan PDF</button><div id="rout"></div>');
  $('#system').insertAdjacentHTML('beforeend','<form data-action="helpdesk.save"><label>Nama admin<input name="admin" required></label><label>WhatsApp (62…)<input name="wa" inputmode="tel" required></label><label>Informasi<input name="info" maxlength="300"></label><button>Simpan Help Desk</button></form><button id="backup">Backup sekarang</button>');
  const fetchRows = async()=>(await api('reports.export',{from:$('#r1').value,to:$('#r2').value})).rows.map(t=>[t.transaction_date,TYPE[t.transaction_type],t.amount,data.accounts.find(a=>a.account_id===(t.account_id||t.destination_account_id))?.account_name||'',data.categories.find(c=>c.category_id===t.category_id)?.category_name||'',t.description]);
  const head=['Tanggal','Jenis','Nominal','Rekening','Kategori','Keterangan'];
  const cell=v=>{ let s=String(v); if(/^[=+\-@]/.test(s)) s="'"+s; return '"'+s.replace(/"/g,'""')+'"'; };
  $('#csv').onclick=e=>run(e.target, async()=>{
    const out=[head,...await fetchRows()].map(r=>r.map(cell).join(',')).join('\r\n');
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['\ufeff'+out],{type:'text/csv'})); a.download='artokulo-laporan.csv'; a.click(); URL.revokeObjectURL(a.href);
  });
  $('#pdf').onclick=e=>run(e.target, async()=>{
    const r=await fetchRows();
    $('#rout').innerHTML='<table><caption>Laporan transaksi ArtoKulo</caption><tr>'+head.map(h=>`<th>${h}</th>`).join('')+'</tr>'+r.map(x=>'<tr>'+x.map(v=>`<td>${esc(v)}</td>`).join('')+'</tr>').join('')+'</table>';
    print();
  });
  $('#backup').onclick=e=>run(e.target, async()=>{ await api('backup.create'); return 'Backup tersimpan di Drive.'; });
})();
// Grafik arus kas per bulan dan isian Help Desk
$('#rout').insertAdjacentHTML('beforebegin','<button type="button" id="chart">Tampilkan grafik arus kas</button>');
$('#chart').onclick=e=>run(e.target, async()=>{
  const m={}; (await api('reports.export',{from:$('#r1').value,to:$('#r2').value})).rows.forEach(t=>{ if(!['Income','Expense'].includes(t.transaction_type)) return; const k=t.transaction_date.slice(0,7); m[k]=m[k]||{Income:0,Expense:0}; m[k][t.transaction_type]+=t.amount; });
  const max=Math.max(1,...Object.values(m).flatMap(Object.values));
  $('#rout').innerHTML=Object.keys(m).sort().map(k=>`<h3>${k}</h3>`+Object.entries(m[k]).map(([t,v])=>`<div>${TYPE[t]} ${rp(v)}<div class="graf ${t}" style="width:${v/max*100}%"></div></div>`).join('')).join('')||'<p>Belum ada data.</p>';
});
onOpen($('#system'),()=>{
window.systemTools?.();
if(data.perms.includes('helpdesk.edit')) api('helpdesk.get').then(h=>{ const f=$('#system form'); ['admin','wa','info'].forEach(k=>f.elements[k].value=h[k]||''); }).catch(()=>{});
});
