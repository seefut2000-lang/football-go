(function(){
if(!window.G)return;
var d=document,off=function(){return !d.getElementById('wi')||!d.getElementById('wi').textContent};
function el(tag,css,txt,par){var e=d.createElement(tag);e.style.cssText=css;if(txt)e.textContent=txt;(par||d.body).appendChild(e);return e}
var BS='position:fixed;z-index:20;border:0;border-radius:20px;padding:8px 12px;background:#ffd23f;color:#111;font:700 13px Prompt,sans-serif;';
var bar=el('div','position:fixed;z-index:20;left:50%;top:52px;transform:translateX(-50%);display:flex;gap:6px');
function btn(txt,fn,par){var b=el('button',BS+'position:static',txt,par||bar);b.onclick=fn;return b}
// พากย์ไทย
var talk=1;btn('🎙️ พากย์: เปิด',function(){talk=!talk;this.textContent='🎙️ พากย์: '+(talk?'เปิด':'ปิด');if(!talk)speechSynthesis.cancel()});
function say(s){if(!talk||!window.speechSynthesis)return;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(s);u.lang='th-TH';u.rate=1.2;u.pitch=1.2;speechSynthesis.speak(u)}
function pick(a){return a[Math.random()*a.length|0]}
// ท่าไม้ตาย
var power=0,armed=0;
var sp=btn('🔥 0%',function(){if(power>=100){armed=1;say('ท่าไม้ตายพร้อมแล้ว')}});
d.head.appendChild(el('style','','@keyframes shk{25%{transform:translate(-9px,5px)}50%{transform:translate(8px,-6px)}75%{transform:translate(-5px,-4px)}}.shk{animation:shk .12s 5}'));
function shake(){['c3','c'].forEach(function(i){var c=d.getElementById(i);c.classList.remove('shk');void c.offsetWidth;c.classList.add('shk')})}
// คลิปรีเพลย์
var rec,chunks,cv=d.createElement('canvas'),cx=cv.getContext('2d'),file;
var sh=btn('📤 แชร์คลิป',function(){
  if(navigator.canShare&&navigator.canShare({files:[file]}))navigator.share({files:[file]}).catch(function(){});
  else{var a=d.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click()}});
sh.style.display='none';
function startRec(){if(!window.MediaRecorder||!cv.captureStream)return;var c=d.getElementById('c3');cv.width=960;cv.height=Math.round(960*c.height/c.width)||540;
  chunks=[];rec=new MediaRecorder(cv.captureStream(30));rec.ondataavailable=function(e){chunks.push(e.data)};
  rec.onstop=function(){var type=rec.mimeType||'video/webm';file=new File(chunks,'goal.'+(type.indexOf('mp4')>=0?'mp4':'webm'),{type:type});sh.style.display='';rec=null};rec.start()}
var pm='',pmsg='',shot=0;
function frame(){requestAnimationFrame(frame);var S=G.S(),B=G.B(),SC=G.SC();if(!S)return;
  var rp=S.m==='goal'&&S.rep&&S.dur-S.t>S.cl;
  if(rp&&!rec)startRec();
  if(rec){cx.drawImage(d.getElementById('c3'),0,0,cv.width,cv.height);cx.drawImage(d.getElementById('c'),0,0,cv.width,cv.height);if(!rp&&rec.state==='recording')rec.stop()}
  if(S.m==='play'){power=Math.min(100,power+.08);if(B.shot&&!shot){if(armed&&B.last===0){B.vx*=1.4;B.vz*=1.4;armed=power=0;shake();say('ลูกยิงไฟ!')}else say(pick(['ยิงแล้ว!','ซัดเต็มข้อ!','ลองยิงดู!']))}}
  shot=B.shot;sp.textContent=armed?'🔥 พร้อมยิง':'🔥 '+Math.floor(power)+'%';
  if(S.m!==pm){
    if(S.m==='goal'){shake();say(pick(['เข้าไปแล้วววว!','ประตู! สวยงามมาก!','ตุงตาข่ายยยย!']))}
    if(S.m==='ht')say('จบครึ่งแรก');
    if(S.m==='end'&&SC){say('หมดเวลา สกอร์ '+SC[0]+' ต่อ '+SC[1]);if(SC[0]===SC[1]&&off())so.style.display=''}
    if(S.m==='ko')so.style.display='none';
    pm=S.m}
  if(S.msg!==pmsg){pmsg=S.msg;if(pmsg)say(pmsg)}}
requestAnimationFrame(frame);
// หน้าต่างซ้อน
function panel(title){var o=el('div','position:fixed;inset:0;z-index:30;background:#06140cf2;display:flex;flex-direction:column;align-items:center;gap:10px;padding:20px;overflow:auto');el('h2','margin:0',title,o);var body=el('div','display:flex;flex-direction:column;align-items:center;gap:8px','',o);btn('ปิด',function(){o.remove()},o);return body}
// ดวลจุดโทษ (เจอบอท)
var so=btn('🥅 ดวลจุดโทษ',function(){so.style.display='none';var b=panel('ดวลจุดโทษ'),info=el('p','','',b),row=el('div','display:flex;gap:8px','',b),a=0,c=0,n=0,keep=0,done=0;
  function show(m){info.textContent=m+'  |  คุณ '+a+' - '+c+' บอท  |  '+(keep?'คุณเป็นโกล เลือกทางพุ่ง':'คุณยิง เลือกมุม')}
  ['ซ้าย','กลาง','ขวา'].forEach(function(name,i){btn(name,function(){if(done)return;var goal=(Math.random()*3|0)!==i;if(keep){if(goal)c++;n++}else if(goal)a++;
    var m=goal?'เข้า!':'เซฟได้!';say(m);keep=!keep;
    var left=Math.max(0,5-n),mine=Math.max(0,5-n-(keep?1:0));
    if((!keep&&n>=5&&a!==c)||(n<5&&(a>c+left||c>a+mine))){done=1;info.textContent=(a>c?'คุณชนะ! 🏆 ':'บอทชนะ ')+a+' - '+c;say(a>c?'คุณชนะการดวลจุดโทษ':'บอทชนะ');return}
    show(m)},row)});show('เริ่ม')});
so.style.display='none';
// ทัวร์นาเมนต์ (จดสายแข่งในเครื่อง)
var KEY='fg_cup';
function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
function save(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}}
function cup(){var b=panel('🏆 ทัวร์นาเมนต์'),R=load();
  function draw(){b.textContent='';
    if(!R){var ta=el('textarea','width:240px;height:160px','',b);ta.placeholder='ชื่อผู้เล่น 4 หรือ 8 คน บรรทัดละคน';
      btn('จับสาย',function(){var n=ta.value.split('\n').map(function(s){return s.trim()}).filter(Boolean);if(n.length!==4&&n.length!==8)return;n.sort(function(){return Math.random()-.5});R=[n];save(R);draw()},b);return}
    var cur=R[R.length-1];
    if(cur.length===1){el('h3','','แชมป์: '+cur[0]+' 🏆',b)}else{el('p','','แตะชื่อผู้ชนะ',b);var next=R.next||[];
      for(var i=0;i<cur.length;i+=2)(function(k){var row=el('div','display:flex;gap:8px','',b);[cur[k],cur[k+1]].forEach(function(name){var x=btn(name,function(){next[k/2]=name;R.next=next;
        if(next.filter(Boolean).length===cur.length/2){R.push(next);delete R.next}draw()},row);if(next[k/2]&&next[k/2]!==name)x.style.opacity=.35})})(i)}
    btn('ล้างแล้วเริ่มใหม่',function(){R=null;save(null);draw()},b)}
  draw()}
btn('🏆 ทัวร์',cup);
})();
