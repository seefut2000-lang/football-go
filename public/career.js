(function(){
if(!window.G||!G.pro||!/[?&]career/.test(location.search))return;
document.title='ดาวรุ่งสู่ตำนาน';
var d=document,TM=G.TM,KEY='fg11_pro2',R=Math.random,cl=function(v,a,b){return Math.max(a,Math.min(b,v))},C=null,tab=0;
try{C=JSON.parse(localStorage.getItem(KEY))}catch(e){}
var POS={9:['กองหน้า',.45,.15],7:['ปีก',.3,.3],8:['กองกลางตัวรุก',.2,.35],2:['กองหลัง',.05,.05]},SK={spd:'ความเร็ว',sho:'การยิง',pas:'การจ่าย',dri:'เลี้ยงบอล'},STR=[84,86,82,87,85];
function save(){try{localStorage.setItem(KEY,JSON.stringify(C))}catch(e){}}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
var box=d.createElement('div');box.id='pro';d.body.appendChild(box);
var st=d.createElement('style');st.textContent='#pro{position:fixed;inset:0;z-index:30;display:none;overflow:auto;touch-action:pan-y;background:#0b1220;padding:12px;font-size:.82rem;line-height:1.7}#pro button,#pro select,#pro input,#cbtn{font:700 .8rem Prompt,system-ui;color:#fff;background:#243456;border:1px solid #fff3;border-radius:8px;padding:6px 11px;margin:2px}#pro .go{background:#17864a}#pro .on{background:#7a4fd0}#pro input{user-select:text;-webkit-user-select:text}#pro table{width:100%;max-width:560px;border-collapse:collapse;text-align:left}#pro td{border-bottom:1px solid #fff2;padding:2px 6px}';d.head.appendChild(st);
function $(i){return d.getElementById(i)}
function each(q,f){[].forEach.call(box.querySelectorAll(q),f)}
function show(h){box.innerHTML='<button id="px" style="float:right">← ออก</button><b>⭐ ดาวรุ่งสู่ตำนาน</b>'+h;box.style.display='block';$('px').onclick=function(){location.href='/games.html'}}
function opt(a){return a.map(function(o){return'<option value="'+o[0]+'">'+esc(o[1])+'</option>'}).join('')}
function row(a){return'<tr><td>'+a.join('</td><td>')+'</td></tr>'}
function ovr(){var k=C.sk;return Math.round((k.spd+k.sho+k.pas+k.dri)/4)}
function value(){return Math.max(.5,Math.pow(Math.max(0,ovr()-55),2)/10*(C.age<24?1.4:C.age>31?.5:1)).toFixed(1)}
function role(){return C.trust<45?'ตัวสำรอง':C.trust<75?'ตัวหมุนเวียน':'ตัวจริง'}
function avg(){return C.s.m?C.s.r/C.s.m:0}
function news(t){C.news.unshift('ฤดูกาล '+C.season+': '+t);C.news.length=Math.min(C.news.length,8)}
function sched(){var a=[0,1,2,3,4,-1],o=[];for(var i=0;i<5;i++){o.push([[a[0],a[5]],[a[1],a[4]],[a[2],a[3]]]);a.splice(1,0,a.pop())}return o.concat(o)}
function newSeason(){C.round=0;C.tm=0;C.ev=null;C.cupOut=0;C.inj=0;C.fit=100;C.talk=0;C.promise=0;C.s={m:0,g:0,a:0,r:0,motm:0};C.tb=TM.map(function(){return{p:0,w:0,d:0,l:0,gd:0,pt:0}});C.sc={};C.offers=null;skipBye()}
function rec(t,f,a){var x=C.tb[t];x.p++;x.gd+=f-a;if(f>a){x.w++;x.pt+=3}else if(f<a)x.l++;else{x.d++;x.pt++}}
function add(t,name,g,a){var k=t+'|'+name,v=C.sc[k]||(C.sc[k]=[0,0]);v[0]+=g;v[1]+=a}
function who(t,w){var p=TM[t].p.split(','),r=R(),i=r<w?9:r<w+.25?7:r<w+.4?10:r<w+.55?8:1+R()*10|0;return t===C.team&&i===C.i?p[6]:p[i]}
function credit(t,n){while(n-->0){add(t,who(t,.38),1,0);if(R()<.7)add(t,who(t,.12),0,1)}}
function goals(a,b){var l=1.35+(STR[a]-STR[b])*.08,n=0,p=R(),q=Math.exp(-cl(l,.4,2.8)),c=q;while(p>c&&n<7){n++;q*=cl(l,.4,2.8)/n;c+=q}return n}
function others(){sched()[C.round].forEach(function(m){var a=m[0],b=m[1];if(a<0||b<0||a===C.team||b===C.team)return;var x=goals(a,b),y=goals(b,a);rec(a,x,y);rec(b,y,x);credit(a,x);credit(b,y)})}
function opp(){var o=-1;if(C.round<10)sched()[C.round].forEach(function(m){if(m[0]===C.team)o=m[1];if(m[1]===C.team)o=m[0]});return o}
function skipBye(){while(C.round<10&&opp()<0){others();C.round++}}
function create(){
  show('<h2>สัญญาอาชีพฉบับแรก (อายุ 17)</h2>สโมสร <select id="pt">'+opt(TM.map(function(t,i){return[i,t.n]}))+'</select><br>สร้างเอง <input id="pn" maxlength="14" placeholder="ชื่อ" size="10"> <select id="ps">'+opt(Object.keys(POS).map(function(k){return[k,POS[k][0]]}))+'</select><button id="pc" class="go">เซ็นสัญญา</button><br>หรือรับบทนักเตะจริง <select id="pp"></select><button id="pr">เลือก</button>');
  function fill(){$('pp').innerHTML=opt(TM[+$('pt').value].p.split(',').slice(1,11).map(function(n,i){return[i+1,n]}))}$('pt').onchange=fill;fill();
  function fresh(name,i){C={name:name,i:i,team:+$('pt').value,age:17,pot:86+(R()*9|0),sk:{spd:66,sho:62,pas:63,dri:64},pts:4,trust:35,season:1,cg:0,ca:0,cm:0,cups:[],hist:[],news:[]};newSeason();news('เซ็นสัญญากับ '+TM[C.team].n);save();hub()}
  $('pc').onclick=function(){fresh($('pn').value.trim()||'ดาวรุ่ง',+$('ps').value)};
  $('pr').onclick=function(){var i=+$('pp').value;fresh(TM[+$('pt').value].p.split(',')[i],i)}}
function ranks(k){var a=Object.keys(C.sc).map(function(x){return[x,C.sc[x][k]]});a.push(['me',k?C.s.a:C.s.g]);return a.sort(function(x,y){return y[1]-x[1]||(x[0]==='me'?-1:1)})}
function label(x){if(x==='me')return'<b>'+esc(C.name)+'</b>';var p=x.split('|');return esc(p[1])+' ('+TM[p[0]].c+')'}
function table(){return TM.map(function(t,i){return i}).sort(function(a,b){return C.tb[b].pt-C.tb[a].pt||C.tb[b].gd-C.tb[a].gd})}
function hub(note){
  if(!C)return create();if(C.wage==null){C.wage=5;C.yrs=2;C.money=0;C.caps=0;C.ig=0;C.tm=C.s.m;C.fit=100;C.inj=0;C.talk=0}if(C.offers)return summary(note);
  var o=C.ev&&C.ev.t==='cup'?C.ev.o:opp(),body;
  if(tab===1)body='แต้มฝึก <b>'+C.pts+'</b> (แตะเพื่ออัป)<br>'+Object.keys(SK).map(function(k){return'<button data-k="'+k+'">'+SK[k]+' '+C.sk[k]+'</button>'}).join('');
  else if(tab===2)body='<table>'+row(['ทีม','แข่ง','ช/ส/พ','ได้เสีย','แต้ม'])+table().map(function(i){var x=C.tb[i];return row([i===C.team?'<b>'+TM[i].n+'</b>':TM[i].n,x.p,x.w+'/'+x.d+'/'+x.l,x.gd,x.pt])}).join('')+'</table><table>'+row(['ดาวซัลโว','ประตู'])+ranks(0).slice(0,5).map(function(e){return row([label(e[0]),e[1]])}).join('')+'</table>';
  else if(tab===3)body='อาชีพ: '+C.cm+' นัด '+C.cg+' ประตู '+C.ca+' แอสซิสต์<br>ตู้รางวัล: '+(C.cups.join('<br>')||'ยังว่าง')+'<table>'+C.hist.map(function(h){return row(h)}).join('')+'</table><button id="nw">ลบอาชีพนี้</button>';
  else body='อายุ '+C.age+' · พลังรวม <b>'+ovr()+'</b> · ค่าตัว €'+value()+' ล้าน<br>สถานะ: <b>'+role()+'</b> (ความไว้ใจโค้ช '+C.trust+'/100)<br>ฤดูกาลนี้: '+C.s.m+' นัด '+C.s.g+' ประตู '+C.s.a+' แอสซิสต์ เฉลี่ย '+avg().toFixed(2)+'<br>📰 '+C.news.slice(0,4).join('<br>📰 ')+'<br>ความฟิต '+C.fit+'% · ค่าเหนื่อย €'+C.wage+'k/สัปดาห์ (เหลือ '+C.yrs+' ปี) · เงินสะสม €'+C.money+'k · ทีมชาติ '+C.caps+' นัด '+C.ig+' ประตู<br>'+actions(o)+'<br>ระดับ <select id="clv">'+$('lv').innerHTML+'</select> เวลา <select id="cmt">'+$('mt').innerHTML+'</select>';
  show('<h2>'+esc(C.name)+' · '+TM[C.team].n+'</h2>ฤดูกาล '+C.season+' · สัปดาห์ '+(C.round+1)+'/10<br>'+(note?'<p>'+note+'</p>':'')+['ภาพรวม','ฝึกซ้อม','ลีก','ประวัติ'].map(function(n,i){return'<button data-t="'+i+'"'+(i===tab?' class="on"':'')+'>'+n+'</button>'}).join('')+'<br>'+body);
  each('[data-t]',function(e){e.onclick=function(){tab=+e.getAttribute('data-t');hub()}});
  each('[data-k]',function(e){e.onclick=function(){var k=e.getAttribute('data-k');if(C.pts&&C.sk[k]<Math.min(99,C.pot+4)){C.pts--;C.sk[k]++;save();hub()}}});
  if($('nw'))$('nw').onclick=function(){this.textContent='แตะอีกครั้งเพื่อยืนยันการลบ';this.onclick=create};
  ['lv','mt'].forEach(function(n){var e=$('c'+n);if(e){e.value=$(n).value;e.onchange=function(){$(n).value=e.value}}});
  function act(id,f){if($(id))$(id).onclick=f}
  var cup=C.ev&&C.ev.t==='cup',end=cup?cupDone:finish;
  act('g1',function(){box.style.display='none';var xi=TM[C.team].p.split(','),j=xi.indexOf(C.name);if(j>=0&&j!==C.i)xi[j]=xi[C.i];xi[C.i]=C.name;
    var k={},low=C.fit<60?4:0;for(var n in C.sk)k[n]=C.sk[n]-low;
    G.pro({me:C.team,op:o,f:'4-2-3-1',xi:xi},{i:C.i,sk:k,g:0,a:0,ask:0,from:C.trust<45?60:0,done:function(x){end(x,1500)}})});
  act('g2',function(){end(sim(o),0)});
  act('rest',function(){if(cup){C.cupOut=R()<.5;C.ev=null;save();hub(C.cupOut?'ทีมตกรอบบอลถ้วยโดยไม่มีคุณ':'ทีมผ่านเข้ารอบโดยไม่มีคุณ')}else sit()});
  act('t1',function(){talk(avg()>=7?[12,'โค้ช: “ฟอร์มแบบนี้ ได้โอกาสแน่”']:[-8,'โค้ช: “ไปทำผลงานให้ได้ก่อน”'])});
  act('t2',function(){C.pts++;talk([3,'โค้ชให้คำแนะนำ ได้แต้มฝึก +1'])});
  act('t3',function(){C.promise=1;talk([0,'คุณรับปากว่าจะยิงนัดหน้า ทำได้ +15 พลาด -12'])});
  act('pt',function(){if(C.money>=40){C.money-=40;C.pts++;save();hub('จ้างเทรนเนอร์ส่วนตัว ได้แต้มฝึก +1')}else hub('เงินไม่พอ')});
  each('[data-n]',function(e){e.onclick=function(){national(+e.getAttribute('data-n'))}})}
function actions(o){
  if(C.ev&&C.ev.t==='nat')return'<h3>🌏 ติดทีมชาติ! เจอ '+C.ev.o+'</h3>จะเล่นแบบไหน '+['เล่นเพื่อทีม','กล้าเลี้ยงกล้ายิง','เน้นปลอดภัย'].map(function(n,i){return'<button data-n="'+i+'">'+n+'</button>'}).join('');
  var cup=C.ev&&C.ev.t==='cup',h=cup?'<h3>🏆 บอลถ้วย '+['รอบ 8 ทีม','รอบรองชนะเลิศ','รอบชิง'][C.ev.n]+'</h3>':'';
  if(C.inj)return h+'🚑 บาดเจ็บ อีก '+C.inj+' นัด<br><button id="rest">พักรักษาตัว</button>';
  return h+'<button id="g1" class="go">▶ ลงเล่นพบ '+TM[o].n+(C.trust<45?' (สำรอง นาที 60)':'')+'</button><button id="g2">จำลองนัดนี้</button><button id="rest">ขอพัก</button><br>'+(C.talk?'คุยกับโค้ชได้อีกใน '+C.talk+' นัด':'คุยกับโค้ช: <button id="t1">ขอเป็นตัวจริง</button><button id="t2">ขอคำแนะนำ</button><button id="t3">สัญญาว่าจะยิง</button>')+'<br><button id="pt">จ้างเทรนเนอร์ €40k</button>'}
function talk(x){C.trust=cl(C.trust+x[0],0,100);C.talk=3;save();hub(x[1])}
function sim(o){var gf=goals(C.team,o),ga=goals(o,C.team),m=C.trust<45?.35:1,q=(ovr()-55)/30*(C.fit<60?.7:1),g=0,a=0;
  for(var i=0;i<gf;i++){var x=R();if(x<POS_(1)*m*q)g++;else if(x<(POS_(1)+POS_(2))*m*q)a++}
  var rt=cl(5.9+R()*1.2+q*.5+g*.9+a*.6+(gf>ga?.3:gf<ga?-.4:0),4,10);return{gf:gf,ga:ga,g:g,a:a,rating:rt,motm:rt>=8.2}}
function wear(){var risk=C.fit<50?.25:C.fit<75?.1:.03;C.fit=Math.max(20,C.fit-22);if(R()<risk){C.inj=1+(R()*3|0);news('บาดเจ็บ ต้องพัก '+C.inj+' นัด')}}
function week(){C.tm++;C.money+=C.wage;C.fit=Math.min(100,C.fit+12);if(C.talk)C.talk--;C.round++;skipBye();
  var c=[2,4,6].indexOf(C.tm),t=[0,1,2,3,4].filter(function(i){return i!==C.team});
  if(c>=0&&!C.cupOut)C.ev={t:'cup',n:c,o:t[R()*4|0]};
  else if((C.tm===3||C.tm===7)&&ovr()>=68&&avg()>=6.8&&!C.inj)C.ev={t:'nat',o:['ญี่ปุ่น','บราซิล','เกาหลีใต้','อังกฤษ','เวียดนาม'][R()*5|0]};
  if(C.round>=10)endSeason();save()}
function sit(){var o=opp(),x=goals(C.team,o),y=goals(o,C.team);rec(C.team,x,y);rec(o,y,x);credit(C.team,x);credit(o,y);others();if(C.inj)C.inj--;C.fit=Math.min(100,C.fit+30);week();tab=0;hub('ทีม '+x+'-'+y+' โดยไม่มีคุณ')}
function cupDone(x,wait){var n=C.ev.n,win=x.gf>x.ga||x.gf===x.ga&&R()<.5;C.ev=null;C.cm++;C.cg+=x.g;C.ca+=x.a;C.pts+=1+x.g;C.cupOut=!win;wear();
  var t='บอลถ้วย '+x.gf+'-'+x.ga+(x.gf===x.ga?(win?' ชนะจุดโทษ':' แพ้จุดโทษ'):'')+' · คะแนน '+x.rating.toFixed(1);
  if(win&&n===2){C.cups.push('🏆 แชมป์บอลถ้วย (ฤดูกาล '+C.season+')');t+=' · คุณคือแชมป์บอลถ้วย!'}news(t);save();setTimeout(function(){hub(t)},wait)}
function national(k){var q=(ovr()-60)/40,g=R()<q*[.25,.55,.1][k]?1:0,bad=R()<[.15,.3,.05][k],t='ทีมชาติ: '+(g?'คุณทำประตูได้!':bad?'คุณเล่นพลาดจนโดนวิจารณ์':'จบเกมแบบเรียบ ๆ');
  C.caps++;C.ig+=g;C.trust=cl(C.trust+(g?8:bad?-6:2),0,100);C.ev=null;wear();news(t);save();hub(t)}
function POS_(k){return(POS[C.i]||[0,C.i>6?.25:.08,.15])[k]}
function finish(r,wait){
  var o=opp(),s=C.s;if(C.promise){C.promise=0;C.trust=cl(C.trust+(r.g?15:-12),0,100)}wear();rec(C.team,r.gf,r.ga);rec(o,r.ga,r.gf);credit(C.team,r.gf-r.g);credit(o,r.ga);others();
  s.m++;s.g+=r.g;s.a+=r.a;s.r+=r.rating;s.motm+=r.motm?1:0;C.cm++;C.cg+=r.g;C.ca+=r.a;
  C.trust=cl(C.trust+Math.round((r.rating-6.5)*9),0,100);
  var pts=(C.age<24?2:1)+(r.rating>=7.5)+(r.rating>=8.5);C.pts+=pts;
  if(r.g>=3)news('ทำแฮตทริกใส่ '+TM[o].n+'!');else if(r.motm)news('คว้าแมนออฟเดอะแมตช์ เกมเจอ '+TM[o].n);else if(r.rating<6)news('สื่อวิจารณ์ฟอร์มเกมเจอ '+TM[o].n);else news('จบเกม '+r.gf+'-'+r.ga+' กับ '+TM[o].n);
  week();
  var note='ผล '+r.gf+'-'+r.ga+' · คะแนนคุณ <b>'+r.rating.toFixed(1)+'</b> · '+r.g+' ประตู '+r.a+' แอสซิสต์ · แต้มฝึก +'+pts;
  tab=0;setTimeout(function(){hub(note)},wait)}
function endSeason(){
  var s=C.s,av=avg(),w=[],pos=table().indexOf(C.team)+1;
  if(pos===1)w.push('🏆 แชมป์ลีก');
  if(s.g&&ranks(0)[0][0]==='me')w.push('👟 ดาวซัลโวสูงสุด');
  if(s.a&&ranks(1)[0][0]==='me')w.push('🎯 ราชาแอสซิสต์');
  if(C.age<=21&&av>=7)w.push('🌟 ดาวรุ่งยอดเยี่ยมแห่งปี');
  if(s.m<5)av=0;
  if(av>=7.3)w.push('📋 ติดทีมยอดเยี่ยมแห่งฤดูกาล');
  if(av>=7.8&&s.g+s.a>=8)w.push('👑 นักเตะยอดเยี่ยมแห่งปี');
  if(s.motm>=3)w.push('🔥 แมนออฟเดอะแมตช์ '+s.motm+' ครั้ง');
  w.forEach(function(x){C.cups.push(x+' (ฤดูกาล '+C.season+')')});
  C.hist.push(['ฤดูกาล '+C.season,TM[C.team].c+' อันดับ '+pos,s.g+' ประตู '+s.a+' แอสซิสต์',avg().toFixed(2)]);C.yrs--;av=avg();
  var others_=[0,1,2,3,4].filter(function(i){return i!==C.team}).sort(function(){return R()-.5});
  C.awards=w;C.offers=[C.team].concat(others_.slice(0,av>=7.5?3:av>=6.8?2:av<6?1:0));if(av<6)C.offers=others_.slice(0,1)}
function summary(note){
  var h=C.hist[C.hist.length-1];
  show((note?'<p>'+note+'</p>':'')+'<h2>สรุปฤดูกาล '+C.season+'</h2>'+h.slice(1).join(' · ')+'<h3>รางวัลส่วนตัว</h3>'+(C.awards.join('<br>')||'ปีนี้ยังไม่ได้รางวัล')+'<h3>ข้อเสนอสัญญา</h3>'+C.offers.map(function(i){return'<button data-o="'+i+'">'+(i===C.team?'ต่อสัญญากับ ':'ย้ายไป ')+TM[i].n+'</button>'}).join(''));
  each('[data-o]',function(e){e.onclick=function(){var t=+e.getAttribute('data-o');if(t===C.team&&C.yrs>0)next(t);else deal(t,Math.max(5,Math.round(value()*(.8+avg()/20))),0)}})}
function deal(t,w,tries){
  show('<h2>เจรจาสัญญากับ '+TM[t].n+'</h2>เสนอค่าเหนื่อย €'+w+'k/สัปดาห์<br><button id="d1" class="go">เซ็น 1 ปี</button><button id="d3" class="go">เซ็น 3 ปี</button>'+(tries<2?'<button id="dm">ขอเพิ่ม 20%</button>':''));
  [1,3].forEach(function(y){$('d'+y).onclick=function(){C.wage=w;C.yrs=y;next(t)}});
  if($('dm'))$('dm').onclick=function(){deal(t,R()<(avg()-6)/2.2?Math.round(w*1.2):w,tries+1)}}
function next(t){if(t!==C.team){C.trust=50;news('ย้ายสู่ '+TM[t].n+' ค่าตัว €'+value()+' ล้าน')}C.team=t;C.season++;C.age++;if(C.age>31)for(var k in C.sk)C.sk[k]-=2;newSeason();save();hub()}
hub();
})();
