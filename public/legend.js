(function(root){
var F=[['m','ลงเล่น',1],['g','ประตู',3],['a','แอสซิสต์',2],['caps','ทีมชาติ',5],['ig','ประตูทีมชาติ',10],['league','🏆 แชมป์ลีก',100],['cup','🏆 แชมป์บอลถ้วย',60],['ballon','👑 นักเตะยอดเยี่ยม',150],['boot','👟 ดาวซัลโว',60],['assist','🎯 ราชาแอสซิสต์',50],['tots','📋 ทีมยอดเยี่ยม',30],['young','🌟 ดาวรุ่งยอดเยี่ยม',30],['motm','🔥 รางวัลแมนออฟเดอะแมตช์',20],['slg','⭐ โบนัสแชมป์ลีกทีมเล็ก',100],['scup','⭐ โบนัสแชมป์ถ้วยทีมเล็ก',60],['mb','🎯 แต้มโบนัสภารกิจ',1]];
function score(s){return F.reduce(function(t,f){return t+(s[f[0]]||0)*f[2]},0)}
function rank(p){return p>=5000?'GOAT':p>=3000?'ตำนาน':p>=1800?'ซูเปอร์สตาร์':p>=900?'ขวัญใจแฟนบอล':'แข้งสู้ชีวิต'}
function trophies(s){return F.slice(5,13).reduce(function(t,f){return t+(s[f[0]]||0)},0)}
var L={F:F,score:score,rank:rank,trophies:trophies};
if(typeof module!=='undefined'){module.exports=L;return}
root.LEGEND=L;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function api(q,body){var tk='';try{tk=localStorage.getItem('tk')||''}catch(e){}
  return fetch('/api/legend'+q,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+tk},body:body&&JSON.stringify(body)}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(r.status===401?'เข้าสู่ระบบในหน้าแอปหลักก่อน ถึงจะเข้าแรงก์กิ้งได้':j.error||'โหลดไม่สำเร็จ');return j})})}
L.stats=function(C){var s={m:C.cm,g:C.cg,a:C.ca,caps:C.caps||0,ig:C.ig||0,seasons:C.hist.length,peak:C.peak||0,mb:C.mb||0};
  function small(n){return C.cups.filter(function(x){return x.indexOf(n)>=0&&x.indexOf('ทีมเล็ก')>=0}).length}s.slg=small('แชมป์ลีก');s.scup=small('แชมป์บอลถ้วย');
  [['league','แชมป์ลีก'],['cup','แชมป์บอลถ้วย'],['ballon','นักเตะยอดเยี่ยม'],['boot','ดาวซัลโว'],['assist','ราชาแอสซิสต์'],['tots','ทีมยอดเยี่ยม'],['young','ดาวรุ่ง'],['motm','แมนออฟ']].forEach(function(k){s[k[0]]=C.cups.filter(function(x){return x.indexOf(k[1])>=0}).length});return s};
/* หน้าแรงก์กิ้ง: el = กล่องที่จะวาด */
L.board=function(el,by){by=by||'score';
  function btn(a,k,n,on){return'<button data-'+a+'="'+k+'"'+(on?' class="on"':'')+'>'+n+'</button>'}
  var head='<h3>แรงก์กิ้งตำนาน</h3>'+btn('b','score','คะแนนตำนาน',by==='score')+btn('b','g','ดาวยิง',by==='g')+btn('b','cups','ถ้วยรางวัล',by==='cups');
  function draw(body){el.innerHTML=head+body;[].forEach.call(el.querySelectorAll('[data-b]'),function(e){e.onclick=function(){L.board(el,e.getAttribute('data-b'))}})}
  draw('<p>กำลังโหลด…</p>');
  api('?by='+by).then(function(j){var a=j.list,i=a.findIndex(function(x){return x.me}),talk='';
    function v(x){return by==='g'?x.s.g:by==='cups'?trophies(x.s):x.score}
    if(i===0&&a[1])talk='👑 บัลลังก์เป็นของคุณ! '+esc(a[1].user)+' ยังตามอยู่ '+(v(a[0])-v(a[1]))+' ฝากบอกให้ไปซ้อมเพิ่ม 555';
    else if(i>0)talk='😤 '+esc(a[i-1].user)+' นำคุณอยู่ '+(v(a[i-1])-v(a[i]))+' ยอมได้ไง ปั้นแข้งใหม่ด่วน!';
    draw((talk?'<p>'+talk+'</p>':'')+(a.length?'<table>'+a.map(function(x,n){return'<tr><td>'+(['🥇','🥈','🥉'][n]||n+1)+'</td><td>'+(x.me?'<b>':'')+esc(x.user)+(x.me?'</b>':'')+'<br><small>'+esc(x.name)+' · '+rank(x.score)+'</small></td><td><b>'+v(x)+'</b></td></tr>'}).join('')+'</table>':'<p>ยังไม่มีใครแขวนสตั๊ด ส่งตำนานคนแรกได้เลย</p>'))
  }).catch(function(e){draw('<p>'+esc(e.message)+'</p>')})};
/* หน้าสรุปหลังแขวนสตั๊ด */
L.html=function(C){var s=L.stats(C),p=score(s),clubs=[];C.hist.forEach(function(h){var c=h[1].split(' อันดับ')[0];if(clubs.indexOf(c)<0)clubs.push(c)});
  return'<h2>'+esc(C.name)+' แขวนสตั๊ด</h2><p>อายุ '+C.age+' ปี · ค้าแข้ง '+s.seasons+' ฤดูกาล · พลังสูงสุด '+s.peak+'<br>สโมสร: '+esc(clubs.join(', '))+'</p><h2>'+rank(p)+' · '+p+' คะแนน</h2><table>'+F.filter(function(f){return s[f[0]]}).map(function(f){return'<tr><td>'+f[1]+'</td><td><b>'+s[f[0]]+'</b></td><td>+'+s[f[0]]*f[2]+'</td></tr>'}).join('')+'</table><p id="lgmsg"></p><div id="lgb"></div>'};
L.mount=function(C,el,msg){var b={cid:C.cid,name:C.name,s:L.stats(C)};
  api('',b).then(function(){msg.textContent='บันทึกเข้าหอเกียรติยศแล้ว';L.board(el)}).catch(function(e){msg.textContent=e.message;L.board(el)})};
})(this);
