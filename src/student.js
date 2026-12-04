import {signOut} from 'firebase/auth';
import {doc,getDoc,setDoc,onSnapshot,serverTimestamp} from 'firebase/firestore';
import {auth,db} from './firebase.js';
import {esc} from './util.js';

const $=s=>document.querySelector(s);
const key=w=>/tab|aplikasi/i.test(w)?'tab':/layar penuh/i.test(w)?'layar':/fokus/i.test(w)?'fokus':/^Aksi/.test(w)?'salin':/^Pintasan/.test(w)?'pintasan':'lain';

export function renderStudent(el,user,prof){
  const Lab=window.Lab,lab=$('#lab');
  let code=sessionStorage.getItem('room')||localStorage.getItem('room:'+user.uid),timers=[],unsub=[],ov=null,seen=0,st=null,mref=null;

  const askRoom=(msg='')=>{
    lab.hidden=true;el.hidden=false;
    el.innerHTML=`<div class="login"><div class="card panel"><h1><i></i>Halo, ${esc(prof.name)}</h1>
    <p class="sub">Masukkan kode room dari gurumu, atau pindai QR yang ditampilkan guru.</p>
    <input id="rc" placeholder="Kode room" maxlength="6" style="text-transform:uppercase;letter-spacing:4px;font-size:22px">
    <div class="row"><button class="go" id="rj">Masuk room</button><button id="rx">Keluar</button></div><small id="re" class="no">${esc(msg)}</small></div></div>`;
    $('#rj').onclick=()=>join($('#rc').value.trim().toUpperCase());$('#rx').onclick=()=>signOut(auth);
  };

  const flush=(on=true)=>mref?setDoc(mref,{...st,name:prof.name,nis:prof.nis,online:on,lastSeen:serverTimestamp()},{merge:true}).catch(()=>{}):0;

  const showOv=f=>{
    ov=document.createElement('div');ov.className='ov';
    ov.innerHTML=`<div class="card"><h2>Guru memulai mode fokus</h2><p class="sub">${f.count} soal acak. Layar penuh akan dikunci. Pindah tab, keluar layar penuh, salin, dan tempel dicatat sebagai pelanggaran dan langsung terlihat oleh gurumu.</p><button class="go" id="fo">Mulai sekarang</button></div>`;
    document.body.append(ov);
    $('#fo').onclick=()=>{ /* klik ini memberi izin layar penuh dari browser */
      st.viol=0;st.vc={};st.vlog=[];st.sesPts=0;st.focus=true;ov.remove();ov=null;
      Lab.startFocus(Math.max(1000,f.endsAt-Date.now()),f.count);flush();
    };
  };

  const join=async c=>{
    if(!c)return askRoom('Masukkan kode room.');
    let rs,prev;
    try{rs=await getDoc(doc(db,'rooms',c))}catch(e){return askRoom('Gagal membuka room: '+e.message)}
    if(!rs.exists())return askRoom('Kode room tidak ditemukan.');
    code=c;sessionStorage.removeItem('room');localStorage.setItem('room:'+user.uid,c);
    mref=doc(db,'rooms',c,'members',user.uid);
    try{prev=await getDoc(mref)}catch{}
    st={pts:0,ok:0,n:0,viol:0,vc:{},vlog:[],sesPts:0,module:'',...(prev&&prev.exists()?prev.data():{})};
    delete st.lastSeen;st.focus=false;
    el.hidden=true;lab.hidden=false;$('#who').textContent=`${prof.name} · ${rs.data().name}`;
    dispatchEvent(new Event('resize'));
    $('#out').onclick=async()=>{await flush(false);localStorage.removeItem('room:'+user.uid);signOut(auth)};

    Lab.on('module',m=>{st.module=m});
    Lab.on('answer',({ok})=>{st.n++;if(ok){st.ok++;st.pts+=10;if(st.focus)st.sesPts+=10}flush()});
    Lab.on('violation',w=>{const k=key(w);st.viol++;st.vc[k]=(st.vc[k]||0)+1;st.vlog=[...st.vlog,w].slice(-8);flush()});
    Lab.on('end',()=>{st.focus=false;flush()});

    flush();timers.push(setInterval(flush,15000));
    addEventListener('pagehide',()=>flush(false));
    unsub.push(onSnapshot(doc(db,'rooms',c),s=>{
      const f=(s.data()||{}).focus||{};
      if(f.on&&f.id!==seen&&f.endsAt>Date.now()&&!Lab.focusing()){seen=f.id;showOv(f)}
      else if(!f.on){if(ov){ov.remove();ov=null}if(Lab.focusing())Lab.endFocus()}
    }));
  };

  code?join(code):askRoom();
  return()=>{timers.forEach(clearInterval);unsub.forEach(f=>f());if(ov)ov.remove();if(Lab.focusing())Lab.endFocus();$('#sum').hidden=true;lab.hidden=true};
}
