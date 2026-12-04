import {signInWithEmailAndPassword} from 'firebase/auth';
import {auth,toEmail} from './firebase.js';
import {esc} from './util.js';

export function renderLogin(el,msg=''){
  el.innerHTML=`<div class="login"><div class="card panel"><h1><i></i>AstroLab Virtual</h1>
  <p class="sub">Masuk sebagai guru atau siswa.</p>
  <form id="lf"><label for="id">NIS (siswa) atau email (guru)</label><input id="id" autocomplete="username" required>
  <label for="pw">Kata sandi</label><input id="pw" type="password" autocomplete="current-password" required>
  <div class="row"><button class="go" id="lb">Masuk</button></div><small id="le" class="no">${esc(msg)}</small></form></div></div>`;
  const f=el.querySelector('#lf'),e=el.querySelector('#le');
  f.onsubmit=async ev=>{
    ev.preventDefault();e.textContent='';const b=el.querySelector('#lb');b.disabled=true;
    try{await signInWithEmailAndPassword(auth,toEmail(el.querySelector('#id').value),el.querySelector('#pw').value)}
    catch(x){b.disabled=false;e.textContent=/invalid-credential|wrong-password|user-not-found|invalid-email/.test(x.code)?'NIS/email atau kata sandi salah.':x.code==='auth/too-many-requests'?'Terlalu banyak percobaan, coba lagi nanti.':'Gagal masuk: '+x.message}
  };
}
