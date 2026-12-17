(function(){
if(!window.G||!G.pro||!/[?&]career/.test(location.search))return;
document.title='ดาวรุ่งสู่ตำนาน';
var d=document,TM=G.TM,KEY='fg11_pro2',R=Math.random,cl=function(v,a,b){return Math.max(a,Math.min(b,v))},C=null,tab=0;
try{C=JSON.parse(localStorage.getItem(KEY))}catch(e){}
var POS={9:['กองหน้า',.45,.15],7:['ปีก',.3,.3],8:['กองกลางตัวรุก',.2,.35],2:['กองหลัง',.05,.05]},SK={spd:'ความเร็ว',sho:'การยิง',pas:'การจ่าย',dri:'เลี้ยงบอล'},STR=[84,86,82,87,85];
var BASE=TM.slice(),LG={BASE:'ทีมในเกม (5 ทีม)',PL:'พรีเมียร์ลีก',PD:'ลาลีกา',SA:'เซเรีย อา',BL1:'บุนเดสลีกา',FL1:'ลีกเอิง',DED:'เอเรดิวิซี',PPL:'ลีกโปรตุเกส',ELC:'แชมเปียนชิพ',BSA:'ลีกบราซิล'};
var BIG={'Man City':89,'Arsenal':88,'Liverpool':87,'Chelsea':85,'Man United':84,'Tottenham':83,'Real Madrid':89,'Barça':88,'Atleti':85,'Inter':87,'Napoli':85,'Milan':84,'Juventus':84,'Bayern':89,'Dortmund':85,'Leverkusen':84,'PSG':89};
var KIT=['#c8102e','#1c4fa0','#f2f2f2','#0b6b3a','#f4c20d','#6a1b4d','#6cabdd','#e85d04','#111827'];
function clean(t){return String(t).replace(/[<>&",|]/g,'')}
function toTeam(t,n){var sq=t.squad.slice(),used=[];
  function take(re){var i=sq.findIndex(function(x){return re.test(x.pos)});var x=i>=0?sq.splice(i,1)[0]:sq.shift();var w=x?clean(x.n).split(' '):[];return w.length?w[w.length-1]:'สำรอง'+(used.push(1))}
  var G_=/Keeper/,D=/Back|Defen/,M_=/Midfield/,F=/Wing|Forward|Offen|Striker/,p=[G_,D,D,D,D,M_,M_,F,M_,F,F,G_,D,D,M_,M_,F].map(take);
  var h=0;for(var i=0;i<t.team.length;i++)h=(h*31+t.team.charCodeAt(i))>>>0;var k=h%KIT.length,name=clean(t.team);
  return{n:name,c:name.replace(/\s/g,'').slice(0,3).toUpperCase(),f:'4-2-3-1',g:'k'+k,h:[KIT[k],k===2?'#1b2a4a':'#ffffff'],a:k===2?['#111827','#111827']:['#f2f2f2','#1b2a4a'],p:p.join(','),s:BIG[name]||78+h%6}}
function setTeams(list){TM.length=0;(list||BASE).forEach(function(t){TM.push(t)})}
function load(code,ok){if(code==='BASE'){setTeams();return ok()}
  var tk='';try{tk=localStorage.getItem('tk')}catch(e){}
  show('<h2>กำลังดึงข้อมูล '+LG[code]+'…</h2>');
  fetch('/api/squads?comp='+code,{headers:tk?{Authorization:'Bearer '+tk}:{}}).then(function(x){return x.json().then(function(j){if(!x.ok||!j.teams||j.teams.length<4)throw new Error(j.error||'ไม่มีข้อมูลทีม');return j})})
  .then(function(j){setTeams(j.teams.map(toTeam));ok()}).catch(function(e){setTeams();show('<h2>ดึงข้อมูลไม่สำเร็จ</h2>'+esc(e.message)+'<br><button id="again" class="go">ลองใหม่</button>');$('again').onclick=create})}
if(C&&C.teams)setTeams(C.teams);
function M2(){return TM.length+TM.length%2}
function L(){return 2*(M2()-1)-(TM.length%2?2:0)}
function ROUNDS(){return 2*(M2()-1)}
function ids(){return TM.map(function(t,i){return i}).filter(function(i){return i!==C.team})}
function str(i){return TM[i].s||STR[i]||83}
var LOOK={skin:'#e2ab83',hair:'quiff',hc:'#2a1b10',boot:'#e8ff2a',no:'9',face:'0',acc:'0'},HS={'':'สั้น',buzz:'สกินเฮด',quiff:'เสยตั้ง',fringe:'หน้าม้า',bun:'มัดจุก',afro:'แอฟโฟร',beard:'ไว้เครา'};
function faceSVG(sz){var l=C.look,t=TM[C.team],h=l.hair,c=l.hc,s=l.skin,f=l.face|0,a=l.acc|0,k=t.h[0],w='<ellipse cx="38" cy="52" rx="4.5" ry="5.5" fill="#222"/><ellipse cx="62" cy="52" rx="4.5" ry="5.5" fill="#222"/><circle cx="39.5" cy="50" r="1.6" fill="#fff"/><circle cx="63.5" cy="50" r="1.6" fill="#fff"/>';
  var back=h==='afro'?'<circle cx="50" cy="36" r="34" fill="'+c+'"/>':h==='bun'?'<circle cx="50" cy="9" r="10" fill="'+c+'"/>':'';
  var top=h==='buzz'?'<path d="M21 46q2-34 29-34t29 34q-8-18-29-18t-29 18" fill="'+c+'" opacity=".75"/>':'<path d="M19 50q-4-40 31-40t31 40q-8-22-31-22t-31 22" fill="'+c+'"/>';
  var ex=h==='quiff'?'<path d="M30 24q18-24 42-6q-20-2-42 6" fill="'+c+'"/>':h==='fringe'?'<path d="M23 40q27-26 54 0l-6 9q-21-15-42 0" fill="'+c+'"/>':'';
  var eyes=f===2?'<path d="M32 53h12M56 53h12" stroke="#222" stroke-width="3.5" stroke-linecap="round"/>':f===3?'<ellipse cx="38" cy="52" rx="4.5" ry="5.5" fill="#222"/><circle cx="39.5" cy="50" r="1.6" fill="#fff"/><path d="M56 53q6-7 12 0" stroke="#222" stroke-width="3.5" fill="none" stroke-linecap="round"/>':f===1?w.replace(/rx="4.5" ry="5.5"/g,'rx="5.5" ry="6.5"'):w;
  var mouth=['<path d="M42 66q8 8 16 0" stroke="#7a2a2a" stroke-width="3.2" fill="none" stroke-linecap="round"/>','<path d="M39 63q11 16 22 0z" fill="#7a2a2a"/><path d="M44 71q6-4 12 0" fill="#ff7eb6"/>','<path d="M43 68h14" stroke="#7a2a2a" stroke-width="3.2" stroke-linecap="round"/>','<path d="M41 64q9 11 18 0z" fill="#7a2a2a"/>'][f]||'';
  var ac=a===1?'<rect x="26" y="45" width="21" height="13" rx="6" fill="#111"/><rect x="53" y="45" width="21" height="13" rx="6" fill="#111"/><rect x="46" y="49" width="8" height="3" fill="#111"/>':a===2?'<rect x="19" y="26" width="62" height="8" rx="4" fill="'+k+'" stroke="#fff" stroke-width="2"/>':'';
  return'<svg viewBox="0 0 100 122" width="'+sz+'" style="overflow:visible">'+back+'<rect x="42" y="76" width="16" height="14" fill="'+s+'"/><path d="M12 122q2-36 38-36t38 36z" fill="'+k+'"/><path d="M40 87q10 9 20 0" fill="'+s+'"/><circle cx="18" cy="54" r="6" fill="'+s+'"/><circle cx="82" cy="54" r="6" fill="'+s+'"/><ellipse cx="50" cy="52" rx="32" ry="30" fill="'+s+'"/>'+(h==='beard'?'<path d="M24 58q6 30 26 28t26-28q-26 14-52 0" fill="'+c+'"/>':'')+'<circle cx="28" cy="62" r="6" fill="#ff7eb6" opacity="'+(a===3?.7:.3)+'"/><circle cx="72" cy="62" r="6" fill="#ff7eb6" opacity="'+(a===3?.7:.3)+'"/>'+eyes+mouth+top+ex+ac+'<text x="50" y="115" text-anchor="middle" font-size="17" font-weight="800" fill="'+t.h[1]+'">'+esc(l.no)+'</text></svg>'}
var FACES=[['0','😊 ยิ้ม'],['1','😄 ร่า'],['2','😎 เท่'],['3','😉 ขยิบตา']],ACCS=[['0','ไม่มี'],['1','แว่นกันแดด'],['2','ที่คาดผม'],['3','สีทาแก้ม']];
function lookForm(){var l=C.look;function col(k,n){return n+' <input type="color" data-l="'+k+'" value="'+l[k]+'"> '}
  return'<h3>👕 แต่งตัวละคร</h3>'+col('skin','สีผิว')+col('hc','สีผม')+col('boot','สตั๊ด')+'<br>ทรงผม <select data-l="hair">'+opt(Object.keys(HS).map(function(k){return[k,HS[k]]}))+'</select> หน้าตา <select data-l="face">'+opt(FACES)+'</select><br>เครื่องประดับ <select data-l="acc">'+opt(ACCS)+'</select> เบอร์ <input data-l="no" type="number" min="1" max="99" value="'+esc(l.no)+'" style="width:64px"><br><button data-r="1">🎲 สุ่มลุค</button>'}
function randLook(){var p=function(a){return a[R()*a.length|0]};C.look.skin=p(['#fde0c8','#f2c6a0','#e2ab83','#c68642','#8d5524','#5c3a21']);C.look.hc=p(['#2a1b10','#4a2c1a','#c9a227','#d94a4a','#3a7bd5','#eeeeee']);C.look.hair=p(Object.keys(HS));C.look.face=p(['0','1','2','3']);C.look.acc=p(['0','1','2','3']);C.look.boot=p(['#e8ff2a','#ff7eb6','#4dd0ff','#ffffff','#ff9a3c'])}
var V3=null,LM3={},GE3=null;
function lm3(c){return LM3[c]||(LM3[c]=new THREE.MeshLambertMaterial({color:c}))}
function ms(ge,m,x,y,z,par){var o=new THREE.Mesh(ge,m);o.position.set(x,y,z);par.add(o);return o}
function pv(par,x,y,z){var o=new THREE.Group();o.position.set(x,y,z);par.add(o);return o}
function v3init(){if(V3!==null)return V3;
  try{if(!window.THREE)throw 0;var cv=d.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true}),sc=new THREE.Scene(),S=function(q,w,h){return new THREE.SphereGeometry(q,w||10,h||8)},Y=function(a,b,h){return new THREE.CylinderGeometry(a,b,h,10)};
    r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.setSize(230,230,false);cv.style.cssText='position:relative;inset:auto;width:230px;height:230px;max-width:100%;display:block;margin:0 auto;touch-action:pan-y;cursor:grab';
    sc.add(new THREE.HemisphereLight(0xe6f0ff,0x3a6a3a,.85));var sun=new THREE.DirectionalLight(0xfff3dc,.8);sun.position.set(3,6,7);sc.add(sun);
    var cam=new THREE.PerspectiveCamera(28,1,1,100);cam.position.set(0,1.55,7.6);cam.lookAt(0,1.4,0);
    var sh=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35}));sh.rotation.x=-Math.PI/2;sh.position.y=.01;sh.scale.set(1.1,.6,1);sc.add(sh);
    GE3={th:Y(.11,.1,.3),sh:Y(.1,.09,.28),bt:S(.11),to:Y(.21,.27,.52),so:Y(.27,.26,.22),hd:S(.43,20,16),hr:new THREE.SphereGeometry(.455,20,10,0,Math.PI*2,0,Math.PI*.42),bun:S(.13),eye:S(.065),dot:S(.022,6,5),ear:S(.08),ua:Y(.09,.085,.2),fa:Y(.07,.065,.19),hand:S(.085),smile:new THREE.TorusGeometry(.075,.02,6,12,Math.PI),band:new THREE.TorusGeometry(.44,.035,8,28),lens:new THREE.BoxGeometry(.2,.13,.05)};
    V3={r:r,sc:sc,cam:cam,cv:cv,g:null,yaw:0,px:null};
    cv.onpointerdown=function(e){V3.px=e.clientX;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)};cv.onpointermove=function(e){if(V3.px!=null){V3.yaw+=(e.clientX-V3.px)*.014;V3.px=e.clientX}};cv.onpointerup=cv.onpointercancel=function(){V3.px=null};
    (function tick(t){requestAnimationFrame(tick);if(!V3.g||!cv.isConnected||box.style.display==='none')return;var s=t/1000,g=V3.g;
      if(V3.px==null)V3.yaw*=.95;g.rotation.y=V3.yaw+(V3.px==null?Math.sin(s*.9)*.3:0);g.position.y=Math.sin(s*2.6)*.035;
      g.userData.ls.rotation.z=.28+Math.sin(s*2.6)*.06;g.userData.rs.rotation.z=-.28-Math.sin(s*2.6+1)*.06;r.render(sc,cam)})(0);
  }catch(e){V3=false}return V3}
function numTex(n,col){var c=d.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d');g.font='900 46px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#000a';g.strokeText(n,32,34);g.fillStyle=col;g.fillText(n,32,34);return new THREE.CanvasTexture(c)}
function build3(){var l=C.look,t=TM[C.team],h=l.hair,f=l.face|0,a=l.acc|0,E=GE3,J=lm3(t.h[0]),SH=lm3(t.h[1]),sk=lm3(l.skin),HR=lm3(l.hc),EY=lm3('#1b1210'),WH=lm3('#ffffff'),BL=lm3(a===3?'#ff5fa2':'#ff8f8f');
  if(V3.g){V3.sc.remove(V3.g);V3.g.traverse(function(o){if(o.material&&o.material.map)o.material.map.dispose()})}
  var g=new THREE.Group(),hip=pv(g,0,.72,0),tor=pv(hip,0,.08,0);
  ms(E.so,SH,0,0,0,hip).scale.z=.78;ms(E.to,J,0,.27,0,tor).scale.z=.78;
  var head=pv(tor,0,.84,0);ms(E.hd,sk,0,0,0,head);var cap=ms(E.hr,HR,0,.02,-.015,head);cap.rotation.x=-.42;
  if(h==='bun')ms(E.bun,HR,0,.4,-.2,head).scale.setScalar(1.15);
  else if(h==='fringe')ms(E.bun,HR,0,.38,.17,head).scale.set(1.5,.7,1);
  else if(h==='quiff')ms(E.bun,HR,0,.47,.12,head).scale.set(1.3,1.2,1.3);
  else if(h==='buzz')cap.scale.set(.96,.93,.96);
  else if(h==='afro')[[0,.42,0],[-.3,.3,0],[.3,.3,0],[0,.28,-.32],[-.22,.33,-.22],[.22,.33,-.22],[0,.38,.2]].forEach(function(v){ms(E.bun,HR,v[0],v[1],v[2],head).scale.setScalar(1.35)});
  else if(h==='beard')ms(E.bun,HR,0,-.3,.26,head).scale.set(1.8,.8,1);
  [-1,1].forEach(function(i){var e=ms(E.eye,EY,i*.15,-.03,.385,head);e.scale.set(1,f===2?.35:f===3&&i>0?.2:1.35,.6);if(f!==2&&!(f===3&&i>0))ms(E.dot,WH,i*.15+.022,.018,.43,head);ms(E.eye,BL,i*.25,-.14,.33,head).scale.set(a===3?1.6:1.1,a===3?.9:.6,.5);ms(E.ear,sk,i*.42,-.04,0,head)});
  if(f===1)ms(E.dot,lm3('#7a2a2a'),0,-.19,.4,head).scale.set(5,3.2,1.2);else if(f===2)ms(E.dot,EY,0,-.19,.395,head).scale.set(3,.9,1);else ms(E.smile,EY,0,-.14,.405,head).rotation.z=Math.PI;
  if(a===1){[-1,1].forEach(function(i){ms(E.lens,lm3('#111'),i*.15,-.01,.4,head)});ms(E.lens,lm3('#111'),0,0,.41,head).scale.set(.3,.2,1)}
  if(a===2){var b=ms(E.band,J,0,.17,0,head);b.rotation.x=Math.PI/2;b.material=lm3(t.h[1])}
  var ls=pv(tor,-.31,.42,0),rs=pv(tor,.31,.42,0);[ls,rs].forEach(function(x){ms(E.ua,J,0,-.09,0,x);ms(E.fa,sk,0,-.26,0,x);ms(E.hand,sk,0,-.38,0,x)});
  var lh=pv(hip,-.13,-.04,0),rh=pv(hip,.13,-.04,0),lk=pv(lh,0,-.3,0),rk=pv(rh,0,-.3,0);[lh,rh].forEach(function(x){ms(E.th,sk,0,-.15,0,x)});
  [lk,rk].forEach(function(k){ms(E.sh,J,0,-.13,0,k);ms(E.bt,lm3(l.boot),0,-.29,.07,k).scale.set(1,.65,1.5)});
  var nm=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),new THREE.MeshBasicMaterial({map:numTex(l.no,t.h[1]),transparent:true}));nm.position.set(0,.26,-.23);nm.rotation.y=Math.PI;tor.add(nm);
  g.scale.setScalar(1.32);g.userData={ls:ls,rs:rs};V3.sc.add(g);V3.g=g}
function mount3d(){var h=$('av3');if(!h||!V3)return;h.appendChild(V3.cv);build3()}
function face(sz){return v3init()?'<div id="av3"></div>':faceSVG(sz)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(C))}catch(e){}}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
var box=d.createElement('div');box.id='pro';d.body.appendChild(box);
var fl=d.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Kanit:ital,wght@0,400;0,600;1,800&display=swap';d.head.appendChild(fl);
var st=d.createElement('style');st.textContent='#pro{position:fixed;inset:0;z-index:30;display:none;overflow:auto;touch-action:pan-y;background:repeating-linear-gradient(115deg,transparent 0 70px,#ffffff05 70px 140px),#07110d;color:#e9f1ec;font:400 .82rem/1.6 Kanit,sans-serif;padding:0 14px 20px}#pro header{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;margin:0 -14px 10px;padding:6px 14px;background:#030806;border-bottom:3px solid #c9f31d;font:italic 800 1.1rem Kanit,sans-serif}#pro h2,#pro h3{font-style:italic;font-weight:800;margin:6px 0}#pro button,#pro select,#pro input{font:600 .8rem Kanit,sans-serif;color:#e9f1ec;background:#13251c;border:1px solid #31503f;border-radius:3px;padding:6px 12px;margin:2px}#pro input{user-select:text;-webkit-user-select:text}#pro input[type=color]{padding:0;width:38px;height:28px;vertical-align:middle}#pro .go{background:#c9f31d;color:#07110d;border-color:#c9f31d;font-style:italic;font-weight:800;font-size:.95rem}#pro .on{border-bottom:3px solid #c9f31d;background:#1d3a2b}#pro table{width:100%;border-collapse:collapse;text-align:left;margin-bottom:10px}#pro td{border-bottom:1px solid #ffffff14;padding:3px 6px}#pro .grid{display:grid;grid-template-columns:180px 1fr;gap:12px;align-items:start}@media(max-width:560px){#pro .grid{grid-template-columns:1fr}}#pro .card{background:linear-gradient(160deg,#1c3a2a,#0c1a13);border:1px solid #c9f31d66;padding:8px;text-align:center}#pro .ovr{font:italic 800 2.6rem/1 Kanit,sans-serif;color:#c9f31d}#pro .bar{display:grid;grid-template-columns:62px 1fr 22px;gap:5px;align-items:center;text-align:left;font-size:.72rem}#pro .bar i{height:5px;background:#c9f31d}';st.textContent+='#pro{background:radial-gradient(circle at 50% -10%,#1e6a4a,#07110d 65%)}#pro header{justify-content:center;text-align:center;color:#c9f31d;text-shadow:0 3px 0 #0006}#pro header button{position:absolute;right:14px}#pro .grid{display:flex;flex-direction:column;align-items:center;text-align:center;max-width:760px;margin:0 auto}#pro .grid>div:last-child{width:100%}#pro .card{width:min(320px,100%);border:3px solid #ffd166;border-radius:26px;padding:14px;box-shadow:0 8px 0 #0a2a1d,0 16px 28px #0009;transition:transform .2s}#pro .card:hover{transform:rotate(-1deg) scale(1.02)}#pro .card svg{display:block;margin:0 auto;animation:pbob 2.4s ease-in-out infinite;filter:drop-shadow(0 6px 5px #0007)}@keyframes pbob{50%{transform:translateY(-5px)}}#pro .ovr{color:#ffd166;text-shadow:0 3px 0 #0006}#pro button{border-radius:8px;transition:transform .1s,background .15s;cursor:pointer}@media(hover:hover){#pro button:hover{transform:translateY(-2px)}}#pro button:active{transform:scale(.96)}#pro .go{animation:pgo 1.8s ease-in-out infinite}@keyframes pgo{50%{transform:scale(1.03)}}#pro .on{background:#c9f31d;color:#07110d;border-color:#c9f31d}#pro .bar span{background:#0007;border-radius:6px;overflow:hidden}#pro .bar i{height:8px;border-radius:6px;background:linear-gradient(90deg,#c9f31d,#6fe08a)}#pro table{max-width:560px;margin:0 auto 10px}.pg{max-width:980px;margin:0 auto;padding:18px 0 28px;text-align:center}.pg .st{color:#c9f31d;font:600 .72rem Kanit,sans-serif;letter-spacing:.14em}#pro .pg h2{font-size:1.9rem;font-style:normal;margin:6px 0 4px}.pg .sb{color:#8fb09e;margin:0 0 22px}.pg .gh{font:600 .74rem Kanit,sans-serif;letter-spacing:.12em;color:#8fb09e;margin:26px 0 10px;display:flex;align-items:center;gap:12px}.pg .gh:before,.pg .gh:after{content:"";flex:1;height:1px;background:#1f3a2d}.pg .lg{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}#pro .lc{display:grid;grid-template-columns:auto 1fr auto;column-gap:12px;align-items:center;text-align:left;width:300px;max-width:100%;padding:12px 14px;margin:0;background:#0c1a14;border:1px solid #1f3a2d;border-radius:6px;font-weight:400}#pro .lc i{grid-row:1/3;font:700 .7rem/1 Kanit,sans-serif;font-style:normal;letter-spacing:.08em;color:#c9f31d;border:1px solid #c9f31d55;border-radius:4px;padding:8px 6px;min-width:48px;text-align:center;background:#c9f31d0d}#pro .lc b{font-size:1rem;font-weight:600}#pro .lc small{color:#8fb09e;font-size:.76rem;grid-column:2}#pro .lc s{grid-row:1/3;grid-column:3;text-decoration:none;color:#3d6a53;transition:.15s}@media(hover:hover){#pro .lc:hover{border-color:#c9f31d;background:#122a20}#pro .lc:hover s{color:#c9f31d;transform:translateX(3px)}}#pro .lc.ft{width:100%;max-width:640px;margin:0 auto;border-color:#c9f31d66;background:linear-gradient(90deg,#c9f31d14,#0c1a14 65%)}.pg .two{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}.pg .fc{flex:1 1 280px;max-width:380px;background:#0c1a14;border:1px solid #1f3a2d;border-radius:8px;padding:16px;text-align:left;display:flex;flex-direction:column;gap:12px}.pg .fc.club{max-width:780px;margin:0 auto 12px;flex:none}#pro .pg .fc h3{margin:0;font-style:normal}.pg label{display:flex;flex-direction:column;gap:5px;color:#8fb09e;font-size:.78rem}.pg label select,.pg label input{box-sizing:border-box;margin:0;width:100%;padding:10px 12px;font-size:.92rem;border-radius:6px}.pg .fc button{margin:0;padding:11px 14px}#pro .pg .go{animation:none}@media(max-height:560px){#pro .pg h2{font-size:1.4rem}.pg .sb{margin-bottom:12px}.pg{padding-top:6px}.pg .gh{margin-top:16px}}#pro .pbk{background:none;border:0;color:#8fb09e;padding:0;margin:0 0 10px;display:block}@media(max-height:560px){#pro .grid{flex-direction:row;align-items:flex-start;justify-content:center;gap:14px;max-width:none}#pro .grid>div:last-child{width:auto;flex:1;max-width:520px}#pro .card{flex:none;width:210px;position:sticky;top:46px;padding:8px}#pro .card canvas{width:140px!important;height:auto!important}#pro .ovr{font-size:2rem}}';d.head.appendChild(st);
function $(i){return d.getElementById(i)}
function each(q,f){[].forEach.call(box.querySelectorAll(q),f)}
function show(h){box.innerHTML='<header>ดาวรุ่งสู่ตำนาน<button id="px">ออก</button></header>'+h;box.style.display='block';$('px').onclick=function(){location.href='/games.html'}}
function opt(a){return a.map(function(o){return'<option value="'+o[0]+'">'+esc(o[1])+'</option>'}).join('')}
function row(a){return'<tr><td>'+a.join('</td><td>')+'</td></tr>'}
function ovr(){var k=C.sk;return Math.round((k.spd+k.sho+k.pas+k.dri)/4)}
function value(){return Math.max(.5,Math.pow(Math.max(0,ovr()-55),2)/10*(C.age<24?1.4:C.age>31?.5:1)).toFixed(1)}
function role(){return C.trust<45?'ตัวสำรอง':C.trust<75?'ตัวหมุนเวียน':'ตัวจริง'}
function avg(){return C.s.m?C.s.r/C.s.m:0}
function news(t){C.news.unshift('ฤดูกาล '+C.season+': '+t);C.news.length=Math.min(C.news.length,8)}
function sched(){var n=M2(),a=[],o=[];for(var j=0;j<n;j++)a.push(j<TM.length?j:-1);for(var i=0;i<n-1;i++){var m=[];for(j=0;j<n/2;j++)m.push([a[j],a[n-1-j]]);o.push(m);a.splice(1,0,a.pop())}return o.concat(o)}
function newSeason(){C.round=0;C.tm=0;C.ev=null;C.cupOut=0;C.inj=0;C.fit=100;C.talk=0;C.promise=0;C.s={m:0,g:0,a:0,r:0,motm:0};C.tb=TM.map(function(){return{p:0,w:0,d:0,l:0,gd:0,pt:0}});C.sc={};C.offers=null;skipBye()}
function rec(t,f,a){var x=C.tb[t];x.p++;x.gd+=f-a;if(f>a){x.w++;x.pt+=3}else if(f<a)x.l++;else{x.d++;x.pt++}}
function add(t,name,g,a){var k=t+'|'+name,v=C.sc[k]||(C.sc[k]=[0,0]);v[0]+=g;v[1]+=a}
function who(t,w){var p=TM[t].p.split(','),r=R(),i=r<w?9:r<w+.25?7:r<w+.4?10:r<w+.55?8:1+R()*10|0;return t===C.team&&i===C.i?p[6]:p[i]}
function credit(t,n){while(n-->0){add(t,who(t,.38),1,0);if(R()<.7)add(t,who(t,.12),0,1)}}
function tier(i){var s=str(i);return s>=85?1:s>=81?0:-1}
function TN(i){return['ทีมเล็ก','ทีมกลาง','ทีมใหญ่'][tier(i)+1]}
/* ผลจำลอง: ถ้าเสมอ มีโอกาสเกิดประตูท้ายเกม ทีมใหญ่ได้เปรียบ */
function match(a,b){var x=goals(a,b),y=goals(b,a);if(x===y&&R()<.4){if(R()<.5+(tier(a)-tier(b))*.2)x++;else y++}return[x,y]}
/* สุ่มสถานการณ์นำ/ตาม ก่อนลงเล่น (เริ่มครึ่งหลัง) */
function scene(o){if(R()>=.55)return null;var d=tier(C.team)-tier(o),lead=R()<.5+d*.2,n=d&&R()<.25?2:1;return lead?[n,0]:[0,n]}
/* ภารกิจก่อนแข่ง: สุ่มครั้งเดียวต่อนัดแล้วจำไว้ รีเฟรชเพื่อสุ่มใหม่ไม่ได้ */
function mission(o){var k=C.season+'.'+C.tm+'.'+(C.ev&&C.ev.t==='cup'?C.ev.n:'L');if(!C.ms||C.ms.k!==k){C.ms={k:k,sc:scene(o)};save()}return C.ms.sc}
function reward(s){return s[1]?30*s[1]:15}
function mtext(s){return(s[1]?'ตามอยู่ '+s[0]+'-'+s[1]+' พลิกชนะให้ได้':'นำอยู่ '+s[0]+'-'+s[1]+' ชนะโดยห้ามเสียประตู')+' (+'+reward(s)+')'}
function check(s,x){if(s&&x.gf>x.ga&&(s[1]||!x.ga)){C.mb=(C.mb||0)+reward(s);news('🎯 ภารกิจสำเร็จ! โบนัสตำนาน +'+reward(s))}}
function bigMatch(o){return !!(C.ev&&C.ev.t==='cup'&&C.ev.n>=2)||tier(o)>0}
function goals(a,b){var l=1.35+(str(a)-str(b))*.11,n=0,p=R(),q=Math.exp(-cl(l,.4,2.8)),c=q;while(p>c&&n<7){n++;q*=cl(l,.4,2.8)/n;c+=q}return n}
function others(){sched()[C.round].forEach(function(m){var a=m[0],b=m[1];if(a<0||b<0||a===C.team||b===C.team)return;var s_=match(a,b),x=s_[0],y=s_[1];rec(a,x,y);rec(b,y,x);credit(a,x);credit(b,y)})}
function opp(){var o=-1;if(C.round<ROUNDS())sched()[C.round].forEach(function(m){if(m[0]===C.team)o=m[1];if(m[1]===C.team)o=m[0]});return o}
function skipBye(){while(C.round<ROUNDS()&&opp()<0){others();C.round++}}
var LGI={PL:['ENG','อังกฤษ · ดิวิชันสูงสุด'],PD:['ESP','สเปน · ดิวิชันสูงสุด'],SA:['ITA','อิตาลี · ดิวิชันสูงสุด'],BL1:['GER','เยอรมนี · ดิวิชันสูงสุด'],FL1:['FRA','ฝรั่งเศส · ดิวิชันสูงสุด'],DED:['NED','เนเธอร์แลนด์ · ดิวิชันสูงสุด'],PPL:['POR','โปรตุเกส · ดิวิชันสูงสุด'],ELC:['ENG','อังกฤษ · ดิวิชัน 2'],BSA:['BRA','บราซิล · ดิวิชันสูงสุด']};
function lcard(k){var m=LGI[k];return'<button class="lc" data-g="'+k+'"><i>'+m[0]+'</i><b>'+LG[k]+'</b><small>'+m[1]+'</small><s>→</s></button>'}
function create(){
  show('<div class="pg"><div class="st">ขั้นที่ 1 จาก 2 · สร้างอาชีพ</div><h2>เลือกลีกที่จะแจ้งเกิด</h2><p class="sb">ลีกที่เลือกกำหนดสโมสรที่คุณเซ็นสัญญาได้ และระดับคู่แข่งตลอดอาชีพ</p><button class="lc ft" data-g="BASE"><i>QUICK</i><b>'+LG.BASE+'</b><small>เริ่มได้ทันที · ไม่ต้องโหลดข้อมูล</small><s>→</s></button><div class="gh">ลีกชั้นนำ</div><div class="lg">'+['PL','PD','SA','BL1','FL1'].map(lcard).join('')+'</div><div class="gh">ลีกอื่น ๆ</div><div class="lg">'+['DED','PPL','ELC','BSA'].map(lcard).join('')+'</div></div>');
  each('[data-g]',function(e){e.onclick=function(){var k=e.getAttribute('data-g');load(k,function(){sign(k)})}})}
function sign(lg){
  show('<div class="pg"><button class="pbk" id="pbk">← เปลี่ยนลีก</button><div class="st">ขั้นที่ 2 จาก 2 · สัญญาฉบับแรก</div><h2>เซ็นสัญญาอาชีพ · '+LG[lg]+'</h2><p class="sb">อายุ 17 ปี · เริ่มต้นเป็นดาวรุ่งในทีมสำรอง</p><div class="fc club"><label>สโมสรที่จะเซ็นสัญญา<select id="pt">'+opt(TM.map(function(t,i){return[i,t.n]}))+'</select></label></div><div class="two"><div class="fc"><h3>สร้างนักเตะของคุณ</h3><label>ชื่อนักเตะ<input id="pn" maxlength="14" placeholder="ดาวรุ่ง"></label><label>ตำแหน่ง<select id="ps">'+opt(Object.keys(POS).map(function(k){return[k,POS[k][0]]}))+'</select></label><button id="pc" class="go">เซ็นสัญญา →</button></div><div class="fc"><h3>หรือรับบทนักเตะจริง</h3><label>นักเตะในสโมสรที่เลือก<select id="pp"></select></label><button id="pr">เลือกนักเตะคนนี้</button></div></div></div>');
  $('pbk').onclick=create;
  function fill(){$('pp').innerHTML=opt(TM[+$('pt').value].p.split(',').slice(1,11).map(function(n,i){return[i+1,n]}))}$('pt').onchange=fill;fill();
  function fresh(name,i){C={name:clean(name),i:i,lg:lg,teams:lg==='BASE'?null:TM.slice(),look:Object.assign({},LOOK),team:+$('pt').value,age:17,pot:86+(R()*9|0),sk:{spd:66,sho:62,pas:63,dri:64},pts:4,trust:35,season:1,cg:0,ca:0,cm:0,cups:[],hist:[],news:[]};newSeason();news('เซ็นสัญญากับ '+TM[C.team].n);save();tab=4;hub('ปรับหน้าตานักเตะของคุณ แล้วไปที่ “ภาพรวม”')}
  $('pc').onclick=function(){fresh($('pn').value.trim()||'ดาวรุ่ง',+$('ps').value)};
  $('pr').onclick=function(){var i=+$('pp').value;fresh(TM[+$('pt').value].p.split(',')[i],i)}}
function ranks(k){var a=Object.keys(C.sc).map(function(x){return[x,C.sc[x][k]]});a.push(['me',k?C.s.a:C.s.g]);return a.sort(function(x,y){return y[1]-x[1]||(x[0]==='me'?-1:1)})}
function label(x){if(x==='me')return'<b>'+esc(C.name)+'</b>';var p=x.split('|');return esc(p[1])+' ('+TM[p[0]].c+')'}
function table(){return TM.map(function(t,i){return i}).sort(function(a,b){return C.tb[b].pt-C.tb[a].pt||C.tb[b].gd-C.tb[a].gd})}
function hub(note){
  if(!C)return create();if(!C.look){C.look=Object.assign({},LOOK);C.lg='BASE'}if(C.wage==null){C.wage=5;C.yrs=2;C.money=0;C.caps=0;C.ig=0;C.tm=C.s.m;C.fit=100;C.inj=0;C.talk=0}if(C.done)return retired();if(C.pk)return shoot();if(C.offers)return summary(note);
  var o=C.ev&&C.ev.t==='cup'?C.ev.o:opp(),body;
  if(tab===1)body='แต้มฝึก <b>'+C.pts+'</b> (แตะเพื่ออัป)<br>'+Object.keys(SK).map(function(k){return'<button data-k="'+k+'">'+SK[k]+' '+C.sk[k]+'</button>'}).join('');
  else if(tab===2)body='<table>'+row(['ทีม','แข่ง','ช/ส/พ','ได้เสีย','แต้ม'])+table().map(function(i){var x=C.tb[i];return row([i===C.team?'<b>'+TM[i].n+'</b>':TM[i].n,x.p,x.w+'/'+x.d+'/'+x.l,x.gd,x.pt])}).join('')+'</table><table>'+row(['ดาวซัลโว','ประตู'])+ranks(0).slice(0,5).map(function(e){return row([label(e[0]),e[1]])}).join('')+'</table>';
  else if(tab===3)body='อาชีพ: '+C.cm+' นัด '+C.cg+' ประตู '+C.ca+' แอสซิสต์<br>ตู้รางวัล: '+(C.cups.join('<br>')||'ยังว่าง')+'<table>'+C.hist.map(function(h){return row(h)}).join('')+'</table><button id="nw">ลบอาชีพนี้</button><div id="lgb"></div>';
  else if(tab===4)body=lookForm();
  else body='อายุ '+C.age+' · พลังรวม <b>'+ovr()+'</b> · ค่าตัว €'+value()+' ล้าน<br>สถานะ: <b>'+role()+'</b> (ความไว้ใจโค้ช '+C.trust+'/100)<br>ฤดูกาลนี้: '+C.s.m+' นัด '+C.s.g+' ประตู '+C.s.a+' แอสซิสต์ เฉลี่ย '+avg().toFixed(2)+'<br>📰 '+C.news.slice(0,4).join('<br>📰 ')+'<br>ความฟิต '+C.fit+'% · ค่าเหนื่อย €'+C.wage+'k/สัปดาห์ (เหลือ '+C.yrs+' ปี) · เงินสะสม €'+C.money+'k · ทีมชาติ '+C.caps+' นัด '+C.ig+' ประตู<br>'+actions(o)+'<br>ระดับ <select id="clv">'+$('lv').innerHTML+'</select> เวลา <select id="cmt">'+$('mt').innerHTML+'</select>';
  show((note?'<p>'+note+'</p>':'')+'<div class="grid"><div class="card"><div class="ovr">'+ovr()+'</div>'+face(110)+'<h3>'+esc(C.name)+'</h3>'+esc(TM[C.team].n)+' ('+TN(C.team)+')<br>'+(POS[C.i]?POS[C.i][0]:'นักเตะ')+' · '+C.age+' ปี'+Object.keys(SK).map(function(k){return'<div class="bar">'+SK[k]+'<span><i style="display:block;width:'+C.sk[k]+'%"></i></span>'+C.sk[k]+'</div>'}).join('')+'</div><div>'+['ภาพรวม','ฝึกซ้อม','ตารางลีก','ประวัติ','แต่งตัว'].map(function(n,i){return'<button data-t="'+i+'"'+(i===tab?' class="on"':'')+'>'+n+'</button>'}).join('')+'<h3>ฤดูกาล '+C.season+' · สัปดาห์ '+(C.round+1)+'/'+ROUNDS()+'</h3>'+body+'</div></div>');
  mount3d();
  if($('lgb'))LEGEND.board($('lgb'));
  each('[data-l]',function(e){var k=e.getAttribute('data-l');e.value=C.look[k]!=null?C.look[k]:'0';e.onchange=function(){C.look[k]=k==='no'?String(cl(+e.value||9,1,99)):e.value;save();hub()}});
  each('[data-r]',function(e){e.onclick=function(){randLook();save();hub()}});
  each('[data-t]',function(e){e.onclick=function(){tab=+e.getAttribute('data-t');hub()}});
  each('[data-k]',function(e){e.onclick=function(){var k=e.getAttribute('data-k');if(C.pts&&C.sk[k]<Math.min(99,C.pot+4)){C.pts--;C.sk[k]++;save();hub()}}});
  if($('nw'))$('nw').onclick=function(){this.textContent='แตะอีกครั้งเพื่อยืนยันการลบ';this.onclick=create};
  ['lv','mt'].forEach(function(n){var e=$('c'+n);if(e){e.value=$(n).value;e.onchange=function(){$(n).value=e.value}}});
  function act(id,f){if($(id))$(id).onclick=f}
  var cup=C.ev&&C.ev.t==='cup',end=cup?cupDone:finish;
  act('g1',function(){box.style.display='none';var xi=TM[C.team].p.split(','),j=xi.indexOf(C.name);if(j>=0&&j!==C.i)xi[j]=xi[C.i];xi[C.i]=C.name;
    var k={},low=C.fit<60?4:0;for(var n in C.sk)k[n]=C.sk[n]-low;
    G.pro({me:C.team,op:o,f:'4-2-3-1',xi:xi},{i:C.i,sk:k,tier:[tier(C.team),tier(o)],sc:mission(o),big:bigMatch(o),g:0,a:0,ask:0,from:C.trust<45?60:0,look:C.look,done:function(x){check(C.ms.sc,x);end(x,1500)}})});
  act('g2',function(){end(sim(o),0)});
  act('rest',function(){if(cup){C.cupOut=R()<.5;C.ev=null;save();hub(C.cupOut?'ทีมตกรอบบอลถ้วยโดยไม่มีคุณ':'ทีมผ่านเข้ารอบโดยไม่มีคุณ')}else sit()});
  act('t1',function(){talk(avg()>=7?[12,'โค้ช: “ฟอร์มแบบนี้ ได้โอกาสแน่”']:[-8,'โค้ช: “ไปทำผลงานให้ได้ก่อน”'])});
  act('t2',function(){C.pts++;talk([3,'โค้ชให้คำแนะนำ ได้แต้มฝึก +1'])});
  act('t3',function(){C.promise=1;talk([0,'คุณรับปากว่าจะยิงนัดหน้า ทำได้ +15 พลาด -12'])});
  act('pt',function(){if(C.money>=40){C.money-=40;C.pts++;save();hub('จ้างเทรนเนอร์ส่วนตัว ได้แต้มฝึก +1')}else hub('เงินไม่พอ')});
  each('[data-n]',function(e){e.onclick=function(){national(+e.getAttribute('data-n'))}})}
function actions(o){
  if(C.ev&&C.ev.t==='nat')return'<h3>🌏 ติดทีมชาติ! เจอ '+C.ev.o+'</h3>จะเล่นแบบไหน '+['เล่นเพื่อทีม','กล้าเลี้ยงกล้ายิง','เน้นปลอดภัย'].map(function(n,i){return'<button data-n="'+i+'">'+n+'</button>'}).join('');
  var cup=C.ev&&C.ev.t==='cup',h=cup?'<h3>🏆 บอลถ้วย '+['รอบ 16 ทีม','รอบ 8 ทีม','รอบรองชนะเลิศ','รอบชิง'][C.ev.n]+'</h3>':'';
  if(C.inj)return h+'🚑 บาดเจ็บ อีก '+C.inj+' นัด<br><button id="rest">พักรักษาตัว</button>';
  var m=mission(o);if(bigMatch(o))h+='<p>🔥 <b>นัดใหญ่!</b> คู่แข่งเล่นโหดกว่าปกติ</p>';return h+(m?'<p>🎯 ภารกิจ (เมื่อกดลงเล่น): <b>'+mtext(m)+'</b></p>':'')+'<button id="g1" class="go">▶ ลงเล่นพบ '+TM[o].n+' ('+TN(o)+')'+(C.trust<45?' (สำรอง นาที 60)':'')+'</button><button id="g2">จำลองนัดนี้</button><button id="rest">ขอพัก</button><br>'+(C.talk?'คุยกับโค้ชได้อีกใน '+C.talk+' นัด':'คุยกับโค้ช: <button id="t1">ขอเป็นตัวจริง</button><button id="t2">ขอคำแนะนำ</button><button id="t3">สัญญาว่าจะยิง</button>')+'<br><button id="pt">จ้างเทรนเนอร์ €40k</button>'}
function talk(x){C.trust=cl(C.trust+x[0],0,100);C.talk=3;save();hub(x[1])}
function sim(o){var s_=match(C.team,o),gf=s_[0],ga=s_[1],m=C.trust<45?.35:1,q=(ovr()-55)/30*(C.fit<60?.7:1),g=0,a=0;
  for(var i=0;i<gf;i++){var x=R();if(x<POS_(1)*m*q)g++;else if(x<(POS_(1)+POS_(2))*m*q)a++}
  var rt=cl(5.9+R()*1.2+q*.5+g*.9+a*.6+(gf>ga?.3:gf<ga?-.4:0),4,10);return{gf:gf,ga:ga,g:g,a:a,rating:rt,motm:rt>=8.2}}
function wear(){var risk=C.fit<50?.25:C.fit<75?.1:.03;C.fit=Math.max(20,C.fit-22);if(R()<risk){C.inj=1+(R()*3|0);news('บาดเจ็บ ต้องพัก '+C.inj+' นัด')}}
function week(){C.tm++;C.money+=C.wage;C.fit=Math.min(100,C.fit+12);if(C.talk)C.talk--;C.round++;skipBye();
  var c=[.15,.35,.6,.85].map(function(f){return Math.round(L()*f)}).indexOf(C.tm),t=ids();
  if(c>=0&&!C.cupOut)C.ev={t:'cup',n:c,o:t[R()*t.length|0]};
  else if((C.tm===Math.round(L()*.3)||C.tm===Math.round(L()*.7))&&ovr()>=68&&avg()>=6.8&&!C.inj)C.ev={t:'nat',o:['ญี่ปุ่น','บราซิล','เกาหลีใต้','อังกฤษ','เวียดนาม'][R()*5|0]};
  if(C.round>=ROUNDS())endSeason();save()}
function sit(){var o=opp(),s_=match(C.team,o),x=s_[0],y=s_[1];rec(C.team,x,y);rec(o,y,x);credit(C.team,x);credit(o,y);others();if(C.inj)C.inj--;C.fit=Math.min(100,C.fit+30);week();tab=0;hub('ทีม '+x+'-'+y+' โดยไม่มีคุณ')}
function cupDone(x,wait,pk){if(x.gf===x.ga&&wait&&pk===undefined){C.pk={x:x,a:0,b:0,n:0,m:0};save();setTimeout(shoot,wait);return}
  C.pk=null;var n=C.ev.n,win=x.gf>x.ga||x.gf===x.ga&&(pk===undefined?R()<.5:pk);C.ev=null;C.cm++;C.cg+=x.g;C.ca+=x.a;C.pts+=1+x.g;C.cupOut=!win;wear();
  var t='บอลถ้วย '+x.gf+'-'+x.ga+(x.gf===x.ga?(win?' ชนะจุดโทษ':' แพ้จุดโทษ'):'')+' · คะแนน '+x.rating.toFixed(1);
  if(win&&n===3){C.cups.push('🏆 แชมป์บอลถ้วย'+(tier(C.team)<0?' ⭐ทีมเล็ก x2':'')+' (ฤดูกาล '+C.season+')');t+=' · คุณคือแชมป์บอลถ้วย!'}news(t);save();setTimeout(function(){hub(t)},wait)}
/* ดวลจุดโทษ: ยิงเองทุกลูกของทีม บันทึกหลังทุกลูก รีเฟรชแก้ผลไม่ได้ */
function pkResult(k){if(Math.max(k.n,k.m)<=5){if(k.a>k.b+5-k.m)return 1;if(k.b>k.a+5-k.n)return 0}else if(k.n===k.m&&k.a!==k.b)return k.a>k.b?1:0;return -1}
function sfx(n){if(window.FX)FX.play(n,1)}
function shoot(msg){var k=C.pk,r=pkResult(k);
  var head='<div class="pg" style="text-align:center"><h2>ดวลจุดโทษ '+k.a+' - '+k.b+'</h2><p>'+(msg||'เสมอกัน ต้องตัดสินที่จุดโทษ')+'</p>';
  if(r>=0){show(head+'<h2>'+(r?'คุณชนะ!':'ตกรอบ…')+'</h2><button id="pkx" class="go">ไปต่อ</button></div>');$('pkx').onclick=function(){cupDone(k.x,0,!!r)};return}
  var zone=['มุมบนซ้าย','กลางบน','มุมบนขวา','เรียดซ้าย','ตรงกลาง','เรียดขวา'],w=k.n>=4?8:13;
  show(head+'<p>ลูกที่ '+(k.n+1)+' · กดเลือกมุมตอนขีดอยู่ในช่องเขียว</p><div style="position:relative;height:18px;max-width:360px;margin:10px auto;background:#ffffff22"><i style="position:absolute;top:0;bottom:0;left:'+(50-w)+'%;width:'+2*w+'%;background:#18a957"></i><i id="pm" style="position:absolute;top:-3px;bottom:-3px;width:4px;background:#ffd23f"></i></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:360px;margin:auto">'+zone.map(function(z,i){return'<button data-z="'+i+'">'+z+'</button>'}).join('')+'</div></div>');
  var m=$('pm'),pos=0,t0=Date.now(),sp=3+k.n*.45;
  (function tick(){if(!m.isConnected)return;pos=50+50*Math.sin((Date.now()-t0)/1000*sp);m.style.left=pos+'%';requestAnimationFrame(tick)})();
  each('[data-z]',function(e){e.onclick=function(){var z=+e.getAttribute('data-z'),col=z%3,high=z<3,good=Math.abs(pos-50)<=w,g=R()*3|0,out,t;
    if(!good&&R()<.45){out=0;t='หลุดกรอบ!';sfx('post')}
    else if(g===col&&R()<(good?(high?.25:.65):.9)){out=0;t='โดนเซฟ!';sfx('save')}
    else if(good&&high&&R()<.08){out=0;t='ชนคาน!';sfx('post')}
    else{out=1;t='เข้าประตู!';sfx('goal')}
    k.n++;k.a+=out;if(pkResult(k)<0){k.m++;var o=R()<.74?1:0;k.b+=o;t+=' · คู่แข่ง'+(o?'ยิงเข้า':'ยิงพลาด!')}
    try{navigator.vibrate(out?40:[80,50,80])}catch(er){}save();shoot(t)}})}
function national(k){var q=(ovr()-60)/40,g=R()<q*[.25,.55,.1][k]?1:0,bad=R()<[.15,.3,.05][k],t='ทีมชาติ: '+(g?'คุณทำประตูได้!':bad?'คุณเล่นพลาดจนโดนวิจารณ์':'จบเกมแบบเรียบ ๆ');
  C.caps++;C.ig+=g;C.trust=cl(C.trust+(g?8:bad?-6:2),0,100);C.ev=null;wear();news(t);save();hub(t)}
function POS_(k){return(POS[C.i]||[0,C.i>6?.25:.08,.15])[k]}
function finish(r,wait){
  var o=opp(),s=C.s;if(C.promise){C.promise=0;C.trust=cl(C.trust+(r.g?15:-12),0,100)}wear();rec(C.team,r.gf,r.ga);rec(o,r.ga,r.gf);credit(C.team,r.gf-r.g);credit(o,r.ga);others();
  s.m++;s.g+=r.g;s.a+=r.a;s.r+=r.rating;s.motm+=r.motm?1:0;C.cm++;C.cg+=r.g;C.ca+=r.a;
  C.trust=cl(C.trust+Math.round((r.rating-6.5)*9),0,100);
  var pts=(C.age<24?2:1)+(r.rating>=7.5)+(r.rating>=8.5);C.pts+=pts;
  if(r.g>=3)news('ทำแฮตทริกใส่ '+TM[o].n+'!');else if(r.motm)news('คว้าแมนออฟเดอะแมตช์ เกมเจอ '+TM[o].n);else if(r.rating<6)news('สื่อวิจารณ์ฟอร์มเกมเจอ '+TM[o].n);else news('จบเกม '+r.gf+'-'+r.ga+' กับ '+TM[o].n);
  /* แพ้ติดกันโดนโค้ชกดดัน ชนะติดกันได้โมเมนตัม */
  C.run=r.gf>r.ga?Math.max(0,C.run||0)+1:r.gf<r.ga?Math.min(0,C.run||0)-1:0;
  if(C.run<=-3){C.trust=cl(C.trust-10,0,100);news('😡 แพ้ '+(-C.run)+' นัดติด โค้ชเริ่มหมดความอดทน')}
  if(C.run>=3){C.pts++;news('⚡ ชนะ '+C.run+' นัดติด ได้แต้มฝึกโบนัส')}
  week();
  var note='ผล '+r.gf+'-'+r.ga+' · คะแนนคุณ <b>'+r.rating.toFixed(1)+'</b> · '+r.g+' ประตู '+r.a+' แอสซิสต์ · แต้มฝึก +'+pts;
  tab=0;setTimeout(function(){hub(note)},wait)}
function endSeason(){
  C.peak=Math.max(C.peak||0,ovr());var s=C.s,av=avg(),w=[],pos=table().indexOf(C.team)+1;
  if(pos===1)w.push('🏆 แชมป์ลีก');
  if(s.g&&ranks(0)[0][0]==='me')w.push('👟 ดาวซัลโวสูงสุด');
  if(s.a&&ranks(1)[0][0]==='me')w.push('🎯 ราชาแอสซิสต์');
  if(C.age<=21&&av>=7)w.push('🌟 ดาวรุ่งยอดเยี่ยมแห่งปี');
  if(s.m<L()*.6)av=0;
  if(av>=7.3)w.push('📋 ติดทีมยอดเยี่ยมแห่งฤดูกาล');
  if(av>=7.8&&s.g+s.a>=L()*.6)w.push('👑 นักเตะยอดเยี่ยมแห่งปี');
  if(s.motm>=L()/5)w.push('🔥 แมนออฟเดอะแมตช์ '+s.motm+' ครั้ง');
  w.forEach(function(x){C.cups.push(x+(tier(C.team)<0&&x.indexOf('แชมป์ลีก')>=0?' ⭐ทีมเล็ก x2':'')+' (ฤดูกาล '+C.season+')')});
  C.hist.push(['ฤดูกาล '+C.season,TM[C.team].c+' อันดับ '+pos,s.g+' ประตู '+s.a+' แอสซิสต์',avg().toFixed(2)]);C.yrs--;av=avg();
  var others_=ids().sort(function(){return R()-.5});
  C.awards=w;C.offers=[C.team].concat(others_.slice(0,av>=7.5?3:av>=6.8?2:av<6?1:0));if(av<6)C.offers=others_.slice(0,1)}
function summary(note){
  var h=C.hist[C.hist.length-1];
  show((note?'<p>'+note+'</p>':'')+'<h2>สรุปฤดูกาล '+C.season+'</h2>'+h.slice(1).join(' · ')+'<h3>รางวัลส่วนตัว</h3>'+(C.awards.join('<br>')||'ปีนี้ยังไม่ได้รางวัล')+''+(C.age>=38?'<p>อายุ '+C.age+' แล้ว ถึงเวลาอำลาสนาม</p>':'<h3>ข้อเสนอสัญญา</h3>')+(C.age>=38?[]:C.offers).map(function(i){return'<button data-o="'+i+'">'+(i===C.team?'ต่อสัญญากับ ':'ย้ายไป ')+TM[i].n+'</button>'}).join('')+(C.age>=32?'<br><button id="rt">แขวนสตั๊ด</button>':''));
  if($('rt'))$('rt').onclick=function(){if(C.age<38&&this.textContent==='แขวนสตั๊ด'){this.textContent='แตะอีกครั้งเพื่อยืนยันการเลิกเล่น';return}C.done=1;C.cid=Date.now().toString(36)+(R()*1e6|0).toString(36);C.peak=Math.max(C.peak||0,ovr());save();retired()};
  each('[data-o]',function(e){e.onclick=function(){var t=+e.getAttribute('data-o');if(t===C.team&&C.yrs>0)next(t);else deal(t,Math.max(5,Math.round(value()*(.8+avg()/20))),0)}})}
function retired(){show(LEGEND.html(C)+'<button id="nc" class="go">ปั้นนักเตะคนใหม่</button>');$('nc').onclick=create;LEGEND.mount(C,$('lgb'),$('lgmsg'))}
function deal(t,w,tries){
  show('<h2>เจรจาสัญญากับ '+TM[t].n+'</h2>เสนอค่าเหนื่อย €'+w+'k/สัปดาห์<br><button id="d1" class="go">เซ็น 1 ปี</button><button id="d3" class="go">เซ็น 3 ปี</button>'+(tries<2?'<button id="dm">ขอเพิ่ม 20%</button>':''));
  [1,3].forEach(function(y){$('d'+y).onclick=function(){C.wage=w;C.yrs=y;next(t)}});
  if($('dm'))$('dm').onclick=function(){deal(t,R()<(avg()-6)/2.2?Math.round(w*1.2):w,tries+1)}}
function next(t){if(t!==C.team){C.trust=50;news('ย้ายสู่ '+TM[t].n+' ค่าตัว €'+value()+' ล้าน')}C.team=t;C.season++;C.age++;if(C.age>31)for(var k in C.sk)C.sk[k]-=2;newSeason();save();hub()}
hub();
})();
