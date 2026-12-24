const READS = ['app.bootstrap','avatar.get','transactions.list','reports.export','helpdesk.get','helpdesk.public','users.list','image.get','backup.list'], inflight = new Map(), secretKeys = new Map();
// Kunci idempotensi bertahan sampai server menjawab, sehingga kirim ulang tidak ganda
function idemKey(sig, secret){
  let all={}; try{ all=JSON.parse(localStorage.getItem('ak-idem'))||{}; }catch{}
  const key = (secret?secretKeys.get(sig):all[sig]) || crypto.randomUUID();
  const done = () => { secretKeys.delete(sig); try{ const a=JSON.parse(localStorage.getItem('ak-idem'))||{}; delete a[sig]; localStorage.setItem('ak-idem',JSON.stringify(a)); }catch{} };
  if(secret) secretKeys.set(sig,key); else try{ localStorage.setItem('ak-idem',JSON.stringify({...all,[sig]:key})); }catch{}
  return {key,done};
}
function api(action, payload={}){
  const sig = action+JSON.stringify(payload);
  if(inflight.has(sig)) return inflight.get(sig);
  const job = send(action,payload,sig).finally(()=>inflight.delete(sig));
  inflight.set(sig,job); return job;
}
async function send(action,payload,sig){
  const read = READS.includes(action), idem = read || action.startsWith('auth.') ? null : idemKey(sig, /password/.test(sig));
  const body = JSON.stringify({action,session_token:token,payload: idem?{...payload,idempotency_key:idem.key}:payload});
  for(let n=0;;n++){
    const abort = new AbortController(), timer = setTimeout(()=>abort.abort(),['smartscan.process','backup.restore','backup.create'].includes(action)?60000:20000);
    let r;
    try{
      // text/plain menghindari preflight CORS
      r = await (await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body,signal:abort.signal})).json();
    }catch{
      if(!read || n>=2) throw new TypeError('Koneksi gagal');
      await new Promise(ok=>setTimeout(ok, 1000*2**n + Math.random()*500)); continue;
    }finally{ clearTimeout(timer); }
    if(r.success){ idem?.done(); return r.data; }
    if(r.error.code!=='BUSY' && r.error.code!=='SERVER_ERROR') idem?.done();
    if(r.error.code==='SESSION_EXPIRED') signOut();
    throw new Error(r.error.message);
  }
}
// Versi baru: muat ulang sekali agar semua file berasal dari versi yang sama
if('serviceWorker' in navigator){
  const had=!!navigator.serviceWorker.controller; let done=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(had && !done){ done=true; location.reload(); } });
  navigator.serviceWorker.register('service-worker.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
}
