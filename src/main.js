import './styles/lab.css';
import './styles/app.css';
import './lab.js';
import {onAuthStateChanged,signOut} from 'firebase/auth';
import {doc,getDoc} from 'firebase/firestore';
import {auth,db} from './firebase.js';
import {renderLogin} from './login.js';
import {renderTeacher} from './teacher.js';
import {renderStudent} from './student.js';

const app=document.getElementById('app');
const qr=new URLSearchParams(location.search).get('room');
if(qr){sessionStorage.setItem('room',qr.toUpperCase());history.replaceState(null,'',location.pathname)}
let stop=null,msg='';

onAuthStateChanged(auth,async u=>{
  if(stop){stop();stop=null}
  document.getElementById('lab').hidden=true;app.hidden=false;
  if(!u){renderLogin(app,msg);msg='';return}
  let prof=null;
  try{const s=await getDoc(doc(db,'users',u.uid));prof=s.exists()?s.data():null}catch(e){msg='Gagal membaca profil: '+e.message}
  if(!prof||!['teacher','student'].includes(prof.role)){msg=msg||'Akun belum terdaftar oleh guru.';await signOut(auth);return}
  stop=prof.role==='teacher'?renderTeacher(app,u,prof):renderStudent(app,u,prof);
});
