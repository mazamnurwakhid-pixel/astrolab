import {initializeApp,deleteApp} from 'firebase/app';
import {getAuth,createUserWithEmailAndPassword,signOut} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';

const cfg={
  apiKey:import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId:import.meta.env.VITE_FIREBASE_APP_ID
};
export const app=initializeApp(cfg);
export const auth=getAuth(app);
export const db=getFirestore(app);

/* Siswa login dengan NIS; di Firebase disimpan sebagai email sintetis. Guru memakai email asli. */
export const DOMAIN='siswa.astrolab.id';
export const toEmail=id=>{id=id.trim().toLowerCase();return id.includes('@')?id:`${id}@${DOMAIN}`};

/* Buat akun siswa tanpa mengeluarkan guru dari sesinya (pakai instance Firebase sementara). */
export async function createStudentAccount(nis,pw){
  const sec=initializeApp(cfg,'sec'+Date.now()+Math.random());
  const a=getAuth(sec);
  try{const c=await createUserWithEmailAndPassword(a,toEmail(nis),pw);return c.user.uid}
  finally{try{await signOut(a)}catch{}await deleteApp(sec)}
}
