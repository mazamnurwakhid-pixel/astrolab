/* AstroLab Virtual - mesin simulasi. Hook ke Firebase lewat objek Lab (lihat student.js). */
const Lab={h:{},on(e,f){this.h[e]=f},emit(e,d){this.h[e]&&this.h[e](d)}};window.Lab=Lab;
const $=s=>document.querySelector(s),cv=$('#cv'),cx=cv.getContext('2d'),rw=String.raw;
let W=0,H=0,gi=0,cur=0,M=0,last=0,stars=[],sc={ok:0,n:0,pts:0},Q=null,live={},done=false;
const P={a:2.5,e:.5,sp:1,T:5772,lR:0,lD:1,Ab:4.83,v0:20,th:45,g:9.8,pm:1,pk:40,pA:10,lam:550,dd:.2,LL:2,phi:2.3,fr:1.2,Th:10,tt:15,H0:70,dH:300,m1:1.2,m2:.8,ab:3};
const rr=Array.from({length:100},()=>Math.random());
const rnd=(a,b,d=1)=>+(a+Math.random()*(b-a)).toFixed(d);
const nf=(v,d=2,g=true)=>(+v).toLocaleString('id-ID',{maximumFractionDigits:d,useGrouping:g});
const fx=(v,d=2)=>nf(v,d),tx=(v,d=2)=>nf(v,d,false).replace(',','{,}');
function tex(){if(window.MathJax&&MathJax.typesetPromise){MathJax.typesetClear&&MathJax.typesetClear();MathJax.typesetPromise([$('main')]).catch(()=>{})}}
function fit(){const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;cv.width=r.width*d;cv.height=r.height*d;cx.setTransform(d,0,0,d,0,0);W=r.width;H=r.height;stars=Array.from({length:90},()=>[Math.random()*W,Math.random()*H,Math.random()*1.2+.2])}
function bg(){cx.fillStyle='#050814';cx.fillRect(0,0,W,H);cx.fillStyle='#fff';stars.forEach(s=>{cx.globalAlpha=.35+s[2]/2;cx.fillRect(s[0],s[1],s[2],s[2])});cx.globalAlpha=1;cx.font='12px Outfit,sans-serif'}
function axes(x0,x1,y0,y1,xl,yl){const m={l:56,r:W-14,t:16,b:H-36},X=x=>m.l+(x-x0)/(x1-x0)*(m.r-m.l),Y=y=>m.b-(y-y0)/(y1-y0)*(m.b-m.t);cx.strokeStyle='#4a5590';cx.fillStyle='#9aa5cf';cx.beginPath();cx.moveTo(m.l,m.t);cx.lineTo(m.l,m.b);cx.lineTo(m.r,m.b);cx.stroke();
for(let i=0;i<=4;i++){const x=x0+(x1-x0)*i/4,y=y0+(y1-y0)*i/4;cx.fillText(fx(x,x1>100?0:1),X(x)-12,m.b+14);cx.fillText(fx(y,y1>100?0:2),4,Y(y)+4)}
cx.fillText(xl,m.r-90,m.b+30);cx.fillText(yl,m.l+8,m.t+12);return{X,Y,y0}}
function curve(A,fn,x0,x1,col,fl){const p=()=>{cx.beginPath();for(let i=0;i<=300;i++){const x=x0+(x1-x0)*i/300;i?cx.lineTo(A.X(x),A.Y(fn(x))):cx.moveTo(A.X(x),A.Y(fn(x)))}};
if(fl){p();cx.lineTo(A.X(x1),A.Y(A.y0));cx.lineTo(A.X(x0),A.Y(A.y0));cx.fillStyle=col;cx.globalAlpha=.18;cx.fill();cx.globalAlpha=1}
p();cx.strokeStyle=col;cx.lineWidth=2.5;cx.stroke();cx.lineWidth=1}
function dot(x,y,r,c,glow){cx.fillStyle=c;if(glow){cx.shadowColor=c;cx.shadowBlur=glow}cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.shadowBlur=0}
function solveE(m,e){let E=m;for(let i=0;i<30;i++)E-=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E));return E}
function tc(T){T/=100;const c=x=>Math.max(0,Math.min(255,x))|0;const r=T<=66?255:329.7*Math.pow(T-60,-.1332),g=T<=66?99.47*Math.log(T)-161.1:288.12*Math.pow(T-60,-.0755),b=T>=66?255:T<=19?0:138.52*Math.log(T-10)-305.04;return`rgb(${c(r)},${c(g)},${c(b)})`}
function cls(T){return T>30000?'O':T>10000?'B':T>7500?'A':T>6000?'F':T>5200?'G':T>3700?'K':'M'}
const pick=(a,b)=>Math.random()<.5?a():b();

const G=[
{n:'Fisika',m:[
{n:'Gerak parabola',d:rw`Bola ditembakkan dari tanah: $x=v_0\cos\theta\,t$ dan $y=v_0\sin\theta\,t-\tfrac{1}{2}gt^2$. Ubah $g$ untuk membandingkan Bumi, Bulan, dan Mars.`,
c:[{id:'v0',l:rw`Kecepatan awal $v_0$ (m/s)`,min:5,max:50,s:1,f:v=>fx(v,0)},{id:'th',l:rw`Sudut tembak $\theta$`,min:5,max:85,s:1,f:v=>fx(v,0)+'°'},{id:'g',l:rw`Percepatan gravitasi $g$ (m/s²)`,min:1.6,max:25,s:.1,f:v=>fx(v,1)}],
draw(dt){const{v0,th,g}=P,a=th*Math.PI/180,T=2*v0*Math.sin(a)/g,Rg=v0*v0*Math.sin(2*a)/g,Hm=Math.pow(v0*Math.sin(a),2)/(2*g);M=(M+dt)%(T+1);const t=Math.min(M,T),k=Math.min((W-70)/Rg,(H-60)/Hm),gx=35,gy=H-30,pt=s=>[gx+v0*Math.cos(a)*s*k,gy-(v0*Math.sin(a)*s-g*s*s/2)*k];
bg();cx.strokeStyle='#4a5590';cx.beginPath();cx.moveTo(10,gy);cx.lineTo(W-10,gy);cx.stroke();cx.setLineDash([5,5]);cx.strokeStyle='#ff3d86';cx.beginPath();for(let i=0;i<=60;i++){const p=pt(T*i/60);i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])}cx.stroke();cx.setLineDash([]);
const p=pt(t);dot(p[0],p[1],7,'#00b56a');cx.fillStyle='#9aa5cf';cx.fillText('R = '+fx(Rg)+' m',gx+Rg*k/2-30,gy+18);cx.fillText('H = '+fx(Hm)+' m',gx+Rg*k/2+8,gy-Hm*k-8)},
rd(){const{v0,th,g}=P,a=th*Math.PI/180;return[['Jangkauan R',fx(v0*v0*Math.sin(2*a)/g)+' m'],['Tinggi maksimum H',fx(Math.pow(v0*Math.sin(a),2)/(2*g))+' m'],['Waktu terbang',fx(2*v0*Math.sin(a)/g)+' s'],['Kecepatan horizontal',fx(v0*Math.cos(a))+' m/s']]},
q(){return pick(()=>{const v=rnd(10,40,0),t=rnd(20,70,0);return{q:rw`Peluru ditembakkan dengan kecepatan $${tx(v,0)}\ \mathrm{m/s}$ dan sudut $${tx(t,0)}^\circ$ terhadap horizontal ($g=9{,}8\ \mathrm{m/s^2}$). Berapa jangkauan horizontalnya?`,u:'m',ans:v*v*Math.sin(2*t*Math.PI/180)/9.8,sol:rw`$R=\dfrac{v_0^2\sin 2\theta}{g}$.`}},()=>{const v=rnd(10,40,0),t=rnd(30,80,0);return{q:rw`Sebuah bola dilempar dengan $v_0=${tx(v,0)}\ \mathrm{m/s}$ pada sudut $${tx(t,0)}^\circ$ ($g=9{,}8\ \mathrm{m/s^2}$). Hitung tinggi maksimumnya.`,u:'m',ans:Math.pow(v*Math.sin(t*Math.PI/180),2)/19.6,sol:rw`$H=\dfrac{v_0^2\sin^2\theta}{2g}$.`}})}},
{n:'Osilasi pegas',d:rw`Beban bermassa $m$ pada pegas: $\omega=\sqrt{k/m}$, $T=2\pi\sqrt{m/k}$, $x(t)=A\cos\omega t$. Tampilan dipercepat atau diperlambat agar satu periode sekitar 2 detik.`,
c:[{id:'pm',l:rw`Massa $m$ (kg)`,min:.1,max:5,s:.1,f:v=>fx(v,1)},{id:'pk',l:rw`Konstanta pegas $k$ (N/m)`,min:5,max:200,s:1,f:v=>fx(v,0)},{id:'pA',l:rw`Amplitudo $A$ (cm)`,min:2,max:30,s:1,f:v=>fx(v,0)}],
draw(dt){const{pm,pk}=P,w=Math.sqrt(pk/pm),T=2*Math.PI/w;M+=dt*T/2;const x=Math.cos(w*M),my=H*.2,bx=W/2+x*W*.28;bg();
cx.strokeStyle='#9aa5cf';cx.lineWidth=3;cx.beginPath();cx.moveTo(24,my-30);cx.lineTo(24,my+30);cx.stroke();cx.lineWidth=2;cx.beginPath();cx.moveTo(24,my);for(let i=1;i<=14;i++)cx.lineTo(24+(bx-48-24)*i/14,my+(i<14?(i%2?-12:12):0));cx.lineTo(bx-24,my);cx.stroke();cx.lineWidth=1;
cx.fillStyle='#ff5c39';cx.fillRect(bx-24,my-24,48,48);cx.setLineDash([4,4]);cx.strokeStyle='#4a5590';cx.beginPath();cx.moveTo(W/2,my-40);cx.lineTo(W/2,my+40);cx.stroke();cx.setLineDash([]);
const gy=H*.68,amp=H*.2,ph=(M%(3*T))/(3*T);cx.beginPath();cx.moveTo(40,gy);cx.lineTo(W-20,gy);cx.stroke();cx.strokeStyle='#00b56a';cx.lineWidth=2.5;cx.beginPath();for(let i=0;i<=200;i++){const X=40+(W-60)*i/200,Y=gy-amp*Math.cos(2*Math.PI*3*i/200);i?cx.lineTo(X,Y):cx.moveTo(X,Y)}cx.stroke();cx.lineWidth=1;
dot(40+(W-60)*ph,gy-amp*x,6,'#ff3d86');cx.fillStyle='#9aa5cf';cx.fillText('x(t), tiga periode',48,gy-amp-8)},
rd(){const{pm,pk,pA}=P,w=Math.sqrt(pk/pm),A=pA/100;return[['Periode T',fx(2*Math.PI/w,3)+' s'],['Frekuensi f',fx(w/2/Math.PI,3)+' Hz'],['Frekuensi sudut ω',fx(w)+' rad/s'],['Kecepatan maks',fx(A*w,3)+' m/s'],['Energi total',fx(.5*pk*A*A,4)+' J']]},
q(){return pick(()=>{const m=rnd(.2,3,1),k=rnd(10,150,0);return{q:rw`Beban $${tx(m,1)}\ \mathrm{kg}$ digantung pada pegas dengan $k=${tx(k,0)}\ \mathrm{N/m}$. Berapa periode osilasinya?`,u:'s',ans:2*Math.PI*Math.sqrt(m/k),sol:rw`$T=2\pi\sqrt{\dfrac{m}{k}}$.`}},()=>{const k=rnd(20,120,0),T=rnd(.3,1.5,2);return{q:rw`Sistem pegas dengan $k=${tx(k,0)}\ \mathrm{N/m}$ berosilasi dengan periode $${tx(T)}\ \mathrm{s}$. Hitung massa bebannya.`,u:'kg',ans:k*T*T/(4*Math.PI*Math.PI),sol:rw`$m=\dfrac{kT^2}{4\pi^2}$.`}})}},
{n:'Interferensi celah ganda',d:rw`Percobaan Young: jarak antar pita terang $\Delta y=\dfrac{\lambda L}{d}$, dengan intensitas $I\propto\cos^2\beta\,\mathrm{sinc}^2\alpha$ dan $\beta=\dfrac{\pi d y}{\lambda L}$. Lebar celah dibuat $d/4$.`,
c:[{id:'lam',l:rw`Panjang gelombang $\lambda$ (nm)`,min:400,max:700,s:5,f:v=>fx(v,0)},{id:'dd',l:rw`Jarak celah $d$ (mm)`,min:.05,max:.5,s:.01,f:v=>fx(v)},{id:'LL',l:rw`Jarak ke layar $L$ (m)`,min:.5,max:3,s:.1,f:v=>fx(v,1)}],
draw(){const{lam,dd,LL}=P,dy=lam*LL/dd*1e-3,yr=Math.max(6,Math.min(40,6*dy)),col=`hsl(${270-(lam-400)*.9},100%,60%)`;bg();const A=axes(-yr,yr,0,1,'y layar (mm)','I relatif');
curve(A,y=>{const b=Math.PI*1e3*dd*y/(lam*LL),al=b/4,s=al?Math.sin(al)/al:1;return Math.pow(Math.cos(b),2)*s*s},-yr,yr,col,1)},
rd(){const{lam,dd,LL}=P,dy=lam*LL/dd*1e-3;return[['Jarak pita Δy',fx(dy)+' mm'],['Terang orde 2',fx(2*dy)+' mm'],['Sudut pita pertama',fx(lam/dd*1e-3)+' mrad'],['Warna',lam<450?'Ungu':lam<495?'Biru':lam<570?'Hijau':lam<590?'Kuning':lam<620?'Jingga':'Merah']]},
q(){return pick(()=>{const l=rnd(450,650,0),d=rnd(.1,.4,2),L=rnd(1,3,1);return{q:rw`Cahaya $\lambda=${tx(l,0)}\ \mathrm{nm}$ melewati dua celah berjarak $${tx(d)}\ \mathrm{mm}$. Layar berada $${tx(L,1)}\ \mathrm{m}$ dari celah. Berapa jarak antar pita terang?`,u:'mm',ans:l*L/d*1e-3,sol:rw`$\Delta y=\dfrac{\lambda L}{d}$, dengan satuan diubah ke meter.`}},()=>{const d=rnd(.1,.4,2),L=rnd(1,3,1),y=rnd(2,8,1);return{q:rw`Dua celah berjarak $${tx(d)}\ \mathrm{mm}$, layar $${tx(L,1)}\ \mathrm{m}$ dari celah, dan jarak antar pita terang $${tx(y,1)}\ \mathrm{mm}$. Hitung panjang gelombang cahaya.`,u:'nm',ans:y*d/L*1e3,sol:rw`$\lambda=\dfrac{d\,\Delta y}{L}$.`}})}},
{n:'Efek fotolistrik',d:rw`Foton berenergi $E=hf$ melepas elektron bila $hf>\phi$: $K_{maks}=hf-\phi$ dan $f_0=\phi/h$. Gunakan $h=4{,}136\times10^{-15}\ \mathrm{eV\,s}$.`,
c:[{id:'phi',l:rw`Fungsi kerja $\phi$ (eV)`,min:1.5,max:5,s:.1,f:v=>fx(v,1)},{id:'fr',l:rw`Frekuensi cahaya $f$ (PHz, $10^{15}$ Hz)`,min:.1,max:2.5,s:.01,f:v=>fx(v)}],
draw(){const{phi,fr}=P,K=f=>Math.max(0,4.136*f-phi),f0=phi/4.136;bg();const A=axes(0,2.5,0,9,'f (PHz)','K maks (eV)');curve(A,K,0,2.5,'#00b56a');
if(f0<2.5){cx.setLineDash([4,4]);cx.strokeStyle='#ff5c39';cx.beginPath();cx.moveTo(A.X(f0),A.Y(0));cx.lineTo(A.X(f0),A.Y(9));cx.stroke();cx.setLineDash([]);cx.fillStyle='#ff5c39';cx.fillText('f₀ = '+fx(f0)+' PHz',A.X(f0)+6,A.Y(8.4))}
dot(A.X(fr),A.Y(K(fr)),7,'#ff3d86',12)},
rd(){const{phi,fr}=P,E=4.136*fr,K=Math.max(0,E-phi);return[['Frekuensi ambang f₀',fx(phi/4.136)+' PHz'],['Panjang gelombang ambang',fx(1239.84/phi,0)+' nm'],['Energi foton',fx(E)+' eV'],['K maks',fx(K)+' eV'],['Potensial henti',fx(K)+' V'],['Status',E>phi?'Elektron terlepas':'Tidak ada elektron']]},
q(){return pick(()=>{const l=rnd(180,320,0),f=rnd(1.8,3.4,1);return{q:rw`Logam berfungsi kerja $${tx(f,1)}\ \mathrm{eV}$ disinari cahaya $\lambda=${tx(l,0)}\ \mathrm{nm}$. Berapa energi kinetik maksimum fotoelektron? ($hc=1239{,}84\ \mathrm{eV\,nm}$)`,u:'eV',ans:1239.84/l-f,sol:rw`$K_{maks}=\dfrac{hc}{\lambda}-\phi$.`}},()=>{const f=rnd(1.8,4.5,1);return{q:rw`Fungsi kerja suatu logam $${tx(f,1)}\ \mathrm{eV}$. Berapa panjang gelombang ambang efek fotolistrik? ($hc=1239{,}84\ \mathrm{eV\,nm}$)`,u:'nm',ans:1239.84/f,sol:rw`$\lambda_0=\dfrac{hc}{\phi}$.`}})}},
{n:'Peluruhan radioaktif',d:rw`Jumlah inti $N=N_0\,2^{-t/T_{1/2}}$, konstanta peluruhan $\lambda=\dfrac{\ln 2}{T_{1/2}}$. Kotak hijau menunjukkan 100 inti yang masih bertahan.`,
c:[{id:'Th',l:rw`Waktu paruh $T_{1/2}$ (hari)`,min:1,max:50,s:.5,f:v=>fx(v,1)},{id:'tt',l:rw`Waktu $t$ (hari)`,min:0,max:300,s:1,f:v=>fx(v,0)}],
draw(){const{Th,tt}=P,x1=Math.max(6*Th,tt*1.05),N=t=>1000*Math.pow(2,-t/Th),f=Math.pow(2,-tt/Th);bg();const A=axes(0,x1,0,1000,'t (hari)','N inti');curve(A,N,0,x1,'#ff5c39',1);
cx.setLineDash([4,4]);cx.strokeStyle='#9aa5cf';cx.beginPath();cx.moveTo(A.X(0),A.Y(500));cx.lineTo(A.X(Th),A.Y(500));cx.lineTo(A.X(Th),A.Y(0));cx.stroke();cx.setLineDash([]);dot(A.X(tt),A.Y(N(tt)),6,'#ff3d86',10);
rr.forEach((r,i)=>dot(W-140+(i%10)*12,26+Math.floor(i/10)*12,4.5,r<f?'#00b56a':'#3a416b'))},
rd(){const{Th,tt}=P,f=Math.pow(2,-tt/Th);return[['Konstanta λ',fx(Math.LN2/Th,4)+' /hari'],['N tersisa (dari 1000)',fx(1000*f,1)],['Fraksi tersisa',fx(f*100,2)+' %'],['Jumlah waktu paruh',fx(tt/Th)]]},
q(){return pick(()=>{const N=rnd(400,2000,0),T=rnd(2,20,1),t=rnd(5,60,0);return{q:rw`Sampel awal berisi $${tx(N,0)}$ inti dengan waktu paruh $${tx(T,1)}\ \mathrm{hari}$. Berapa inti yang tersisa setelah $${tx(t,0)}\ \mathrm{hari}$?`,u:'inti',ans:N*Math.pow(2,-t/T),sol:rw`$N=N_0\,2^{-t/T_{1/2}}$.`}},()=>{const T=rnd(2,30,1);return{q:rw`Suatu isotop memiliki waktu paruh $${tx(T,1)}\ \mathrm{hari}$. Hitung konstanta peluruhannya.`,u:'per hari',ans:Math.LN2/T,sol:rw`$\lambda=\dfrac{\ln 2}{T_{1/2}}$.`}})}}
]},
{n:'Fisika Astronomi',m:[
{n:'Orbit Kepler',d:rw`Hukum III Kepler: $T^2=a^3$ ($T$ dalam tahun, $a$ dalam AU). Sektor berwarna mewakili selang waktu yang sama, jadi luasnya sama (Hukum II). Kecepatan: $v=29{,}78\sqrt{\dfrac{2}{r}-\dfrac{1}{a}}\ \mathrm{km/s}$.`,
c:[{id:'a',l:rw`Setengah sumbu panjang $a$ (AU)`,min:.4,max:30,s:.1,f:v=>fx(v,1)},{id:'e',l:rw`Eksentrisitas $e$`,min:0,max:.95,s:.01,f:v=>fx(v)},{id:'sp',l:'Kecepatan simulasi (tahun/detik)',min:.05,max:20,s:.05,f:v=>fx(v)}],
draw(dt){const{a,e}=P,b=a*Math.sqrt(1-e*e),T=Math.pow(a,1.5);M=(M+2*Math.PI*P.sp*dt/T)%(2*Math.PI);
const k=Math.min(W*.92/(2*a),H*.9/(2*b)),ox=W/2,oy=H/2,pos=m=>{const E=solveE(m,e);return[ox+a*Math.cos(E)*k,oy-b*Math.sin(E)*k,E]};
bg();cx.strokeStyle='#4a5590';cx.beginPath();cx.ellipse(ox,oy,a*k,b*k,0,0,7);cx.stroke();
const sx=ox+a*e*k;cx.fillStyle='rgba(255,92,57,.35)';cx.beginPath();cx.moveTo(sx,oy);for(let i=0;i<=24;i++){const p=pos(M-i/24*Math.PI/3);cx.lineTo(p[0],p[1])}cx.closePath();cx.fill();
dot(sx,oy,7,'#ffd34d');const p=pos(M),r=a*(1-e*Math.cos(p[2]));dot(p[0],p[1],6,'#00b56a');cx.fillStyle='#9aa5cf';cx.fillText('Matahari (fokus)',sx+10,oy+18);live={r,v:29.78*Math.sqrt(2/r-1/a)}},
rd(){const{a,e}=P;return[['Periode T',fx(Math.pow(a,1.5))+' tahun'],['Perihelion q',fx(a*(1-e))+' AU'],['Aphelion Q',fx(a*(1+e))+' AU'],['Jarak sekarang',fx(live.r||0)+' AU'],['Kecepatan sekarang',fx(live.v||0)+' km/s'],['v perihelion',fx(29.78*Math.sqrt((1+e)/(a*(1-e))))+' km/s']]},
q(){return pick(()=>{const a=rnd(1.5,9),e=rnd(.1,.8,2);return{q:rw`Asteroid mengorbit Matahari dengan $a=${tx(a,1)}\ \mathrm{AU}$ dan $e=${tx(e)}$. Hitung kecepatannya di perihelion. (Kecepatan orbit Bumi $29{,}78\ \mathrm{km/s}$)`,u:'km/s',ans:29.78*Math.sqrt((1+e)/(a*(1-e))),sol:rw`Vis-viva: $v_p=29{,}78\sqrt{\dfrac{1+e}{a(1-e)}}$.`}},()=>{const a=rnd(2,25);return{q:rw`Komet berperiode panjang memiliki $a=${tx(a,1)}\ \mathrm{AU}$. Berapa periode orbitnya?`,u:'tahun',ans:Math.pow(a,1.5),sol:rw`$T^2=a^3$, jadi $T=a^{3/2}$.`}})}},
{n:'Spektrum bintang',d:rw`Hukum Wien: $\lambda_{maks}T=2{,}898\times10^{-3}\ \mathrm{m\,K}$. Luminositas: $\dfrac{L}{L_\odot}=\left(\dfrac{R}{R_\odot}\right)^2\left(\dfrac{T}{T_\odot}\right)^4$. Garis putus-putus menandai $\lambda_{maks}$.`,
c:[{id:'T',l:rw`Temperatur $T$ (K)`,min:2000,max:40000,s:100,f:v=>fx(v,0)},{id:'lR',l:rw`Jari-jari $R$ (skala log)`,min:-1,max:2,s:.01,f:v=>fx(Math.pow(10,v))+' R☉'}],
draw(){const T=P.T,lp=2.898e6/T,m={l:46,r:W-16,t:20,b:H-34},X=l=>m.l+(l-100)/2900*(m.r-m.l),B=l=>{const h=1.4388e7;return Math.pow(lp/l,5)*(Math.exp(h/(lp*T))-1)/(Math.exp(h/(l*T))-1)},Y=v=>m.b-v*(m.b-m.t-20);
bg();const g=cx.createLinearGradient(X(380),0,X(750),0);['#7a3cff','#2f6bff','#00b56a','#e5e53a','#ff9a2f','#ff3b2f'].forEach((c,i)=>g.addColorStop(i/5,c));cx.globalAlpha=.28;cx.fillStyle=g;cx.fillRect(X(380),m.t,X(750)-X(380),m.b-m.t);cx.globalAlpha=1;
cx.strokeStyle='#4a5590';cx.beginPath();cx.moveTo(m.l,m.t);cx.lineTo(m.l,m.b);cx.lineTo(m.r,m.b);cx.stroke();
cx.fillStyle='#9aa5cf';for(let l=500;l<=3000;l+=500)cx.fillText(l,X(l)-10,m.b+16);cx.fillText('λ (nm)',m.r-40,m.b+30);cx.fillText('intensitas relatif',m.l+6,m.t+2);
cx.strokeStyle=tc(T);cx.lineWidth=3;cx.beginPath();for(let l=100;l<=3000;l+=10){const x=X(l),y=Y(B(l));l==100?cx.moveTo(x,y):cx.lineTo(x,y)}cx.stroke();cx.lineWidth=1;
cx.setLineDash([4,4]);cx.strokeStyle='#ff3d86';const px=X(Math.min(3000,Math.max(100,lp)));cx.beginPath();cx.moveTo(px,m.t);cx.lineTo(px,m.b);cx.stroke();cx.setLineDash([]);cx.fillStyle='#ff3d86';cx.fillText('λmaks = '+fx(lp,0)+' nm',Math.min(px+6,m.r-100),m.t+34);
dot(m.r-60,m.t+70,8+22*(P.lR+1),tc(T),24)},
rd(){const T=P.T,R=Math.pow(10,P.lR),L=R*R*Math.pow(T/5772,4);return[['λmaks (Wien)',fx(2.898e6/T,0)+' nm'],['Kelas spektrum',cls(T)],['L / L☉',fx(L,3)],['M bolometrik',fx(4.74-2.5*Math.log10(L))],['Jari-jari',fx(R)+' R☉'],['Temperatur',fx(T,0)+' K']]},
q(){return pick(()=>{const T=rnd(3500,20000,0),R=rnd(.5,30);return{q:rw`Bintang bertemperatur $${tx(T,0)}\ \mathrm{K}$ dan berjari-jari $${tx(R)}\,R_\odot$. Hitung luminositasnya dalam $L_\odot$. ($T_\odot=5772\ \mathrm{K}$)`,u:'L☉',ans:R*R*Math.pow(T/5772,4),sol:rw`$\dfrac{L}{L_\odot}=\left(\dfrac{R}{R_\odot}\right)^2\left(\dfrac{T}{T_\odot}\right)^4$, dari $L=4\pi R^2\sigma T^4$.`}},()=>{const l=rnd(250,900,0);return{q:rw`Spektrum bintang memuncak pada $\lambda=${tx(l,0)}\ \mathrm{nm}$. Berapa temperatur permukaannya? ($b=2{,}898\times10^{-3}\ \mathrm{m\,K}$)`,u:'K',ans:2.898e6/l,sol:rw`$T=\dfrac{b}{\lambda_{maks}}$.`}})}},
{n:'Paralaks & magnitudo',d:rw`Paralaks $p''=\dfrac{1}{d}$ ($d$ dalam pc), modulus jarak $m-M=5\log\dfrac{d}{10}$. Sudut digambar diperbesar agar terlihat; Bumi dan posisinya 6 bulan kemudian sama-sama ditarik garis ke bintang.`,
c:[{id:'lD',l:rw`Jarak $d$ (skala log)`,min:0,max:3,s:.01,f:v=>fx(Math.pow(10,v))+' pc'},{id:'Ab',l:rw`Magnitudo mutlak $M$`,min:-5,max:15,s:.1,f:v=>fx(v,1)}],
draw(dt){M=(M+dt*.6)%(2*Math.PI);const d=Math.pow(10,P.lD),R=Math.min(80,W/5),ox=W/2,oy=H-70,sy=oy-(60+(H-190)*(P.lD/3));
bg();cx.strokeStyle='#4a5590';cx.beginPath();cx.ellipse(ox,oy,R,R*.35,0,0,7);cx.stroke();dot(ox,oy,6,'#ffd34d');
const ex=ox+R*Math.cos(M),ey=oy+R*Math.sin(M)*.35,fx2=2*ox-ex,fy2=2*oy-ey;cx.strokeStyle='rgba(255,61,134,.7)';cx.beginPath();cx.moveTo(ex,ey);cx.lineTo(ox,sy);cx.moveTo(fx2,fy2);cx.lineTo(ox,sy);cx.stroke();
dot(ex,ey,5,'#00b56a');cx.strokeStyle='#00b56a';cx.beginPath();cx.arc(fx2,fy2,5,0,7);cx.stroke();dot(ox,sy,5,'#fff',14);
cx.fillStyle='#9aa5cf';cx.fillText('Bumi sekarang',ex+8,ey-8);cx.fillText('Bumi 6 bulan kemudian',fx2+8,fy2+16);cx.fillText('Bintang, p = '+fx(1000/d,2)+' mas',ox+12,sy+4)},
rd(){const d=Math.pow(10,P.lD),m=P.Ab+5*Math.log10(d/10);return[['Paralaks p',fx(1000/d,2)+' mas'],['Jarak',fx(d)+' pc'],['Jarak',fx(d*3.2616)+' tahun cahaya'],['Magnitudo tampak m',fx(m)],['Modulus jarak m−M',fx(m-P.Ab)],['Fluks vs 10 pc',fx(Math.pow(10/d,2),4)]]},
q(){return pick(()=>{const m=rnd(6,14),Mm=rnd(-2,6);return{q:rw`Bintang bermagnitudo tampak $m=${tx(m)}$ dan magnitudo mutlak $M=${tx(Mm)}$. Abaikan ekstingsi. Berapa jaraknya?`,u:'pc',ans:Math.pow(10,(m-Mm+5)/5),sol:rw`$m-M=5\log d-5$, jadi $d=10^{(m-M+5)/5}$.`}},()=>{const p=rnd(2,80,1),Mm=rnd(0,8);return{q:rw`Bintang punya paralaks $${tx(p,1)}\ \mathrm{mas}$ dan magnitudo mutlak $M=${tx(Mm)}$. Hitung magnitudo tampaknya.`,u:'',ans:Mm+5*Math.log10(1000/p/10),sol:rw`$d=\dfrac{1000}{p}\ \mathrm{pc}$ (dengan $p$ dalam mas), lalu $m=M+5\log\dfrac{d}{10}$.`}})}},
{n:'Hukum Hubble',d:rw`Galaksi menjauh dengan kecepatan $v=H_0\,d$. Untuk $z\ll1$: $z\approx\dfrac{v}{c}$, dan umur Hubble $t_H=\dfrac{1}{H_0}$.`,
c:[{id:'H0',l:rw`Konstanta Hubble $H_0$ (km/s/Mpc)`,min:50,max:100,s:1,f:v=>fx(v,0)},{id:'dH',l:rw`Jarak galaksi $d$ (Mpc)`,min:10,max:1000,s:10,f:v=>fx(v,0)}],
draw(){const{H0,dH}=P;bg();const A=axes(0,1000,0,1e5,'d (Mpc)','v (km/s)');curve(A,d=>H0*d,0,1000,'#ff3d86');dot(A.X(dH),A.Y(H0*dH),7,'#00b56a',12)},
rd(){const{H0,dH}=P,v=H0*dH;return[['Kecepatan resesi v',fx(v,0)+' km/s'],['Pergeseran merah z',fx(v/2.998e5,4)],['Jarak',fx(dH*3.2616,0)+' juta th cahaya'],['Umur Hubble',fx(977.8/H0,1)+' miliar tahun']]},
q(){return pick(()=>{const H=rnd(60,80,0),d=rnd(50,600,0);return{q:rw`Dengan $H_0=${tx(H,0)}\ \mathrm{km/s/Mpc}$, berapa kecepatan resesi galaksi yang berjarak $${tx(d,0)}\ \mathrm{Mpc}$?`,u:'km/s',ans:H*d,sol:rw`$v=H_0\,d$.`}},()=>{const H=rnd(60,80,0),z=rnd(.01,.08,3);return{q:rw`Galaksi memiliki pergeseran merah $z=${tx(z,3)}$. Dengan $H_0=${tx(H,0)}\ \mathrm{km/s/Mpc}$ dan $c=2{,}998\times10^5\ \mathrm{km/s}$, berapa jaraknya?`,u:'Mpc',ans:2.998e5*z/H,sol:rw`$d=\dfrac{cz}{H_0}$.`}})}},
{n:'Bintang ganda',d:rw`Hukum III Kepler untuk sistem ganda: $m_1+m_2=\dfrac{a^3}{P^2}$ ($m$ dalam $M_\odot$, $a$ dalam AU, $P$ dalam tahun). Jarak ke pusat massa: $r_1=\dfrac{a\,m_2}{m_1+m_2}$.`,
c:[{id:'m1',l:rw`Massa bintang 1 $m_1$ ($M_\odot$)`,min:.2,max:10,s:.1,f:v=>fx(v,1)},{id:'m2',l:rw`Massa bintang 2 $m_2$ ($M_\odot$)`,min:.2,max:10,s:.1,f:v=>fx(v,1)},{id:'ab',l:rw`Jarak pisah $a$ (AU)`,min:.5,max:20,s:.1,f:v=>fx(v,1)}],
draw(dt){const{m1,m2,ab}=P,Mt=m1+m2,r1=ab*m2/Mt,r2=ab*m1/Mt,k=Math.min(W,H)*.42/ab,ox=W/2,oy=H/2;M+=dt*1.05;bg();cx.strokeStyle='#4a5590';[r1,r2].forEach(r=>{cx.beginPath();cx.arc(ox,oy,r*k,0,7);cx.stroke()});
cx.beginPath();cx.moveTo(ox-6,oy);cx.lineTo(ox+6,oy);cx.moveTo(ox,oy-6);cx.lineTo(ox,oy+6);cx.stroke();
dot(ox+r1*k*Math.cos(M),oy+r1*k*Math.sin(M),5+3*Math.sqrt(m1),'#ffd34d',14);dot(ox-r2*k*Math.cos(M),oy-r2*k*Math.sin(M),5+3*Math.sqrt(m2),'#ff5c39',14);cx.fillStyle='#9aa5cf';cx.fillText('+ pusat massa',ox+8,oy+16)},
rd(){const{m1,m2,ab}=P,Mt=m1+m2,P2=Math.sqrt(ab*ab*ab/Mt),r1=ab*m2/Mt,r2=ab*m1/Mt;return[['Periode P',fx(P2,3)+' tahun'],['Massa total',fx(Mt,1)+' M☉'],['r1 dari pusat massa',fx(r1,2)+' AU'],['r2 dari pusat massa',fx(r2,2)+' AU'],['v bintang 1',fx(4.74047*2*Math.PI*r1/P2,1)+' km/s'],['v bintang 2',fx(4.74047*2*Math.PI*r2/P2,1)+' km/s']]},
q(){return pick(()=>{const a=rnd(2,20,1),Mt=rnd(1,12,1),P2=+Math.sqrt(a*a*a/Mt).toFixed(1);return{q:rw`Dua bintang mengorbit pusat massa dengan jarak pisah $${tx(a,1)}\ \mathrm{AU}$ dan periode $${tx(P2,1)}\ \mathrm{tahun}$. Berapa massa total sistem?`,u:'M☉',ans:a*a*a/(P2*P2),sol:rw`$m_1+m_2=\dfrac{a^3}{P^2}$.`}},()=>{const m1=rnd(1,6,1),m2=rnd(.5,3,1),a=rnd(2,10,1);return{q:rw`Bintang ganda dengan $m_1=${tx(m1,1)}\,M_\odot$ dan $m_2=${tx(m2,1)}\,M_\odot$ terpisah $${tx(a,1)}\ \mathrm{AU}$. Berapa jarak bintang 2 dari pusat massa?`,u:'AU',ans:a*m1/(m1+m2),sol:rw`$r_2=\dfrac{a\,m_1}{m_1+m_2}$.`}})}}
]}];

const mods=()=>G[gi].m;
function build(sk){const m=mods()[cur];M=0;Lab.emit('module',G[gi].n+' · '+m.n);$('#mt').textContent=m.n;$('#md').innerHTML=m.d;
$('#gnav').innerHTML=G.map((x,i)=>`<button data-i="${i}" class="${i==gi?'on':''}">${x.n}</button>`).join('');
$('#nav').innerHTML=mods().map((x,i)=>`<button data-i="${i}" class="${i==cur?'on':''}">${x.n}</button>`).join('');
$('#gnav').querySelectorAll('button').forEach(b=>b.onclick=()=>{gi=+b.dataset.i;cur=0;build()});
$('#nav').querySelectorAll('button').forEach(b=>b.onclick=()=>{cur=+b.dataset.i;build()});
$('#ctl').innerHTML=m.c.map(c=>`<label>${c.l}<b id="o_${c.id}"></b><input type="range" id="${c.id}" min="${c.min}" max="${c.max}" step="${c.s}" value="${P[c.id]}"></label>`).join('');
m.c.forEach(c=>{const el=$('#'+c.id),u=()=>{P[c.id]=+el.value;$('#o_'+c.id).textContent=c.f(P[c.id])};el.oninput=u;u()});if(!sk)newQ()}
function newQ(){if(L&&L.N){if(L.idx>=L.N){endS(false);return}cur=Math.floor(Math.random()*mods().length);build(true);L.idx++}
Q=mods()[cur].q();done=false;$('#qt').textContent=Q.q;$('#qu').textContent=Q.u;$('#ans').value='';$('#fb').textContent='';$('#nq').textContent=L&&L.N&&L.idx>=L.N?'Selesai':'Soal berikutnya';sc2();tex()}
function sc2(){$('#sc').textContent=`Poin ${sc.pts} · benar ${sc.ok}/${sc.n}`;$('#qz h2').textContent=L&&L.N?`Soal ${L.idx} dari ${L.N} · ${mods()[cur].n}`:'Soal latihan'}
$('#ck').onclick=()=>{const v=parseFloat($('#ans').value);if(isNaN(v)||done)return;done=true;sc.n++;const ok=Math.abs(v-Q.ans)/Math.abs(Q.ans)<.03;if(ok){sc.ok++;sc.pts+=10}$('#fb').innerHTML=(ok?'<b class="ok">Benar, +10 poin.</b> ':'<b class="no">Belum tepat, +0 poin.</b> ')+`Jawaban: ${fx(Q.ans,3)} ${Q.u}. ${Q.sol} (toleransi 3%)`;sc2();tex();Lab.emit('answer',{ok,mod:mods()[cur].n})};
$('#nq').onclick=newQ;
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(W){const m=mods()[cur];m.draw(dt);$('#rd').innerHTML=m.rd().map(r=>`<div>${r[0]}<b>${r[1]}</b></div>`).join('')}requestAnimationFrame(loop)}

/* Mode fokus + timer */
let L=null,fsOK=false,iv=null;
const show=(id,v)=>$(id).hidden=!v;
function vio(why){if(!L)return;L.log.push(why);Lab.emit('violation',why);const b=$('#vb');b.textContent='Pelanggaran: '+L.log.length;b.classList.add('bad')}
async function enterFS(){try{await document.documentElement.requestFullscreen();fsOK=true}catch(e){fsOK=false}}
function endS(auto){if(!L)return;const s=Math.floor((Date.now()-L.t0)/1000),n=L.log.length,log=L.log.slice(-5).join(', ');clearInterval(iv);const N=L.N;Lab.emit('end',{auto,dur:s,viol:n});L=null;newQ();document.body.classList.remove('locked');show('#unl',0);show('#warn',0);if(document.fullscreenElement)document.exitFullscreen();
$('#sm').textContent=(auto?'Waktu sesi habis. ':'')+`Durasi belajar ${Math.floor(s/60)} menit ${s%60} detik. Pelanggaran: ${n}${n?' ('+log+')':''}. Total poin: ${sc.pts}. Benar ${sc.ok} dari ${sc.n} soal dijawab (target ${N} soal).`;show('#sum',1)}
function tick(){const r=L.end-Date.now();if(r<=0){endS(true);return}const s=Math.ceil(r/1000);$('#tm').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');$('#tm').classList.toggle('low',r<60000)}
$('#lk').onclick=()=>{show('#gate',1);$('#gn').textContent=document.fullscreenEnabled?'':'Peramban ini tidak mengizinkan layar penuh, jadi hanya deteksi pindah tab yang aktif.'};
$('#gc').onclick=()=>show('#gate',0);
$('#gs').onclick=async()=>{const p=$('#pin').value.trim(),dur=Math.max(1,Math.min(240,+$('#dur').value||30));if(p.length<4){$('#gn').textContent='PIN minimal 4 karakter.';return}
const N=Math.max(1,Math.min(50,+$('#cnt').value||10));sc={ok:0,n:0,pts:0};L={pin:p,t0:Date.now(),end:Date.now()+dur*60000,N,idx:0,log:[]};document.body.classList.add('locked');show('#gate',0);$('#vb').textContent='Pelanggaran: 0';$('#vb').classList.remove('bad');await enterFS();tick();iv=setInterval(tick,500);newQ()};
document.addEventListener('visibilitychange',()=>{if(L&&document.hidden)vio('Pindah tab/aplikasi')});
window.addEventListener('blur',()=>{if(L)vio('Jendela kehilangan fokus')});
document.addEventListener('fullscreenchange',()=>{if(L&&fsOK&&!document.fullscreenElement){vio('Keluar layar penuh');show('#warn',1)}});
$('#rf').onclick=async()=>{await enterFS();if(document.fullscreenElement)show('#warn',0)};
['copy','cut','paste','contextmenu'].forEach(ev=>document.addEventListener(ev,e=>{if(L){e.preventDefault();vio('Aksi '+ev)}}));
document.addEventListener('keydown',e=>{if(L&&(e.key==='F12'||((e.ctrlKey||e.metaKey)&&['p','s','u','c','v','t','n','w'].includes(e.key.toLowerCase())))){e.preventDefault();vio('Pintasan '+e.key)}});
window.addEventListener('beforeunload',e=>{if(L){e.preventDefault();e.returnValue=''}});
$('#un').onclick=()=>{$('#up').value='';$('#ue').textContent='';show('#unl',1)};
$('#uc').onclick=()=>show('#unl',0);
$('#uo').onclick=()=>{if($('#up').value!==L.pin){$('#ue').textContent='PIN salah.';return}endS(false)};
$('#sx').onclick=()=>show('#sum',0);

addEventListener('resize',fit);fit();build();requestAnimationFrame(loop);

/* Mode fokus dikendalikan guru */
Lab.startFocus=async(ms,N)=>{sc={ok:0,n:0,pts:0};L={pin:'',t0:Date.now(),end:Date.now()+ms,N,idx:0,log:[]};document.body.classList.add('locked');$('#vb').textContent='Pelanggaran: 0';$('#vb').classList.remove('bad');await enterFS();tick();iv=setInterval(tick,500);newQ()};
Lab.endFocus=()=>{if(L)endS(false)};
Lab.focusing=()=>!!L;
window.tex=tex;
