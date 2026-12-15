// เกมเรียลไทม์ (ห้องเก็บในหน่วยความจำ หน้าเว็บถามสถานะทุก 1 วินาที)
const rooms=new Map();
const QUIZ=`ใครชนะฟุตบอลโลก 2022|อาร์เจนตินา|ฝรั่งเศส|บราซิล|โครเอเชีย
ใครชนะฟุตบอลโลก 2018|ฝรั่งเศส|โครเอเชีย|เบลเยียม|อังกฤษ
ชาติใดได้แชมป์โลกชายมากที่สุด|บราซิล|เยอรมนี|อิตาลี|อาร์เจนตินา
ฟุตบอลโลกครั้งแรก (1930) จัดที่ใด|อุรุกวัย|อิตาลี|บราซิล|ฝรั่งเศส
สนามแอนฟิลด์เป็นของทีมใด|ลิเวอร์พูล|เอฟเวอร์ตัน|อาร์เซนอล|เชลซี
สนามโอลด์แทรฟฟอร์ดเป็นของทีมใด|แมนฯ ยูไนเต็ด|แมนฯ ซิตี้|ลีดส์|นิวคาสเซิล
ทีมใดได้แชมป์ยุโรปสโมสรมากที่สุด|เรอัล มาดริด|เอซี มิลาน|บาเยิร์น|ลิเวอร์พูล
แชมป์พรีเมียร์ลีกไร้พ่ายฤดูกาล 2003-04|อาร์เซนอล|เชลซี|แมนฯ ยูไนเต็ด|ลิเวอร์พูล
แชมป์พรีเมียร์ลีก 2015-16|เลสเตอร์|สเปอร์ส|อาร์เซนอล|แมนฯ ซิตี้
ใครชนะยูโร 2024|สเปน|อังกฤษ|ฝรั่งเศส|เยอรมนี
ความกว้างประตูฟุตบอลคือกี่เมตร|7.32|6.32|8.00|7.00
จุดโทษห่างจากเส้นประตูประมาณกี่เมตร|11|9|12|10`.split('\n').map(l=>l.split('|'));
const WHO=`messi,เมสซี่,เมสซี|เกิดที่เมืองโรซาริโอ|โตมากับอะคาเดมีลา มาเซีย|ถนัดเท้าซ้าย|กัปตันอาร์เจนตินาแชมป์โลก 2022
ronaldo,โรนัลโด้,โรนัลโด|เกิดบนเกาะมาเดรา|เริ่มอาชีพกับสปอร์ติง ลิสบอน|เคยเล่นให้แมนฯ ยูไนเต็ดสองรอบ|ฉลองประตูด้วยท่า Siu
mbappe,เอ็มบัปเป้,เอ็มบัปเป|เกิดปี 1998|แจ้งเกิดกับโมนาโก|เคยเป็นดาวดังของเปแอสเช|ยิงแฮตทริกในนัดชิงบอลโลก 2022
haaland,ฮาลันด์|เกิดที่อังกฤษแต่เล่นให้ชาติอื่น|เคยเล่นให้ซัลซ์บวร์ก|เคยเล่นให้ดอร์ทมุนด์|กองหน้าร่างยักษ์ชาวนอร์เวย์
salah,ซาลาห์|ถนัดเท้าซ้าย|เคยเล่นให้บาเซิล|เคยเล่นให้โรม่า|ราชาอียิปต์แห่งแอนฟิลด์
modric,โมดริช|เป็นกองกลางตัวเล็ก|เคยเล่นให้สเปอร์ส|ได้บัลลงดอร์ปี 2018|กัปตันทีมชาติโครเอเชีย
son,ซน,ซอน|เป็นนักเตะเอเชีย|แจ้งเกิดในเยอรมนี|ได้รางวัลปุสกัสปี 2020|กัปตันทีมชาติเกาหลีใต้
zidane,ซีดาน|เกิดที่เมืองมาร์กเซย|เคยเล่นให้ยูเวนตุส|ยิงสองประตูในนัดชิงบอลโลก 1998|โดนใบแดงในนัดชิงปี 2006`.split('\n').map(l=>l.split('|'));
const TH={'messi':'เมสซี่','ronaldo':'โรนัลโด้','mbappe':'เอ็มบัปเป้','haaland':'ฮาลันด์','salah':'ซาลาห์','modric':'โมดริช','son':'ซน','kane':'เคน','saka':'ซาก้า','foden':'โฟเดน','bellingham':'เบลลิงแฮม','rice':'ไรซ์','ødegaard':'เออเดการ์ด','odegaard':'เออเดการ์ด','rashford':'แรชฟอร์ด','fernandes':'บรูโน่ แฟร์นันด์ส','bruyne':'เดอ บรอยน์','casemiro':'คาเซมิโร','vinicius':'วินิซิอุส','rodrygo':'โรดรีโก','benzema':'เบนเซม่า','lewandowski':'เลวานดอฟสกี้','griezmann':'กรีซมันน์','pedri':'เปดรี','gavi':'กาบี','yamal':'ยามาล','courtois':'กูร์ตัวส์','alisson':'อลิสสัน','ederson':'เอแดร์สัน','neuer':'นอยเออร์','kimmich':'คิมมิช','musiala':'มูเซียลา','wirtz':'เวียร์ตซ์','kroos':'โครส','osimhen':'โอซิมเฮน','lautaro':'เลาตาโร','dybala':'ดีบาล่า','leao':'เลเอา','vlahovic':'วลาโฮวิช','chiesa':'คีเอซ่า','barella':'บาเรลล่า','donnarumma':'ดอนนารุมม่า','dembele':'เดมเบเล่','hakimi':'ฮาคิมี','allister':'แมค อัลลิสเตอร์','gakpo':'กั๊กโป','nunez':'นูเญซ','diaz':'ดิอาซ','jota':'โชต้า','dijk':'ฟาน ไดจ์ค','arnold':'อเล็กซานเดอร์ อาร์โนลด์','saliba':'ซาลิบา','gabriel':'กาเบรียล','havertz':'ฮาแวร์ตซ์','martinelli':'มาร์ติเนลลี่','trossard':'ทรอสซาร์ด','palmer':'พาล์มเมอร์','jackson':'แจ็คสัน','caicedo':'ไกเซโด้','maguire':'แมกไกวร์','garnacho':'การ์นาโช่','højlund':'ฮอยลุนด์','hojlund':'ฮอยลุนด์','onana':'โอนาน่า','watkins':'วัตกินส์','bowen':'โบเวน','isak':'อิซัค','gordon':'กอร์ดอน','toney':'โทนี่','kvaratskhelia':'ควาราตสเคเลีย','lukaku':'ลูกากู','immobile':'อิมโมบิเล่','sterling':'สเตอร์ลิง','grealish':'กรีลิช','walker':'วอล์คเกอร์','stones':'สโตนส์','dias':'ดิอาช','rodri':'โรดรี','akanji':'อากันจี','gundogan':'กึนโดอัน','silva':'ซิลวา','mahrez':'มาห์เรซ','neymar':'เนย์มาร์','suarez':'ซัวเรซ','oblak':'โอบลัค','carvajal':'การ์บาฆาล','rudiger':'รือดิเกอร์','tchouameni':'ชูอาเมนี','camavinga':'กามาวิงกา','valverde':'บัลเบร์เด','militao':'มิลิเตา','alaba':'อลาบา','sancho':'ซานโช่','mount':'เมาท์','pickford':'พิคฟอร์ด','mainoo':'ไมนู','amad':'อมาด','eze':'เอเซ','mbeumo':'เอ็มเบอโม','wissa':'วิสซ่า','solanke':'โซลันเก้','vardy':'วาร์ดี้','ramsdale':'แรมส์เดล','raya':'ไรอา','white':'ไวท์','timber':'ติมเบอร์'};
const toks=n=>String(n).split(/[\s-]+/).map(t=>t.normalize('NFC').toLowerCase());
const thOf=n=>[...new Set(toks(n).map(t=>TH[t]).filter(Boolean))].join(',');
const POS={GK:'ผู้รักษาประตู',DF:'กองหลัง',MF:'กองกลาง',FW:'กองหน้า'};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,'');
const MAX={pen:2,quiz:8,who:8,draft:4,foot:8},SLOTS=['GK','DF','MF','FW','FW'];

module.exports=(err,getPool,getFoot)=>{
  function start(r){
    r.phase='play';r.i=0;r.log=[];r.players.forEach(p=>{p.score=0;p.team=[]});
    if(r.type==='quiz')r.qs=shuffle(QUIZ).slice(0,8).map(([q,...a])=>({q,ans:a[0],opts:shuffle(a)}));
    if(r.type==='who'){
      // ผสมโจทย์เขียนมือ (WHO) กับโจทย์สร้างอัตโนมัติจากนักเตะจริง 5 ลีกใหญ่ (พิมพ์ชื่อเต็ม นามสกุล หรือชื่อไทยก็ได้)
      const auto=shuffle((r.pool||[]).filter(x=>x.top)).slice(0,3).map(x=>({disp:x.n,
        names:[...new Set([norm(x.n),...toks(x.n).map(norm).filter(t=>t.length>=3),...thOf(x.n).split(',').filter(Boolean).map(norm)])],
        clues:[POS[x.pos],'สัญชาติ '+x.nat,'เล่นในลีก'+x.lg+' · อายุ '+x.age+' ปี','ปัจจุบันเล่นให้ '+x.team]}));
      r.qs=shuffle([...shuffle(WHO).slice(0,5-auto.length).map(([n,...clues])=>({names:n.split(','),clues})),...auto])}
    if(r.type==='foot'){const top=r.pool.filter(x=>x.top);r.qs=shuffle(top.length>=12?top:r.pool).slice(0,5)}
    next(r);
  }
  function next(r){r.moves={};r.G=[];r.t=r.tt=Date.now();r.gi=0;r.idle=0;r.reveal=0}
  // เทียบนักเตะที่ทายกับตัวจริง (เซิร์ฟเวอร์เทียบเอง ไม่ส่งคำตอบไปหน้าเว็บ)
  const rowOf=(x,s)=>{const e=(a,b)=>a===b?'y':'n';return {id:x.id,n:x.n,cr:x.cr,ok:x.id===s.id,c:[[x.lg,e(x.lg,s.lg)],[x.team,e(x.team,s.team)],[x.nat,e(x.nat,s.nat)],[x.pos,e(x.pos,s.pos)],[x.age,x.age===s.age?'y':s.age>x.age?'u':'d']]}};
  const TURN=25000,FLIM=r=>Math.min(12,r.players.length*5);
  // ลำดับตา: โหมดทีมสลับเขียว/ส้ม ไม่งั้นตามลำดับผู้เล่น
  const order=r=>{if(!r.team)return r.players;const a=r.players.filter(p=>!p.t),b=r.players.filter(p=>p.t),o=[];for(let i=0;i<Math.max(a.length,b.length);i++){if(a[i])o.push(a[i]);if(b[i])o.push(b[i])}return o};
  const fturn=r=>{const o=order(r);return o[r.gi%o.length]};
  const shooter=r=>r.players[r.i%2],keeper=r=>r.players[(r.i+1)%2];
  const turn=r=>{const n=r.players.length,round=r.i/n|0,k=r.i%n;return r.players[round%2?n-1-k:k]};
  const spent=p=>p.team.reduce((s,x)=>s+x.price,0);
  function canPick(r,p,x){
    const need=[...SLOTS];p.team.forEach(y=>need.splice(need.indexOf(y.pos),1));
    const k=need.indexOf(x.pos);if(k<0||r.players.some(o=>o.team.some(y=>y.id===x.id)))return false;
    need.splice(k,1);
    const free=r.pool.filter(y=>y.id!==x.id&&!r.players.some(o=>o.team.some(z=>z.id===y.id)));
    const reserve=need.reduce((s,pos)=>s+Math.min(...free.filter(y=>y.pos===pos).map(y=>y.price)),0);
    return spent(p)+x.price+reserve<=100;
  }
  function pick(r,p,x){p.team.push(x);r.log.push(p.name+' เลือก '+x.n+' ('+x.price+'M)');r.i++;r.t=Date.now();if(r.i>=r.players.length*SLOTS.length)simulate(r)}
  function simulate(r){
    const goals=l=>{let k=0,p=1,e=Math.exp(-l);do{k++;p*=Math.random()}while(p>e);return k-1};
    r.log=[];
    r.players.forEach((a,i)=>r.players.slice(i+1).forEach(b=>{
      const d=(spent(a)-spent(b))/30,x=goals(Math.max(.3,1.5+d)),y=goals(Math.max(.3,1.5-d));
      if(x>y)a.score+=3;else if(y>x)b.score+=3;else{a.score++;b.score++}
      r.log.push('⚽ '+a.name+' '+x+' - '+y+' '+b.name);
    }));
    r.phase='end';
  }
  // เดินเกมตามเวลา
  function tick(r){
    if(r.phase!=='play')return;
    const now=Date.now(),age=now-r.t;
    if(r.type==='pen'){
      const s=shooter(r),k=keeper(r);
      if(age>15000)for(const p of [s,k])if(r.moves[p.id]===undefined)r.moves[p.id]=Math.random()*3|0;
      const a=r.moves[s.id],b=r.moves[k.id];if(a===undefined||b===undefined)return;
      const D=['ซ้าย','กลาง','ขวา'],goal=a!==b;if(goal)s.score++;
      r.log.unshift((goal?'⚽ เข้า! ':'🧤 เซฟ! ')+s.name+' ยิง'+D[a]+' / '+k.name+' พุ่ง'+D[b]);
      r.i++;next(r);
      if(r.i>=10&&r.i%2===0&&r.players[0].score!==r.players[1].score)r.phase='end';
    }else if(r.type==='quiz'||r.type==='who'||r.type==='foot'){
      const q=r.qs[r.i],limit=r.type==='quiz'?12000:r.type==='foot'?9e9:30000;
      if(!r.reveal){
        if(r.type==='foot'&&!r.winner&&now-r.tt>TURN){r.gi++;r.idle++;r.tt=now}
        const done=r.type==='quiz'?r.players.every(p=>r.moves[p.id]!==undefined):r.type==='foot'?(r.winner||r.G.length>=FLIM(r)||r.idle>=r.players.length*2):r.winner;
        if(done||age>limit){r.reveal=now;r.log=[r.type==='quiz'?'เฉลย: '+q.ans:(r.winner?r.winner+' ทายถูก! ':'หมดเวลา ')+'คำตอบ: '+(r.type==='foot'?q.n+' ('+q.team+')':(q.disp||q.names[0]))]}
      }else if(now-r.reveal>(r.type==='foot'?6500:3000)){r.i++;r.winner=null;next(r);if(r.i>=r.qs.length)r.phase='end'}
    }else if(age>30000){
      const p=turn(r),x=r.pool.filter(x=>canPick(r,p,x)).sort((a,b)=>b.price-a.price)[0];
      if(x)pick(r,p,x);else r.phase='end';
    }
  }
  function view(r,me){
    const o={code:r.code,type:r.type,phase:r.phase,me,host:r.host,log:(r.log||[]).slice(r.type==='draft'?-12:0,r.type==='draft'?undefined:6),
      teamMode:!!r.team,players:r.players.map(p=>({id:p.id,name:p.name,score:p.score,team:p.team,spent:spent(p),t:p.t|0}))};
    if(r.phase!=='play')return o;
    o.i=r.i;o.age=Date.now()-r.t;o.moved=r.moves[me]!==undefined;o.reveal=!!r.reveal;
    if(r.type==='pen'){o.shooter=shooter(r).id;o.keeper=keeper(r).id}
    if(r.type==='quiz'){o.q=r.qs[r.i].q;o.opts=r.qs[r.i].opts}
    if(r.type==='who')o.clues=r.qs[r.i].clues.slice(0,1+Math.min(3,o.age/6000|0));
    if(r.type==='draft')o.turn=turn(r).id;
    if(r.type==='foot'){const s=r.qs[r.i],t=fturn(r);o.board=r.G.map(z=>({...rowOf(r.pool.find(y=>y.id===z.id),s),by:z.by}));o.turn=t.id;o.tage=Date.now()-r.tt;o.tlim=TURN;o.max=FLIM(r);if(r.reveal)o.ans=s}
    return o;
  }
  return async function(au,q){
    const me=au.id,name=au.name;
    for(const [c,r] of rooms)if(Date.now()-r.seen>36e5)rooms.delete(c);
    let r;
    if(q.op==='create'){
      if(!MAX[q.type])throw err('ไม่รู้จักเกมนี้',400);
      if(rooms.size>200)throw err('ห้องเต็ม ลองใหม่ภายหลัง',503);
      let code;do code=String(1000+Math.random()*9000|0);while(rooms.has(code));
      r={code,type:q.type,host:me,phase:'lobby',team:!!q.team&&['quiz','who','foot'].includes(q.type),players:[{id:me,name,score:0,team:[],t:0}],seen:Date.now()};rooms.set(code,r);
    }else r=rooms.get(String(q.code));
    if(!r)throw err('ไม่พบห้องนี้',404);
    r.seen=Date.now();
    let p=r.players.find(p=>p.id===me);
    if(q.op==='join'&&!p){
      if(r.phase!=='lobby'||r.players.length>=MAX[r.type])throw err('ห้องเต็มหรือเริ่มเกมแล้ว',409);
      r.players.push(p={id:me,name,score:0,team:[],t:r.players.length%2});
    }
    if(!p)throw err('คุณไม่ได้อยู่ในห้องนี้',403);
    tick(r);
    if(q.op==='start'&&me===r.host&&r.phase!=='play'){
      if(r.players.length<2)throw err('รอเพื่อนเข้าห้องก่อน',400);
      if(r.type==='draft')r.pool=await getPool();
      if(r.type==='who'){try{r.pool=await getFoot()}catch{r.pool=[]}}
      if(r.type==='foot')r.pool=await getFoot();
      start(r);
    }
    if(q.op==='move'&&r.phase==='play'&&q.i===r.i&&!r.reveal){
      if(r.type==='pen'){if((me===shooter(r).id||me===keeper(r).id)&&r.moves[me]===undefined&&[0,1,2].includes(q.v))r.moves[me]=q.v}
      else if(r.type==='quiz'){if(r.moves[me]===undefined){r.moves[me]=q.v;const x=r.qs[r.i];if(x.opts[q.v]===x.ans)p.score+=100+Math.max(0,Math.round((12000-(Date.now()-r.t))/120))}}
      else if(r.type==='foot'){
        if(fturn(r).id!==me)throw err('ยังไม่ถึงตาคุณ',409);
        const x=r.pool.find(y=>y.id===q.v),s=r.qs[r.i],b=r.G;
        if(!x)throw err('ไม่พบนักเตะคนนี้',400);
        if(b.some(z=>z.id===x.id))throw err('มีคนทายคนนี้ไปแล้ว',400);
        b.push({id:x.id,by:me});r.gi++;r.tt=Date.now();r.idle=0;
        if(x.id===s.id){p.score+=Math.max(100,500-60*(b.length-1));r.winner=name}
      }else if(r.type==='who'){
        if(Date.now()-(r.moves[me]||0)<2000)throw err('รอ 2 วินาทีแล้วทายใหม่',429);
        r.moves[me]=Date.now();
        if(r.qs[r.i].names.includes(norm(q.v))){p.score+=400-100*Math.min(3,(Date.now()-r.t)/6000|0);r.winner=name}
        else throw err('ยังไม่ใช่',400);
      }else if(turn(r).id===me){
        const x=r.pool.find(x=>x.id===q.v);
        if(!x||!canPick(r,p,x))throw err('เลือกคนนี้ไม่ได้ (ตำแหน่งเต็ม งบไม่พอ หรือถูกเลือกแล้ว)',400);
        pick(r,p,x);
      }
      tick(r);
    }
    const out=view(r,me);if(q.op==='pool')out.pool=r.type==='foot'?r.pool.map(x=>({id:x.id,n:x.n,team:x.team,pos:x.pos,cr:x.cr,th:thOf(x.n)})):r.pool;return out;
  };
};
