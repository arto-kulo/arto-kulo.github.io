(()=>{
  const bi=n=>`<i class="bi bi-${n}" aria-hidden="true"></i>`, x=`<button type="button" class="ghost x" aria-label="Tutup">${bi('x-lg')}</button>`;
  // Tombol Simpan: kirim langsung saat jari diangkat, tidak menunggu klik dari browser
  let at=null;
  document.addEventListener('touchstart',e=>at=[e.touches[0].clientX,e.touches[0].clientY],{passive:true});
  document.addEventListener('touchend',e=>{ const b=e.target.closest('form button:not([type=button])'), t=e.changedTouches[0];
    if(!b||b.disabled||!at||Math.hypot(t.clientX-at[0],t.clientY-at[1])>10) return; e.preventDefault(); b.form.requestSubmit(b); },{passive:false});
  // Pop-up naik ke atas saat mengetik di ponsel, dan tetap di sana sampai ditutup
  document.addEventListener('focusin',e=>{ if(matchMedia('(pointer:coarse)').matches && e.target.matches('input:not([type=file]):not([type=range])')) e.target.closest('dialog')?.classList.add('typing'); });
  document.addEventListener('close',e=>e.target.classList?.remove('typing'),true);

  // Potong foto profil: geser dan perbesar
  document.body.insertAdjacentHTML('beforeend',`<dialog id="crop" aria-label="Atur foto">${x}<h2>Atur foto</h2><canvas width="400" height="400"></canvas><label>Perbesar<input type="range" min="1" max="4" step="0.01" value="1"></label><button type="button">${bi('check-lg')} Pakai foto</button></dialog>`);
  const d=$('#crop'), cv=d.querySelector('canvas'), zoom=d.querySelector('[type=range]'), g=cv.getContext('2d'); let img, ox=0, oy=0, last=null, done;
  const draw=()=>{ const s=Math.max(400/img.width,400/img.height)*zoom.value, w=img.width*s, h=img.height*s;
    ox=Math.min(0,Math.max(400-w,ox)); oy=Math.min(0,Math.max(400-h,oy)); g.fillStyle='#fff'; g.fillRect(0,0,400,400); g.drawImage(img,ox,oy,w,h); };
  zoom.oninput=draw; cv.onpointerdown=e=>{ last=[e.clientX,e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointerup=()=>last=null;
  cv.onpointermove=e=>{ if(!last) return; const k=400/cv.clientWidth; ox+=(e.clientX-last[0])*k; oy+=(e.clientY-last[1])*k; last=[e.clientX,e.clientY]; draw(); };
  d.lastElementChild.onclick=()=>cv.toBlob(b=>{ d.close(); done(new File([b],'foto.jpg',{type:'image/jpeg'})); },'image/jpeg',.85);
  const photo=$('#photo'), use=photo.onchange;
  photo.onchange=async()=>{ const file=photo.files[0]; if(!file) return;
    try{ img=await createImageBitmap(file); }catch{ $('#msg').textContent='Format foto belum didukung. Gunakan JPG atau PNG.'; return; }
    photo.value=''; zoom.value=1; const s=Math.max(400/img.width,400/img.height); ox=(400-img.width*s)/2; oy=(400-img.height*s)/2;
    done=f=>use({target:{files:[f],setAttribute(){},removeAttribute(){}}}); d.showModal(); draw(); };

  // Ikon rekening dan kategori
  let names=null;
  const loadIcons=async()=>{ if(names) return names; const css=await (await fetch($('link[href*="bootstrap-icons"]').href)).text();
    return names=[...css.matchAll(/\.bi-([a-z0-9-]+)::before\s*\{\s*content:\s*"\\([0-9a-f]+)"/g)].map(m=>[m[1],m[2]]); };
  document.body.insertAdjacentHTML('beforeend',`<dialog id="picker" aria-label="Pilih ikon">${x}<h2>Pilih ikon</h2><input type="search" placeholder="Cari nama atau tempel kode, mis. cup-hot atau U+F840" aria-label="Cari ikon"><div class="icons"></div></dialog>`);
  const p=$('#picker'), q=p.querySelector('input'), grid=p.querySelector('.icons'); let target;
  const list=()=>{ let s=q.value.trim().toLowerCase(); const code=s.match(/(?:u\+|\\u|\\|&#x)([0-9a-f]{4})/)?.[1]; s=s.match(/bi-([a-z0-9-]+)/)?.[1]||s;
    grid.innerHTML=names.filter(([n,c])=>code?c===code:n.includes(s)).map(([n])=>`<button type="button" class="ghost" data-ic="${n}" title="${n}" aria-label="${n}">${bi(n)}</button>`).join('')||'<p>Ikon tidak ditemukan.</p>'; };
  q.oninput=()=>names&&list();
  const field=(form,label,picker)=>{
    const w=document.createElement('div'); w.className='iconfield';
    w.innerHTML=`<span>${label}</span><output></output>${picker?`<button type="button" class="ghost">${bi('grid')} Pilih ikon</button>`:''}<label>Unggah gambar<input type="file" accept="image/*"></label><label>Atau tempel tautan gambar<input type="url" placeholder="https://"></label><input name="icon" hidden>`;
    form.querySelector('button:not([type=button])').before(w);
    const val=w.querySelector('[name=icon]'), show_=()=>w.querySelector('output').innerHTML=iconOf(val.value,'<small>Belum ada</small>');
    const set=v=>{ val.value=v; show_(); }; form.setIcon=v=>{ set(v||''); w.querySelector('[type=url]').value=/^https:/.test(v)?v:''; };
    form.addEventListener('reset',()=>setTimeout(show_)); show_();
    w.querySelector('[type=url]').onchange=e=>{ const v=e.target.value.trim(); if(!v||v.startsWith('https://')) set(v); else $('#msg').textContent='Tautan gambar belum berhasil dipakai. Gunakan alamat https.'; };
    w.querySelector('[type=file]').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; try{ const b=await createImageBitmap(f), c=document.createElement('canvas'), k=Math.min(1,96/Math.max(b.width,b.height)); c.width=b.width*k; c.height=b.height*k; c.getContext('2d').drawImage(b,0,0,c.width,c.height); set(c.toDataURL('image/png')); }catch{ $('#msg').textContent='Gambar belum bisa dibaca. Gunakan JPG atau PNG.'; } };
    if(picker) w.querySelector('button').onclick=async()=>{ target=set; q.value=''; grid.textContent='Memuat ikon…'; p.showModal(); try{ await loadIcons(); list(); }catch{ grid.textContent='Ikon gagal dimuat. Periksa koneksi.'; } };
  };
  const acc=$('#af'), cat=$('[data-action="categories.create"],[data-action="categories.update"]');
  field(acc,'Logo bank atau e-wallet',false); field(cat,'Ikon kategori',true);

  // Filter jenis kategori, di atas kata kunci
  window.catType='';
  $('#cats').parentElement.querySelector('h2').insertAdjacentHTML('afterend',`<div class="tabs chips" role="group" aria-label="Jenis kategori">${[['','Semua'],['Income','Pemasukan'],['Expense','Pengeluaran']].map(([v,l])=>`<button type="button" data-cf="${v}" aria-pressed="${!v}">${l}</button>`).join('')}</div>`);

  // Help Desk bisa ditutup; tetap tersedia lewat menu akun dan halaman masuk
  const help=$('#help'); help.insertAdjacentHTML('afterend',`<button type="button" id="helpx" aria-label="Sembunyikan tombol Help Desk">${bi('x')}</button>`);
  const hide=()=>{ help.classList.add('gone'); $('#helpx').classList.add('gone'); };
  // Muncul kembali setiap kali status masuk berubah (login atau logout)
  let signed=document.body.classList.contains('in');
  new MutationObserver(()=>{ const now=document.body.classList.contains('in'); if(now!==signed){ signed=now; help.classList.remove('gone'); $('#helpx').classList.remove('gone'); } }).observe(document.body,{attributes:true,attributeFilter:['class']});
  $('#akun #out').insertAdjacentHTML('beforebegin',`<button type="button" class="am-item" data-help>${bi('whatsapp')} Help Desk</button>`);

  // Petunjuk 5 detik: Help Desk kini dibuka lewat menu akun
  document.body.insertAdjacentHTML('beforeend','<div id="coach" class="gone" role="status"></div>');
  let timer;
  const endCoach=()=>{ clearTimeout(timer); $('#coach').classList.add('gone'); $('#me').classList.remove('spot'); };
  const coach=()=>{ if(!document.body.classList.contains('in')) return; scrollTo(0,0);
    const c=$('#coach'), r=$('#me').getBoundingClientRect();
    c.innerHTML='<strong>Help Desk disembunyikan</strong><span>Butuh bantuan? Ketuk foto profil, lalu pilih Help Desk.</span>';
    c.style.top=r.bottom+14+'px'; c.style.right=Math.max(8,innerWidth-r.right-4)+'px';
    c.classList.remove('gone'); $('#me').classList.add('spot'); clearTimeout(timer); timer=setTimeout(endCoach,7000); c.onmouseenter=()=>clearTimeout(timer); c.onmouseleave=()=>timer=setTimeout(endCoach,3000); };
  $('#me').addEventListener('click',endCoach); $('#coach').onclick=endCoach;

  document.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.id==='helpx'){ hide(); coach(); }
    if(b.hasAttribute('data-help')){ if($('#akun').matches(':popover-open')) $('#akun').hidePopover(); help.click(); }
    if(b.dataset.ic){ target('bi:'+b.dataset.ic); p.close(); }
    if(b.dataset.cf!==undefined){ catType=b.dataset.cf; document.querySelectorAll('[data-cf]').forEach(c=>c.setAttribute('aria-pressed',c===b)); render(); }
    if(b.dataset.acc) acc.setIcon(data.accounts.find(a=>a.account_id===b.dataset.acc)?.icon);
    if(b.dataset.cat) cat.setIcon(catIcon(data.categories.find(c=>c.category_id===b.dataset.cat)));
  });
})();
