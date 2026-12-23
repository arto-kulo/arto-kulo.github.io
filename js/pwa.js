(()=>{
  const card=$('#pwa-install-card'), ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  if(matchMedia('(display-mode: standalone)').matches || navigator.standalone || localStorage.getItem('ak-pwa-later')) return;
  let ask;
  addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); ask=e; card.hidden=false; });
  addEventListener('appinstalled',()=>card.hidden=true);
  if(ios){ $('#pwa-install-text').textContent='Di Safari, tekan tombol Bagikan lalu pilih "Tambahkan ke Layar Utama".'; $('#btn-install-pwa').hidden=true; card.hidden=false; }
  $('#btn-install-pwa').onclick=async()=>{ if(!ask) return; ask.prompt(); await ask.userChoice; ask=null; card.hidden=true; };
  $('#btn-install-later').onclick=()=>{ localStorage.setItem('ak-pwa-later','1'); card.hidden=true; };
})();
