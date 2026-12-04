import {signOut} from 'firebase/auth';
import {collection,doc,setDoc,getDocs,query,where,onSnapshot,updateDoc,serverTimestamp} from 'firebase/firestore';
import QRCode from 'qrcode';
import * as XLSX from 'xlsx';
import {auth,db,createStudentAccount} from './firebase.js';
import {esc} from './util.js';

const TAGS={tab:'Pindah tab',layar:'Keluar layar penuh',fokus:'Fokus hilang',salin:'Salin/tempel',pintasan:'Pintasan',lain:'Lainnya'};
const level=v=>v>=3?['Pelanggaran berat','c-r']:v>=1?['Peringatan','c-o']:['Aman','c-g'];

export function renderTeacher(el,user,prof){
  let off=[];const clear=()=>{off.forEach(f=>f());off=[]};
  el.innerHTML=`<div class="top"><h1><i></i>AstroLab Guru</h1><span class="sub" style="margin:0">${esc(prof.name)}</span><button id="n-r">Room</button><button id="n-s">Siswa</button><button id="n-x">Keluar</button></div><div class="wrap" id="v"></div>`;
  const V=el.querySelector('#v'),q=s=>V.querySelector(s);
  el.querySelector('#n-r').onclick=rooms;el.querySelector('#n-s').onclick=students;el.querySelector('#n-x').onclick=()=>signOut(auth);

  async function rooms(){
    clear();
    V.innerHTML=`<div class="card panel"><h2>Buat room baru</h2><div class="row"><input id="rn" placeholder="Nama room, mis. Fisika X-1" style="flex:1"><button class="go" id="rc">Buat room</button></div><small id="re" class="no"></small></div><div class="card"><h2>Room saya</h2><div id="rl" class="sub">Memuat…</div></div>`;
    const load=async()=>{
      const s=await getDocs(query(collection(db,'rooms'),where('teacherId','==',user.uid)));
      const a=s.docs.map(d=>({id:d.id,...d.data()})).sort((x,y)=>(y.createdAt?.toMillis?.()||0)-(x.createdAt?.toMillis?.()||0));
      const l=q('#rl');l.innerHTML=a.length?a.map(r=>`<div class="row"><button data-c="${r.id}" style="flex:1;text-align:left"><b>${esc(r.name)}</b> · kode ${r.id}</button></div>`).join(''):'Belum ada room.';
      l.querySelectorAll('button').forEach(b=>b.onclick=()=>room(b.dataset.c));
    };
    q('#rc').onclick=async()=>{
      const n=q('#rn').value.trim();if(!n)return;
      const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',c=Array.from({length:6},()=>A[Math.random()*A.length|0]).join('');
      try{await setDoc(doc(db,'rooms',c),{name:n,teacherId:user.uid,createdAt:serverTimestamp(),focus:{on:false}});room(c)}
      catch(e){q('#re').textContent='Gagal membuat room: '+e.message}
    };
    load().catch(e=>q('#rl').textContent='Gagal memuat: '+e.message);
  }

  function room(code){
    clear();
    const rref=doc(db,'rooms',code),url=`${location.origin}/?room=${code}`;
    let R={},M=[],cur=[];
    V.innerHTML=`<div class="card panel"><div class="row" style="align-items:center;gap:24px">
      <div class="qr"><img id="qr" alt="QR room"></div>
      <div style="flex:1;min-width:220px"><h2 id="rt"></h2><div class="code">${code}</div><small>Siswa masuk dengan kode ini atau memindai QR.<br>${esc(url)}</small>
      <div class="row"><button id="cp">Salin tautan</button><button id="bk">Kembali</button></div></div>
      <div style="flex:1;min-width:240px"><h2>Mode fokus</h2>
      <div class="row"><div style="flex:1">Durasi (menit)<input id="fd" type="number" min="1" max="240" value="30"></div><div style="flex:1">Jumlah soal<input id="fc" type="number" min="1" max="50" value="10"></div></div>
      <div class="row"><button class="go" id="fs">Mulai mode fokus</button><button id="fe">Akhiri</button></div><small id="fi"></small></div></div></div>
      <div class="stats" id="ss"></div>
      <div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h2>Pantauan siswa</h2><button id="ex">Ekspor CSV</button></div><div class="scroll" id="tb"></div></div>`;
    QRCode.toDataURL(url,{width:320,margin:1}).then(d=>q('#qr').src=d);

    const paint=()=>{
      const now=Date.now(),f=R.focus||{},live=f.on&&f.endsAt>now;
      q('#rt').textContent=R.name||'';
      q('#fi').textContent=live?'Sesi berlangsung sampai '+new Date(f.endsAt).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):'Tidak ada sesi fokus.';
      q('#fs').disabled=live;q('#fe').disabled=!f.on;
      cur=M.map(m=>({...m,on:!!m.online&&(!m.lastSeen||now-m.lastSeen.toMillis()<45000)})).sort((a,b)=>(b.pts||0)-(a.pts||0));
      const on=cur.filter(m=>m.on).length,avg=cur.length?Math.round(cur.reduce((s,m)=>s+(m.pts||0),0)/cur.length):0,bad=cur.filter(m=>(m.viol||0)>0).length;
      q('#ss').innerHTML=`<div>Siswa masuk room<b>${cur.length}</b></div><div>Sedang online<b>${on}</b></div><div>Rata-rata skor<b>${avg}</b></div><div>Siswa melanggar<b>${bad}</b></div>`;
      q('#tb').innerHTML=cur.length?`<table><tr><th>Siswa</th><th>Status</th><th>Modul</th><th>Skor</th><th>Benar/dijawab</th><th>Skor sesi fokus</th><th>Pelanggaran</th><th>Tag</th></tr>${cur.map(m=>{const lv=level(m.viol||0);return `<tr><td><b>${esc(m.name)}</b><br><small>${esc(m.nis)}</small></td><td><span class="chip ${m.on?'c-g':'c-m'}">${m.on?(m.focus?'Online · fokus':'Online'):'Offline'}</span></td><td>${esc(m.module||'-')}</td><td><b>${m.pts||0}</b></td><td>${m.ok||0}/${m.n||0}</td><td>${m.sesPts||0}</td><td>${m.viol||0}</td><td><span class="chip ${lv[1]}">${lv[0]}</span>${Object.entries(m.vc||{}).map(([k,v])=>`<span class="chip c-m">${TAGS[k]||k} ×${v}</span>`).join('')}<small>${esc((m.vlog||[]).slice(-1)[0]||'')}</small></td></tr>`}).join('')}</table>`:'<p class="sub">Belum ada siswa yang masuk. Bagikan kode atau QR di atas.</p>';
    };
    off.push(onSnapshot(rref,s=>{R=s.data()||{};paint()}));
    off.push(onSnapshot(collection(rref,'members'),s=>{M=s.docs.map(d=>({id:d.id,...d.data()}));paint()}));
    const t=setInterval(paint,5000);off.push(()=>clearInterval(t));

    q('#fs').onclick=()=>{const d=Math.max(1,Math.min(240,+q('#fd').value||30)),n=Math.max(1,Math.min(50,+q('#fc').value||10));updateDoc(rref,{focus:{on:true,id:Date.now(),endsAt:Date.now()+d*60000,count:n}})};
    q('#fe').onclick=()=>updateDoc(rref,{focus:{on:false}});
    q('#cp').onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(url);
    q('#bk').onclick=rooms;
    q('#ex').onclick=()=>{
      const h=['Nama','NIS','Status','Modul','Skor','Benar','Dijawab','Skor sesi fokus','Pelanggaran','Tag'];
      const rows=cur.map(m=>[m.name,m.nis,m.on?'Online':'Offline',m.module||'',m.pts||0,m.ok||0,m.n||0,m.sesPts||0,m.viol||0,Object.entries(m.vc||{}).map(([k,v])=>`${TAGS[k]||k} x${v}`).join('; ')]);
      const csv=[h,...rows].map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download=`skor-${code}.csv`;a.click();
    };
  }

  async function students(){
    clear();
    V.innerHTML=`<div class="card panel"><h2>Impor siswa dari Excel</h2><p class="sub">Kolom: Nama, NIS, Password (min. 6 karakter; jika kosong dipakai NIS). Siswa masuk dengan NIS dan password tersebut.</p><div class="row"><input id="xf" type="file" accept=".xlsx,.xls,.csv" style="flex:1"><button id="xt">Unduh template</button></div></div>
    <div class="card panel"><h2>Tambah satu siswa</h2><div class="row"><input id="an" placeholder="Nama" style="flex:2"><input id="ai" placeholder="NIS" style="flex:1"><input id="ap" placeholder="Password" style="flex:1"><button class="go" id="aa">Tambah</button></div></div>
    <div class="card"><h2>Hasil proses</h2><div id="lg" class="sub">Belum ada proses.</div></div><div class="card"><h2>Daftar siswa</h2><div id="sl" class="scroll"></div></div>`;
    const lg=q('#lg'),say=(t,ok)=>lg.insertAdjacentHTML('beforeend',`<div class="${ok?'ok':'no'}">${esc(t)}</div>`);
    const list=async()=>{
      const s=await getDocs(query(collection(db,'users'),where('createdBy','==',user.uid)));
      const a=s.docs.map(d=>d.data()).filter(u=>u.role==='student').sort((x,y)=>x.name.localeCompare(y.name));
      q('#sl').innerHTML=a.length?`<table><tr><th>Nama</th><th>NIS</th></tr>${a.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.nis)}</td></tr>`).join('')}</table>`:'<p class="sub">Belum ada siswa.</p>';
    };
    const add=async(nama,nis,pw)=>{
      nama=String(nama||'').trim();nis=String(nis||'').trim();pw=String(pw||'').trim()||nis;
      if(!nama||!nis)return say(`Baris dilewati: nama/NIS kosong (${nama||nis||'-'})`,0);
      if(/[\s@\/]/.test(nis))return say(`${nis}: NIS tidak boleh berisi spasi, @, atau /`,0);
      if(pw.length<6)return say(`${nis}: password minimal 6 karakter`,0);
      try{const uid=await createStudentAccount(nis,pw);await setDoc(doc(db,'users',uid),{role:'student',name:nama,nis,createdBy:user.uid,createdAt:serverTimestamp()});say(`${nama} (${nis}) berhasil dibuat`,1)}
      catch(e){say(`${nama} (${nis}): `+(e.code==='auth/email-already-in-use'?'NIS sudah terdaftar':e.message),0)}
    };
    q('#xt').onclick=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Nama','NIS','Password'],['Contoh Siswa','1234567','sandi123']]),'Siswa');XLSX.writeFile(wb,'template-siswa.xlsx')};
    q('#xf').onchange=async e=>{
      const f=e.target.files[0];if(!f)return;lg.innerHTML='';
      const wb=XLSX.read(await f.arrayBuffer()),rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''});
      for(const r of rows){const k={};Object.keys(r).forEach(x=>k[x.trim().toLowerCase()]=r[x]);await add(k.nama,k.nis,k.password);await new Promise(res=>setTimeout(res,250))}
      say('Selesai.',1);e.target.value='';list();
    };
    q('#aa').onclick=async()=>{lg.innerHTML='';await add(q('#an').value,q('#ai').value,q('#ap').value);list()};
    list().catch(e=>q('#sl').textContent='Gagal memuat: '+e.message);
  }
  rooms();
  return clear;
}
