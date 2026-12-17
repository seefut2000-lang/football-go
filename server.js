// Match Insight server - Node 18+, no dependencies
const http=require('http'),fs=require('fs'),path=require('path');
try{fs.readFileSync(path.join(__dirname,'.env'),'utf8').split(/\r?\n/).forEach(l=>{const m=l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);if(m&&!process.env[m[1]])process.env[m[1]]=m[2].replace(/^["']|["']$/g,'')})}catch{}
const PORT=process.env.PORT||3000,FD=process.env.FOOTBALL_DATA_TOKEN,AK=process.env.ANTHROPIC_API_KEY,AC=process.env.ACCESS_CODE,GK=process.env.GEMINI_API_KEY,GM=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite';
const MODEL=process.env.ANTHROPIC_MODEL||'claude-sonnet-5-5';
const cache=new Map();
const err=(m,code)=>Object.assign(new Error(m),{code});

async function fd(p,ttl=900000){
  const hit=cache.get(p); if(hit&&Date.now()-hit.t<ttl) return hit.v;
  if(!FD) throw err('ยังไม่ได้ตั้งค่า FOOTBALL_DATA_TOKEN ในไฟล์ .env',500);
  const r=await fetch('https://api.football-data.org/v4'+p,{headers:{'X-Auth-Token':FD}});
  if(!r.ok) throw err('football-data.org ตอบ '+r.status+(r.status===429?' (เรียกถี่เกินโควตา รอ 1 นาที)':r.status===403?' (token ผิด หรือลีกนี้ไม่อยู่ในแพ็กเกจฟรี)':''),r.status);
  const v=await r.json(); cache.set(p,{t:Date.now(),v}); return v;
}

// 2 คำขอต่อ 1 ลีก (ผลที่จบแล้ว + โปรแกรมที่จะแข่ง) แล้วคำนวณฟอร์มทุกทีมเอง ประหยัดโควตา 10 คำขอ/นาที
async function league(code){
  const [fin,sch]=await Promise.all([fd(`/competitions/${code}/matches?status=FINISHED`),fd(`/competitions/${code}/matches?status=SCHEDULED`)]);
  const teams={};
  fin.matches.sort((a,b)=>new Date(a.utcDate)-new Date(b.utcDate)).forEach(m=>{
    const h=m.score.fullTime.home,a=m.score.fullTime.away; if(h==null||a==null) return;
    [[m.homeTeam,h,a],[m.awayTeam,a,h]].forEach(([t,gf,ga])=>{
      const x=teams[t.id]||(teams[t.id]={n:t.shortName||t.name,r:[],gf:[],ga:[]});
      x.r.push(gf>ga?'W':gf<ga?'L':'D'); x.gf.push(gf); x.ga.push(ga);
    });
  });
  const sum=a=>a.reduce((s,n)=>s+n,0);
  const form=id=>{const x=teams[id]; if(!x) return null; const n=Math.min(5,x.r.length);
    return {form:x.r.slice(-n).join(''),gf:+(sum(x.gf.slice(-n))/n).toFixed(1),ga:+(sum(x.ga.slice(-n))/n).toFixed(1),gfs:x.gf.slice(-8),gas:x.ga.slice(-8)}};
  const matches=sch.matches.filter(m=>m.homeTeam.id&&m.awayTeam.id)
    .sort((a,b)=>new Date(a.utcDate)-new Date(b.utcDate)).slice(0,12)
    .map(m=>({id:m.id,date:m.utcDate,home:m.homeTeam.shortName||m.homeTeam.name,away:m.awayTeam.shortName||m.awayTeam.name,hc:m.homeTeam.crest,ac:m.awayTeam.crest,hf:form(m.homeTeam.id),af:form(m.awayTeam.id)}));
  const results=fin.matches.filter(m=>m.score.fullTime.home!=null).slice(-100).reverse().map(m=>({id:m.id,md:m.matchday,date:m.utcDate,home:m.homeTeam.shortName||m.homeTeam.name,away:m.awayTeam.shortName||m.awayTeam.name,hc:m.homeTeam.crest,ac:m.awayTeam.crest,hs:m.score.fullTime.home,as:m.score.fullTime.away}));
  return {code,results,name:(fin.competition&&fin.competition.name)||code,matches,table:Object.keys(teams).map(id=>{const x=teams[id],c=k=>x.r.filter(v=>v===k).length;return {team:x.n,...form(id),p:x.r.length,w:c('W'),d:c('D'),l:c('L'),gd:sum(x.gf)-sum(x.ga),scored:sum(x.gf),pts:c('W')*3+c('D')};})};
}

// ตัวเลือก: ให้ Claude อ่านตารางราคาจากรูป (ต้องมี ANTHROPIC_API_KEY)
const PROMPT='Read this football odds screenshot (Thai bookmaker style). Return ONLY a JSON array with one object per match: {"league":"","home":"","away":"","ah":{"fav":"home|away|none","line":"0.5/1","home":1.95,"away":1.90}|null,"ou":{"line":"2.5/3","over":1.90,"under":1.90}|null,"x12":[home,draw,away]|null}. "ah" is the Asian handicap: line = the handicap the favourite gives, exactly as shown (e.g. 0, 0.5, 0.5/1, 1); home/away = the decimal prices (water) beside each side. "ou" is over/under goals. Use null for any market that is not clearly legible, and skip matches with no legible market. Copy team and league names exactly as written. No other text.';
async function ask(mime,data){
  if(AK){
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':AK,'anthropic-version':'2023-06-01'},
      body:JSON.stringify({model:MODEL,max_tokens:8000,messages:[{role:'user',content:[{type:'image',source:{type:'base64',media_type:mime,data}},{type:'text',text:PROMPT}]}]})});
    const j=await r.json(); if(!r.ok) throw err((j.error&&j.error.message)||'Anthropic API '+r.status,502);
    return (j.content||[]).map(c=>c.text||'').join('');
  }
  // ฟรี: Google Gemini (สร้าง key ที่ aistudio.google.com)
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+GM+':generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':GK},
    body:JSON.stringify({contents:[{parts:[{inline_data:{mime_type:mime,data}},{text:PROMPT}]}],generationConfig:{maxOutputTokens:12000}})});
  const j=await r.json(); if(!r.ok) throw err((j.error&&j.error.message)||'Gemini API '+r.status,502);
  return ((j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[]).map(c=>c.text||'').join('');
}
const LG=[[/คัพ|cup/i,['PL','ELC']],[/แชมเปียนชิป|championship/i,['ELC']],[/พรีเมียร์|premier/i,['PL']],[/เซเรีย|serie a|อิตาลี/i,['SA']],[/ลาลีกา|la liga|สเปน/i,['PD']],[/บุนเดส|bundesliga|เยอรมัน/i,['BL1']],[/ลีกเอิง|ligue 1|ฝรั่งเศส/i,['FL1']],[/แชมเปียนส์|champions/i,['CL']],[/เอเรดิวิซี|eredivisie|ดัตช์|เนเธอร์/i,['DED']],[/โปรตุเกส|primeira|portug/i,['PPL']]];
const OTHER=/สกอต|scot|ไทย|thai|รัสเซีย|russia|ยูเครน|ukrain|เวลส์|wales|welsh|ไอร์แลนด์|ireland|irish|อียิปต์|egypt|บราซิล|bra[sz]il|เอกวาดอร์|ecuador|ออสเตรีย|austria|เอเชีย|asia|afc|แอฟริกา|africa|concacaf|หญิง|women|u ?(19|21|23)/i;
const codesFor=l=>{l=l||''; if(OTHER.test(l)) return []; const x=LG.find(([r])=>r.test(l)); return x?x[1]:[]};
// คู่ที่ยังไม่แข่ง (ใช้คำขอเดียวกับ league() จึงอยู่ในแคชแล้ว ไม่เสียโควตาเพิ่ม)
async function fixturesFor(code){
  const d=await fd(`/competitions/${code}/matches?status=SCHEDULED`);
  return d.matches.filter(m=>m.homeTeam.id&&m.awayTeam.id).sort((a,b)=>new Date(a.utcDate)-new Date(b.utcDate))
    .map(m=>({id:m.id,comp:code,date:m.utcDate,md:m.matchday,home:m.homeTeam.shortName||m.homeTeam.name,away:m.awayTeam.shortName||m.awayTeam.name}));
}
// ผลที่จบแล้ว (นับผล 90 นาทีถ้ามี) แปลงเป็น map ตาม id
async function finished(code){
  const d=await fd(`/competitions/${code}/matches?status=FINISHED`), o={};
  d.matches.forEach(m=>{const s=m.score&&(m.score.regularTime&&m.score.regularTime.home!=null?m.score.regularTime:m.score.fullTime);
    if(s&&s.home!=null&&s.away!=null) o[m.id]={hs:s.home,as:s.away,md:m.matchday,date:m.utcDate}});
  return o;
}
async function statsFor(ms){
  const all=[...new Set(ms.flatMap(m=>codesFor(m.league)))], out=[], fx=[], missing=all.slice(4);
  for(const c of all.slice(0,4)){try{const d=await league(c);out.push(d.name+':\n'+d.table.map(t=>t.team+' form '+t.form+' avgGF/GA '+t.gf+'/'+t.ga).join('\n'))}catch(e){missing.push(c);console.error('stats '+c+':',e.message);continue}
    try{fx.push(...(await fixturesFor(c)).slice(0,40))}catch(e){console.error('fixtures '+c+':',e.message)}}
  const unknown=[...new Set(ms.filter(m=>!codesFor(m.league).length).map(m=>m.league||'ไม่ระบุลีก'))];
  return {text:out.join('\n\n'),missing,unknown,fx};
}
// ===== สมุดบันทึกความแม่น: ให้ AI แนบรายการคู่ที่แนะนำแบบอ่านได้ด้วยเครื่อง (บรรทัดสุดท้าย ###PICKS) =====
const PICKS_RULE='After the analysis, end your reply with ONE final line that begins with ###PICKS followed by a JSON array on that same line (no code fences, nothing after it), with one object per pick you recommended: {"n":<match number in the price list>,"fid":<id of the same game in the fixtures list, or null if it is not there>,"swap":<true only if the fixture\'s home team is the screenshot\'s away team>,"market":"ah|ou|x12","side":"home|away|over|under|draw","conf":"low|medium|high"}. "home"/"away" in side follow the screenshot\'s order. If you recommend nothing, write ###PICKS []. ';
function takePicks(raw,ms,fx){
  const i=raw.indexOf('###PICKS'); if(i<0) return {text:raw.trim(),picks:[],failed:true};
  const text=raw.slice(0,i).trim(); let arr;
  try{const t=raw.slice(i+8);arr=JSON.parse(t.slice(t.indexOf('['),t.lastIndexOf(']')+1))}
  catch{arr=(raw.slice(i+8).match(/\{[^{}]*\}/g)||[]).map(x=>{try{return JSON.parse(x)}catch{return null}}).filter(Boolean);if(!arr.length)return {text,picks:[],failed:true}}
  if(!Array.isArray(arr)) return {text,picks:[],failed:true};
  const byId=new Map(fx.map(f=>[f.id,f])),SIDES={ah:['home','away'],ou:['over','under'],x12:['home','draw','away']},out=[],seen=new Set();
  for(const o of arr.slice(0,12)){
    if(!o||typeof o!=='object') continue;
    const n=Math.floor(+o.n),m=ms[n-1]; if(!m||!SIDES[o.market]||!SIDES[o.market].includes(o.side)) continue;
    const f=byId.get(Math.floor(+o.fid)),sw=!!o.swap&&!!f; let line=null,price=null,fav=null;
    if(o.market==='ah'){const a=m.ah; if(!a||a.line==null) continue; line=clean(a.line,12); fav=['home','away','none'].includes(a.fav)?a.fav:'none'; price=+(o.side==='home'?a.home:a.away)||null}
    else if(o.market==='ou'){const a=m.ou; if(!a||a.line==null) continue; line=clean(a.line,12); price=+(o.side==='over'?a.over:a.under)||null}
    else{const x=m.x12; if(!Array.isArray(x)||x.length!==3) continue; price=+x[['home','draw','away'].indexOf(o.side)]||null}
    let side=o.side; if(sw){if(side==='home')side='away';else if(side==='away')side='home';if(fav==='home')fav='away';else if(fav==='away')fav='home'}
    const key=n+o.market+side; if(seen.has(key)) continue; seen.add(key);
    out.push({n,market:o.market,side,line,fav,price,conf:['low','medium','high'].includes(o.conf)?o.conf:'medium',fid:f?f.id:null,comp:f?f.comp:null,date:f?f.date:null,md:f?f.md:null,
      home:f?f.home:clean(m.home,40),away:f?f.away:clean(m.away,40),league:clean(m.league,40)});
  }
  return {text,picks:out,failed:false};
}
// สรุปผลคำแนะนำที่ผ่านมา (จากเครื่องผู้ใช้) รับเฉพาะค่าที่อยู่ในรายการที่กำหนด
function trackRecord(h){
  const M=['ah','ou','x12'],S=['home','away','over','under','draw'],C=['low','medium','high'],O=['W','HW','P','HL','L'];
  const a=(Array.isArray(h)?h:[]).slice(0,100).filter(x=>x&&M.includes(x.market)&&S.includes(x.side)&&C.includes(x.conf)&&O.includes(x.o));
  if(!a.length) return '';
  const sum=(label,list)=>{const n=o=>list.filter(x=>x.o===o).length;return list.length?label+': '+list.length+' settled, W '+n('W')+', half-W '+n('HW')+', push '+n('P')+', half-L '+n('HL')+', L '+n('L'):''};
  return [sum('all',a),...M.map(k=>sum('market '+k,a.filter(x=>x.market===k))),...C.map(k=>sum('confidence '+k,a.filter(x=>x.conf===k))),...S.map(k=>sum('side '+k,a.filter(x=>x.side===k))),
    'latest (newest first): '+a.slice(0,15).map(x=>[x.market,x.side,String(x.line||'').replace(/[^0-9.\/+-]/g,'').slice(0,12),x.conf,x.o,'score '+(Math.floor(+x.hs)||0)+'-'+(Math.floor(+x.as)||0)].join(' ')).join('; ')].filter(Boolean).join('\n');
}
async function llm(system,msgs,mx){
  while(msgs.length&&msgs[0].role!=='user') msgs.shift();
  if(AK){
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':AK,'anthropic-version':'2023-06-01'},
      body:JSON.stringify({model:MODEL,max_tokens:mx||1500,system,messages:msgs.map(m=>({role:m.role,content:m.text}))})});
    const j=await r.json(); if(!r.ok) throw err((j.error&&j.error.message)||'Anthropic API '+r.status,502);
    return (j.content||[]).map(c=>c.text||'').join('');
  }
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+GM+':generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':GK},
    body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:msgs.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.text}]})),generationConfig:{maxOutputTokens:mx||2500}})});
  const j=await r.json(); if(!r.ok) throw err((j.error&&j.error.message)||'Gemini API '+r.status,502);
  return ((j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[]).map(c=>c.text||'').join('')||'(ไม่มีคำตอบ)';
}
async function readOdds(images){
  const out=[]; let failed=0, why='';
  for(const img of images){
    const m=img.match(/^data:(image\/\w+);base64,(.+)$/); if(!m){failed++;continue}
    try{
      const t=await ask(m[1],m[2]), a=JSON.parse(t.slice(t.indexOf('['),t.lastIndexOf(']')+1));
      if(!Array.isArray(a)) throw new Error('not a list');
      out.push(...a);
    }catch(e){failed++; why=e.status?e.message:'AI ตอบกลับมาไม่ครบหรือผิดรูปแบบ'; console.error('read-odds:',e.message)}
  }
  if(images.length&&failed===images.length) throw err('อ่านรูปไม่สำเร็จ: '+why+' ลองใหม่ หรือครอปรูปให้เล็กลง',502);
  return {matches:out,failed};
}


// ===== ข่าวฟุตบอล: รวมหลายแหล่ง เน้นภาษาไทย (Google News ไทย + Ballthai + Superkick365 + BBC) แคช 5 นาที =====
const GN=q=>'https://news.google.com/rss/search?q='+encodeURIComponent(q+' when:2d')+'&hl=th&gl=TH&ceid=TH:th';
const NEWS_SRC=[
  {u:GN('ฟุตบอลต่างประเทศ พรีเมียร์ลีก'),c:'โลก',n:'Google News',max:14},
  {u:GN('แชมเปี้ยนส์ลีก ลาลีกา บุนเดสลีกา เซเรีย อา'),c:'โลก',n:'Google News',max:12},
  {u:GN('ลิเวอร์พูล แมนยู อาร์เซนอล แมนซิตี้ เชลซี'),c:'โลก',n:'Google News',max:12},
  {u:GN('ย้ายทีม ซื้อขายนักเตะ ฟุตบอล'),c:'ย้ายทีม',n:'Google News',max:14},
  {u:GN('ฟุตบอลไทย ไทยลีก ทีมชาติไทย'),c:'ไทย',n:'Google News',max:14},
  {u:'https://www.ballthai.com/feed/',c:'ไทย',n:'Ballthai',max:15},
  {u:'https://superkick365.com/feed',c:'โลก',n:'Superkick365',max:12},
  {u:'https://feeds.bbci.co.uk/sport/football/rss.xml',c:'โลก',n:'BBC Sport',max:8,en:1}
];
const unx=t=>String(t||'').replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#0?39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
function parseFeed(x,s){
  return [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m=>{
    const b=m[1],g=t=>{const q=b.match(new RegExp('<'+t+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+t+'>'));return q?unx(q[1]):''};
    const src=g('source')||s.n;let title=g('title').replace(/\s+/g,' ');
    if(g('source')&&title.endsWith(' - '+src))title=title.slice(0,-src.length-3);
    const d=g('content:encoded')||g('description'),im=b.match(/<media:(?:content|thumbnail)[^>]*url="([^"]+)"/)||b.match(/<enclosure[^>]*url="([^"]+)"[^>]*image/)||d.match(/<img[^>]*src="(https?:[^"]+)"/),ts=Date.parse(g('pubDate'))||0;
    return {title,link:g('link'),date:ts?new Date(ts).toISOString():'',ts,src:s.n==='Google News'?src:s.n,cat:s.c,en:s.en?1:0,img:im?im[1]:''};
  }).filter(n=>n.title.length>3&&/^https?:/.test(n.link));
}
async function news(){
  const k='news',hit=cache.get(k); if(hit&&Date.now()-hit.t<300000) return hit.v;
  const R=await Promise.allSettled(NEWS_SRC.map(async s=>{
    const r=await fetch(s.u,{headers:{'User-Agent':'Mozilla/5.0 (compatible; MatchInsight/1.0)'},signal:AbortSignal.timeout(8000)});
    if(!r.ok) throw new Error(s.n+' '+r.status);
    return parseFeed(await r.text(),s).slice(0,s.max);
  }));
  R.forEach((r,i)=>{if(r.status==='rejected')console.error('news:',NEWS_SRC[i].n,r.reason&&r.reason.message)});
  const seen=new Set(),all=[];
  R.flatMap(r=>r.status==='fulfilled'?r.value:[]).sort((a,b)=>b.ts-a.ts).forEach(n=>{
    const key=n.title.replace(/[\s"'“”‘’]/g,'').slice(0,28);if(seen.has(key))return;seen.add(key);delete n.ts;all.push(n)});
  if(!all.length){if(hit) return hit.v;throw err('โหลดข่าวไม่ได้ ลองใหม่อีกครั้ง',502)}
  const v=all.slice(0,60);cache.set(k,{t:Date.now(),v});return v;
}


// ===== ห้องแฟนตาซีกับเพื่อน (เก็บเป็นไฟล์ JSON; ตั้ง DATA_DIR ชี้ไปที่ดิสก์ถาวรถ้าอยากให้ข้อมูลไม่หาย) =====
const crypto=require('crypto');
const cup=require('./cup');
const DATA_DIR=process.env.DATA_DIR||path.join(__dirname,'data'),RF=path.join(DATA_DIR,'rooms.json');
const MAX_ROOMS=500,MAX_MEMBERS=30,MAX_PREDS=150,FORMS=['4-3-3','4-4-2','3-5-2'];
// ทายสกอร์: ตรงสกอร์ 3 แต้ม ถูกผล (ชนะ/เสมอ/แพ้) 1 แต้ม
const predPts=(h,a,hs,as)=>h===hs&&a===as?3:Math.sign(h-a)===Math.sign(hs-as)?1:0;
let rooms={}; try{rooms=JSON.parse(fs.readFileSync(RF,'utf8'))}catch{}
// ===== ฐานข้อมูล Supabase (ถ้าไม่ตั้งค่า จะเก็บเป็นไฟล์เหมือนเดิม) =====
const SB_URL=String(process.env.SUPABASE_URL||'').trim().replace(/\/(rest\/v1\/?)?$/,''),SB_KEY=String(process.env.SUPABASE_SECRET_KEY||'').trim(),SB=!!(SB_URL&&SB_KEY);
function sbFetch(q,o={}){
  const h={apikey:SB_KEY,'content-type':'application/json',...o.headers};
  if(SB_KEY.startsWith('eyJ')) h.authorization='Bearer '+SB_KEY;
  return fetch(SB_URL+'/rest/v1/app_data'+q,{...o,headers:h,signal:AbortSignal.timeout(10000)}).then(async r=>{if(!r.ok) throw new Error('Supabase '+r.status+' '+(await r.text()).slice(0,200));return r});
}
const sbState={};
async function sbSave(key,get){
  const s=sbState[key]||(sbState[key]={busy:false,dirty:false}); s.dirty=true; if(s.busy) return; s.busy=true;
  while(s.dirty){
    s.dirty=false;
    try{await sbFetch('?on_conflict=key',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({key,value:get()})})}
    catch(e){console.error('save '+key+':',e.message);s.dirty=true;await new Promise(r=>setTimeout(r,5000))}
  }
  s.busy=false;
}
let saving=false,dirty=false;
function persist(){
  if(SB) return void sbSave('rooms',()=>rooms);
  dirty=true; if(saving) return; saving=true; dirty=false;
  fs.mkdir(DATA_DIR,{recursive:true},()=>fs.writeFile(RF+'.tmp',JSON.stringify(rooms),e=>{
    if(e){console.error('save rooms:',e.message);saving=false;return}
    fs.rename(RF+'.tmp',RF,e2=>{if(e2)console.error('save rooms:',e2.message);saving=false;if(dirty)persist()});
  }));
}
const clean=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
const rid=n=>crypto.randomBytes(n).toString('hex');
function newCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';for(let i=0;i<20;i++){let c='';for(let j=0;j<6;j++)c+=A[crypto.randomInt(A.length)];if(!rooms[c])return c}throw err('สร้างรหัสห้องไม่สำเร็จ ลองใหม่',500)}
function getRoom(code){const r=rooms[String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'')];if(!r) throw err('ไม่พบห้องนี้ (รหัสผิด หรือห้องถูกลบไปแล้ว)',404);return r}
function addMember(r,nick){
  nick=clean(nick,20); if(!nick) throw err('ใส่ชื่อเล่นก่อน',400);
  if(Object.keys(r.members).length>=MAX_MEMBERS) throw err('ห้องเต็มแล้ว (สูงสุด '+MAX_MEMBERS+' คน)',409);
  if(Object.values(r.members).some(m=>m.nick.toLowerCase()===nick.toLowerCase())) throw err('มีคนใช้ชื่อเล่นนี้ในห้องแล้ว',409);
  const m={uid:rid(4),nick,teams:{}}, mid=rid(12); r.members[mid]=m; return {mid,uid:m.uid};
}
// ตรวจทีมที่ส่งมา และให้เซิร์ฟเวอร์เป็นคนตีเวลา "เลือกเมื่อไหร่" เอง (คนเดิมในช่องเดิมใช้เวลาเดิม) กันโกงย้อนเวลา
function cleanTeam(t,old){
  t=t||{}; const f=FORMS.includes(t.f)?t.f:'4-3-3', counts=[1,...f.split('-').map(Number)], p={}, club={};
  counts.forEach((c,pos)=>{for(let i=0;i<c;i++){
    const k=pos+'_'+i,x=t.p&&t.p[k]; if(!x) continue;
    const id=Math.floor(+x.id),n=clean(x.n,40),team=clean(x.team,40); if(!(id>0)||!n||!team) continue;
    if((club[team]=(club[team]||0)+1)>3) throw err('สโมสรละไม่เกิน 3 คน',400);
    const o=old&&old.p&&old.p[k];
    p[k]={id,n,team,g:Math.max(0,Math.min(999,Math.floor(+x.g)||0)),a:Math.max(0,Math.min(999,Math.floor(+x.a)||0)),at:(o&&o.id===id)?o.at:Date.now()};
    const pr=(o&&o.id===id&&o.pr)||Math.min(20,Math.max(0,+x.pr||0)); if(pr) p[k].pr=pr;
  }});
  if(Object.values(p).reduce((s,x)=>s+(x.pr||0),0)>100) throw err('เกินงบ 100M',400);
  return {f,p,c:p[t.c]?t.c:''};
}
async function readJson(req,max=2e4){let b='';for await(const c of req){b+=c;if(b.length>max) throw err('ข้อมูลใหญ่เกินไป',413)}try{return JSON.parse(b||'{}')}catch{throw err('ข้อมูลไม่ถูกต้อง',400)}}

// ===== บัญชีผู้ใช้: สมัคร/ล็อกอินด้วยอีเมล + รหัสผ่าน (เก็บใน data/users.json; รหัสผ่านเก็บแบบ scrypt hash ไม่เก็บตัวจริง) =====
// ตั้ง SESSION_SECRET ใน Environment เพื่อให้ผู้ใช้ไม่ต้องล็อกอินใหม่ทุกครั้งที่เซิร์ฟเวอร์รีสตาร์ท
// ถ้าตั้ง ACCESS_CODE ไว้ จะใช้เป็น "รหัสเชิญ" ที่ต้องกรอกตอนสมัคร (กันคนแปลกหน้าสมัครมาใช้โควตา API ของคุณ)
const UF=path.join(DATA_DIR,'users.json'),KF=path.join(DATA_DIR,'secret.key'),MAX_USERS=5000;
const USER_RE=/^[\p{L}\p{M}\p{N}_.-]{3,20}$/u;
// บัญชีเก่าที่สมัครด้วยอีเมล ใช้อีเมลเป็นชื่อผู้ใช้ได้ต่อ
const normUser=s=>String(s||'').normalize('NFC').trim().toLowerCase();
let users={}; try{users=JSON.parse(fs.readFileSync(UF,'utf8'))}catch{}
const byName=new Map(Object.values(users).map(u=>[normUser(u.username||u.email),u.id]));
let SECRET=process.env.SESSION_SECRET||''; if(!SECRET){try{SECRET=fs.readFileSync(KF,'utf8').trim()}catch{}}
if(!SECRET){SECRET=crypto.randomBytes(32).toString('hex');try{fs.mkdirSync(DATA_DIR,{recursive:true});fs.writeFileSync(KF,SECRET,{mode:0o600})}catch(e){console.error('secret:',e.message)}}
let usaving=false,udirty=false;
function saveUsers(){
  if(SB) return void sbSave('users',()=>users);
  udirty=true; if(usaving) return; usaving=true; udirty=false;
  fs.mkdir(DATA_DIR,{recursive:true},()=>fs.writeFile(UF+'.tmp',JSON.stringify(users),e=>{
    if(e){console.error('save users:',e.message);usaving=false;return}
    fs.rename(UF+'.tmp',UF,e2=>{if(e2)console.error('save users:',e2.message);usaving=false;if(udirty)saveUsers()});
  }));
}
const scrypt=(pw,salt)=>new Promise((ok,no)=>crypto.scrypt(pw,salt,64,{N:16384,r:8,p:1},(e,k)=>e?no(e):ok(k)));
const DUMMY_SALT=crypto.randomBytes(16);
const mac=s=>crypto.createHmac('sha256',SECRET).update(s).digest('base64url');
const mkToken=u=>{const p=Buffer.from(JSON.stringify({u:u.id,e:Date.now()+30*864e5})).toString('base64url');return p+'.'+mac(p)};
const pubUser=u=>({id:u.id,username:u.username||u.email,name:u.name});
function authUser(req){
  const h=String(req.headers.authorization||''); if(!h.startsWith('Bearer ')) return null;
  const [p,s]=h.slice(7).split('.'); if(!p||!s) return null;
  const want=mac(p); if(s.length!==want.length||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(want))) return null;
  let d; try{d=JSON.parse(Buffer.from(p,'base64url').toString())}catch{return null}
  if(!d||!(d.e>Date.now())) return null; return users[d.u]||null;
}
// จำกัดการลองรหัสผิด/สมัครรัว (เก็บในหน่วยความจำ)
const hits=new Map();
setInterval(()=>{const n=Date.now();for(const [k,v] of hits) if(n>v.t+v.w) hits.delete(k)},6e5).unref();
const over=(k,max)=>{const h=hits.get(k);return !!h&&Date.now()<h.t+h.w&&h.c>=max};
const bump=(k,w)=>{const h=hits.get(k),n=Date.now();if(h&&n<h.t+h.w)h.c++;else hits.set(k,{t:n,w,c:1})};
const clientIp=req=>String(req.headers['x-forwarded-for']||'').split(',')[0].trim()||req.socket.remoteAddress||'?';
const TOO_MANY='ลองบ่อยเกินไป รอสักครู่แล้วลองใหม่';

// คลังนักเตะสำหรับเกมดราฟต์ (พรีเมียร์ลีก)
async function draftPool(){
  const [t,s]=await Promise.all([fd('/competitions/PL/teams',21600000),fd('/competitions/PL/scorers?limit=500')]);
  const st=new Map((s.scorers||[]).map(x=>[x.player.id,x]));
  const all=(t.teams||[]).flatMap(tm=>(tm.squad||[]).map(p=>{const x=st.get(p.id)||{},g=x.goals||0,a=x.assists||0,ps=p.position||'';
    const pos=/keeper/i.test(ps)?'GK':/midfield/i.test(ps)?'MF':/back|defen/i.test(ps)?'DF':'FW';
    return {id:p.id,n:p.name,team:tm.shortName||tm.name,pos,price:Math.round(12+Math.min(20,(g+a*.6)/Math.max(5,x.playedMatches||0)*20+g*.3))}}));
  return ['GK','DF','MF','FW'].flatMap(k=>{const l=all.filter(p=>p.pos===k).sort((a,b)=>b.price-a.price);return [...l.slice(0,60),...l.slice(60).slice(-12)]});
}
// คลังนักเตะสำหรับเกมฟุตดอล (5 ลีกใหญ่ แคช 6 ชม.) ใช้ 10 คำขอ/ครั้งแรก ไม่เกินโควตา 10 ต่อนาทีถ้าไม่มีคนเรียกอย่างอื่นพร้อมกัน
const FOOT_LG={PL:'พรีเมียร์ลีก',PD:'ลาลีกา',BL1:'บุนเดสลีกา',SA:'เซเรีย อา',FL1:'ลีกเอิง'};
async function footPool(){
  const ks=Object.keys(FOOT_LG),T=await Promise.allSettled(ks.map(k=>fd(`/competitions/${k}/teams`,21600000))),top=new Set();
  for(const k of ks){try{((await fd(`/competitions/${k}/scorers?limit=100`,21600000)).scorers||[]).forEach(x=>top.add(x.player.id))}catch{}}
  const now=Date.now(),out=[];
  T.forEach((r,i)=>{if(r.status!=='fulfilled')return;for(const tm of r.value.teams||[])for(const p of tm.squad||[]){
    if(!p.dateOfBirth||!p.nationality)continue; const ps=p.position||'';
    out.push({id:p.id,n:p.name,team:tm.shortName||tm.name,lg:FOOT_LG[ks[i]],nat:p.nationality,pos:/keeper/i.test(ps)?'GK':/midfield/i.test(ps)?'MF':/back|defen/i.test(ps)?'DF':'FW',age:Math.floor((now-Date.parse(p.dateOfBirth))/31557600000),top:top.has(p.id),cr:tm.crest})}});
  if(!out.length){const bad=T.find(r=>r.status==='rejected');throw bad?bad.reason:err('โหลดข้อมูลนักเตะไม่สำเร็จ ลองใหม่อีกครั้ง',503)}
  return out;
}
// รูปหน้านักเตะจาก Wikipedia (แคช 1 วัน) ถ้าไม่เจอคืน null แล้วหน้าเว็บจะใช้ตัวการ์ตูนแทน
const PH=new Map();
async function photoOf(n){
  n=String(n||'').trim().slice(0,60);if(n.length<3)return null;
  const hit=PH.get(n);if(hit&&Date.now()-hit.t<864e5)return hit.v;
  let v=null;
  try{
    const r=await fetch('https://en.wikipedia.org/w/rest.php/v1/search/page?limit=1&q='+encodeURIComponent(n+' footballer'),{headers:{'User-Agent':'FootballGo/1.0 (football quiz game)'},signal:AbortSignal.timeout(6000)});
    const pg=r.ok?((await r.json()).pages||[])[0]:null;
    if(pg&&pg.thumbnail&&pg.thumbnail.url&&/footballer|soccer|goalkeeper|midfielder|defender|forward|winger|striker/i.test(pg.description||''))v=pg.thumbnail.url.replace(/^\/\//,'https://').replace(/\/\d+px-/,'/330px-');
  }catch{}
  if(PH.size>3000)PH.clear();PH.set(n,{t:Date.now(),v});return v;
}
const game=require('./games')(err,draftPool,footPool);

// ===== แรงก์กิ้งตำนาน: เซิร์ฟเวอร์คิดคะแนนเอง และปฏิเสธตัวเลขที่เกินจริง =====
const LEG=require('./public/legend.js'),LF=path.join(DATA_DIR,'legends.json');
let legends={}; try{legends=JSON.parse(fs.readFileSync(LF,'utf8'))}catch{}
function addLegend(au,q){
  const s={},n=k=>{const v=Number((q.s||{})[k]||0);if(!Number.isInteger(v)||v<0)throw err('สถิติไม่ถูกต้อง',400);return v};
  LEG.F.forEach(f=>s[f[0]]=n(f[0])); s.seasons=n('seasons'); s.peak=n('peak');
  const y=s.seasons;
  if(y<1||y>22||s.peak>110||s.m>y*60||s.g>s.m*7||s.a>s.m*7||s.caps>y*2||s.ig>s.caps||LEG.F.slice(5,13).some(f=>s[f[0]]>y)||s.slg>s.league||s.scup>s.cup||s.mb>s.m*60) throw err('สถิติเกินจริง',400);
  const cid=String(q.cid||'').replace(/[^a-z0-9]/gi,'').slice(0,20); if(!cid) throw err('ข้อมูลไม่ครบ',400);
  const mine=legends[au.id]||[];
  if(!mine.some(x=>x.cid===cid)){
    mine.push({cid,name:clean(String(q.name||''),14),s,score:LEG.score(s),at:Date.now()});
    legends[au.id]=mine.sort((a,b)=>b.score-a.score).slice(0,10);
    if(SB) sbSave('legends',()=>legends);
    else fs.mkdir(DATA_DIR,{recursive:true},()=>fs.writeFile(LF,JSON.stringify(legends),e=>{if(e)console.error('save legends:',e.message)}));
  }
  return {ok:true};
}
function legendBoard(au,by){
  const val=x=>by==='g'?x.s.g:by==='cups'?LEG.trophies(x.s):x.score;
  const ids=Object.keys(legends);
  const all=ids.filter(i=>users[i]&&legends[i].length).map(i=>{const b=legends[i].reduce((a,x)=>val(x)>val(a)?x:a);return{user:users[i].name,name:b.name,s:b.s,score:b.score,me:i===au.id}}).sort((a,b)=>val(b)-val(a));
  return {list:all.slice(0,50)};
}

const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://x');
  const send=(c,o,t='application/json; charset=utf-8')=>{res.writeHead(c,{'Content-Type':t});res.end((typeof o==='string'||Buffer.isBuffer(o))?o:JSON.stringify(o))};
  try{
    if(u.pathname.startsWith('/api/')){
      if(u.pathname==='/api/auth/config') return send(200,{invite:!!AC});
      if(u.pathname==='/api/auth/me'){const au=authUser(req); if(!au) return send(401,{error:'กรุณาเข้าสู่ระบบก่อน'}); return send(200,{user:pubUser(au)})}
      if(u.pathname==='/api/auth/register'&&req.method==='POST'){
        const ip=clientIp(req); if(over('reg:'+ip,10)) throw err(TOO_MANY,429);
        const q=await readJson(req);
        if(AC&&String(q.invite||'').trim()!==AC) throw err('รหัสเชิญไม่ถูกต้อง',403);
        const shown=String(q.username||'').normalize('NFC').trim(), username=normUser(shown);
        if(!USER_RE.test(username)) throw err('ชื่อผู้ใช้ต้องยาว 3-20 ตัว ห้ามเว้นวรรค',400);
        const pw=String(q.password||'');
        if(pw.length<8) throw err('รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร',400);
        if(pw.length>72) throw err('รหัสผ่านยาวเกินไป (สูงสุด 72 ตัวอักษร)',400);
        if(byName.has(username)) throw err('ชื่อผู้ใช้นี้มีคนใช้แล้ว',409);
        if(Object.keys(users).length>=MAX_USERS) throw err('ระบบรับสมาชิกเต็มแล้ว',503);
        bump('reg:'+ip,36e5);
        const salt=crypto.randomBytes(16), hash=(await scrypt(pw,salt)).toString('hex');
        if(byName.has(username)) throw err('ชื่อผู้ใช้นี้มีคนใช้แล้ว',409);
        const usr={id:rid(8),username,name:clean(shown,20),salt:salt.toString('hex'),hash,created:Date.now()};
        users[usr.id]=usr; byName.set(username,usr.id); saveUsers();
        return send(200,{token:mkToken(usr),user:pubUser(usr)});
      }
      if(u.pathname==='/api/auth/login'&&req.method==='POST'){
        const ip=clientIp(req), q=await readJson(req), username=normUser(q.username).slice(0,120), pw=String(q.password||'').slice(0,200);
        if(over('ip:'+ip,30)||over('em:'+username,8)) throw err(TOO_MANY,429);
        const usr=users[byName.get(username)], hash=await scrypt(pw,usr?Buffer.from(usr.salt,'hex'):DUMMY_SALT);
        if(!usr||!crypto.timingSafeEqual(hash,Buffer.from(usr.hash,'hex'))){bump('ip:'+ip,6e5);bump('em:'+username,9e5);throw err('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',401)}
        hits.delete('em:'+username);
        return send(200,{token:mkToken(usr),user:pubUser(usr)});
      }
      const au=authUser(req); if(!au) return send(401,{error:'กรุณาเข้าสู่ระบบก่อน'});
      if(u.pathname==='/api/legend'&&req.method==='POST') return send(200,addLegend(au,await readJson(req)));
      if(u.pathname==='/api/legend') return send(200,legendBoard(au,u.searchParams.get('by')));
      if(u.pathname==='/api/game'&&req.method==='POST') return send(200,await game(au,await readJson(req)));
      if(u.pathname==='/api/cup'&&req.method==='POST') return send(200,cup.api(au,await readJson(req)));
      if(u.pathname==='/api/status') return send(200,{football:!!FD,vision:!!(AK||GK)});
      if(u.pathname==='/api/photo') return send(200,{img:await photoOf(u.searchParams.get('n'))});
      if(u.pathname==='/api/news') return send(200,{items:await news()});
      if(u.pathname==='/api/matches'){const code=(u.searchParams.get('comp')||'PL').replace(/[^A-Za-z0-9]/g,'').toUpperCase(); return send(200,await league(code));}
      if(u.pathname==='/api/squads'){const code=(u.searchParams.get('comp')||'PL').replace(/[^A-Za-z0-9]/g,'').toUpperCase(); const d=await fd(`/competitions/${code}/teams`,21600000);
        return send(200,{teams:(d.teams||[]).map(t=>({team:t.shortName||t.name,crest:t.crest,squad:(t.squad||[]).map(p=>({id:p.id,n:p.name,pos:p.position||''}))}))});}
      if(u.pathname==='/api/scorers'){const code=(u.searchParams.get('comp')||'PL').replace(/[^A-Za-z0-9]/g,'').toUpperCase(); const d=await fd(`/competitions/${code}/scorers?limit=${u.searchParams.get('all')?500:10}${+u.searchParams.get('matchday')?'&matchday='+ +u.searchParams.get('matchday'):''}`);
        return send(200,{items:(d.scorers||[]).map(x=>({id:x.player.id,name:x.player.name,team:x.team.shortName||x.team.name,crest:x.team.crest,goals:x.goals||0,assists:x.assists,played:x.playedMatches}))});}
      if(u.pathname==='/api/read-odds'&&req.method==='POST'){
        if(!AK&&!GK) return send(400,{error:'ยังไม่ได้ตั้งค่า ANTHROPIC_API_KEY (ต้องใช้เมื่ออยากให้แอปอ่านรูปเอง)'});
        let b=''; for await(const c of req){b+=c; if(b.length>25e6) return send(413,{error:'ไฟล์ใหญ่เกินไป'});}
        return send(200,await readOdds(JSON.parse(b).images||[]));
      }
      if(u.pathname==='/api/picks'&&req.method==='POST'){
        if(!AK&&!GK) return send(400,{error:'ยังไม่ได้ตั้งค่า GEMINI_API_KEY หรือ ANTHROPIC_API_KEY สำหรับผู้ช่วย AI'});
        let b=''; for await(const c of req){b+=c; if(b.length>2e6) return send(413,{error:'ข้อความยาวเกินไป'});}
        const q=JSON.parse(b), ms=(q.matches||[]).slice(0,40), n=Math.max(1,Math.min(+q.count||5,12)), en=q.lang==='en';
        const st=await statsFor(ms);
        const warn=(st.missing.length?(en?'⚠ Stats could not be loaded for: ':'⚠ ดึงสถิติไม่ได้: ')+st.missing.join(', ')+(en?' (quota may be exceeded, retry in 1 minute)':' (อาจเกินโควตา รอ 1 นาทีแล้วลองใหม่)')+'\n':'')+(st.unknown.length?(en?'⚠ No stats for these leagues: ':'⚠ แอพไม่มีสถิติของลีก: ')+st.unknown.join(', ')+'\n':'');
        const data=ms.map((m,i)=>(i+1)+'. ['+(m.league||'?')+'] '+m.home+' vs '+m.away+' | AH: '+JSON.stringify(m.ah||null)+' | O/U: '+JSON.stringify(m.ou||null)+' | 1X2: '+JSON.stringify(m.x12||null)).join('\n');
        const sys='You are the football analyst inside the Match Insight app. The user attached bookmaker price screenshots (Asian handicap line and water prices, over/under, sometimes 1X2) and wants the matches most worth attention. Choose the best '+n+' matches. Compare what the team stats imply (last-5 form, average goals for/against) with what the prices imply (the handicap line versus the strength gap, the over/under line versus the two teams\' average goals, the water level). For each pick give: the match; the market and side that looks best (handicap side, over/under, or 1X2) with the line and price from the screenshot; confidence (low/medium/high); and 2-3 short reasons that cite the actual numbers. Then, in one line, list the other matches skipped and why. Rules: use only the numbers provided; team names in the screenshot may be Thai, so match them to the stats by meaning; if a team has no stats say so and lower the confidence; the stats cover only the last 5 league matches and ignore injuries, line-ups, rest and motivation, so mention that briefly; bookmaker prices already include the margin, so say plainly when nothing looks like value instead of forcing picks, and return fewer than '+n+' if fewer deserve attention; never promise results or use "sure win" language. Use short sections and bullets. '+PICKS_RULE+(en?'Reply in English.':'ตอบเป็นภาษาไทย กระชับ');
        const tr=trackRecord(q.history);
        const learn=tr?'\n\nTrack record of your earlier picks, checked against real results:\n'+tr+'\nBefore choosing, review where you were wrong (market, side, confidence level) and adjust: lower confidence where results have been poor, and do not repeat a weak pattern without a clear reason in the current numbers. With fewer than 30 settled picks treat this as weak evidence. In one or two sentences tell the user what you adjusted, without claiming that accuracy will rise.':'';
        const fxt=st.fx.map(f=>f.id+' | '+f.comp+' | '+f.home+' vs '+f.away+' | '+f.date.slice(0,16)+' UTC').join('\n');
        const raw=await llm(sys+learn,[{role:'user',text:'Prices read from the screenshot:\n'+data+'\n\nTeam stats (real data from football-data.org, may be missing for some teams):\n'+(st.text||'none available')+'\n\nUpcoming fixtures (id | league | home vs away | kick-off):\n'+(fxt||'none available')}],8000);
        let tp=takePicks(raw,ms,st.fx);
        if(tp.failed){try{const again=await llm('Convert the football analysis into its machine-readable pick list only. '+PICKS_RULE,[{role:'user',text:'Matches (numbered):\n'+data+'\n\nFixtures:\n'+fxt+'\n\nAnalysis:\n'+raw}],3000);
          const t2=takePicks(again,ms,st.fx);if(!t2.failed)tp={text:tp.text,picks:t2.picks,failed:false}}catch(e){console.error('picks retry:',e.message)}}
        return send(200,{text:(warn?warn+'\n':'')+tp.text,picks:tp.picks,picksFailed:tp.failed});
      }
      if(u.pathname==='/api/extract'&&req.method==='POST'){
        if(!AK&&!GK) return send(400,{error:'ยังไม่ได้ตั้งค่าคีย์ AI'});
        let b=''; for await(const c of req){b+=c; if(b.length>1e5) return send(413,{error:'ข้อความยาวเกินไป'});}
        const raw=await llm('Extract only the picks the analyst actually recommended in this football analysis (not skipped matches). Do not invent anything. Reply with a JSON array only: [{"home":"","away":"","market":"ah|ou|x12","side":"home|away|over|under|draw","line":"number or a/b, empty for x12","fav":"home|away|none (team giving the handicap)","price":number or null,"conf":"low|medium|high"}]',[{role:'user',text:String(JSON.parse(b).text||'').slice(0,12000)}],4000);
        let a; try{a=JSON.parse(raw.slice(raw.indexOf('['),raw.lastIndexOf(']')+1))}catch{return send(502,{error:'AI อ่านประวัติไม่สำเร็จ ลองใหม่อีกครั้ง'})}
        const SIDES={ah:['home','away'],ou:['over','under'],x12:['home','draw','away']};
        const picks=(Array.isArray(a)?a:[]).slice(0,12).filter(o=>o&&SIDES[o.market]&&SIDES[o.market].includes(o.side)&&o.home&&o.away&&(o.market==='x12'||/\d/.test(String(o.line))))
          .map(o=>({home:clean(o.home,40),away:clean(o.away,40),market:o.market,side:o.side,line:clean(o.line||'',12),fav:['home','away'].includes(o.fav)?o.fav:'none',price:+o.price||null,conf:['low','medium','high'].includes(o.conf)?o.conf:'medium'}));
        return send(200,{picks});
      }
      if(u.pathname==='/api/ai'&&req.method==='POST'){
        if(!AK&&!GK) return send(400,{error:'ยังไม่ได้ตั้งค่า GEMINI_API_KEY หรือ ANTHROPIC_API_KEY สำหรับผู้ช่วย AI'});
        let b=''; for await(const c of req){b+=c; if(b.length>2e5) return send(413,{error:'ข้อความยาวเกินไป'});}
        const q=JSON.parse(b), en=q.lang==='en';
        const msgs=(q.messages||[]).slice(-10).map(m=>({role:m.role==='assistant'?'assistant':'user',text:String(m.text||'').slice(0,3000)}));
        const sys='You are the football statistics analyst inside the Match Insight app. Use ONLY the app data below (each team\'s recent form as W/D/L and average goals for/against over its last 5 league matches) plus general football knowledge. Say clearly when data is missing; never invent injuries, line-ups, odds or results. Give concise, well-structured analysis (short paragraphs or bullet points). You may discuss relative strength and likelihoods in plain terms, but never guarantee outcomes and never tell the user to place bets. '+(en?'Reply in English.':'ตอบเป็นภาษาไทย กระชับ เข้าใจง่าย')+'\n\nApp data:\n'+String(q.context||'').slice(0,8000);
        return send(200,{text:await llm(sys,msgs)});
      }

      if(u.pathname==='/api/room'&&req.method==='GET'){
        const r=getRoom(u.searchParams.get('code'));
        return send(200,{name:r.name,comp:r.comp,members:Object.values(r.members).map(m=>({id:m.uid,nick:m.nick,team:m.teams[r.comp]||null}))});
      }
      if(u.pathname==='/api/room/create'&&req.method==='POST'){
        const q=await readJson(req), comp=String(q.comp||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
        if(comp.length<2) throw err('ไม่ทราบลีก',400);
        if(Object.keys(rooms).length>=MAX_ROOMS) throw err('ตอนนี้มีห้องเต็มระบบแล้ว ลองใหม่ภายหลัง',503);
        const code=newCode(), r=rooms[code]={name:clean(q.name,30)||('ห้อง '+code),comp,created:Date.now(),members:{}};
        let who; try{who=addMember(r,q.nick)}catch(e){delete rooms[code];throw e}
        persist(); return send(200,{code,name:r.name,comp,...who});
      }
      if(u.pathname==='/api/room/join'&&req.method==='POST'){
        const q=await readJson(req), r=getRoom(q.code), code=String(q.code).toUpperCase().replace(/[^A-Z0-9]/g,'');
        const who=addMember(r,q.nick); persist(); return send(200,{code,name:r.name,comp:r.comp,...who});
      }
      if(u.pathname==='/api/room/team'&&req.method==='POST'){
        const q=await readJson(req), r=getRoom(q.code), m=r.members[String(q.mid||'')];
        if(!m) throw err('คุณไม่ได้อยู่ในห้องนี้แล้ว',403);
        m.teams[r.comp]=cleanTeam(q.team,m.teams[r.comp]); persist(); return send(200,{ok:true});
      }
      if(u.pathname==='/api/room/leave'&&req.method==='POST'){
        const q=await readJson(req), code=String(q.code||'').toUpperCase().replace(/[^A-Z0-9]/g,''), r=rooms[code];
        if(r&&r.members[String(q.mid||'')]){delete r.members[q.mid]; if(!Object.keys(r.members).length) delete rooms[code]; persist()}
        return send(200,{ok:true});
      }
      if(u.pathname==='/api/grade'&&req.method==='POST'){
        const q=await readJson(req,5e4),by={};
        (q.items||[]).slice(0,300).forEach(x=>{const c=String(x&&x.comp||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5),id=Math.floor(+(x&&x.id));if(c.length>=2&&id>0)(by[c]=by[c]||new Set()).add(id)});
        const codes=Object.keys(by),results={},failed=[];
        for(const c of codes.slice(0,4)){try{const f=await finished(c);by[c].forEach(id=>{if(f[id])results[id]=f[id]})}catch(e){failed.push(c);console.error('grade '+c+':',e.message)}}
        return send(200,{results,failed:failed.concat(codes.slice(4))});
      }
      if(u.pathname==='/api/room/chat'){
        const post=req.method==='POST', q=post?await readJson(req):{code:u.searchParams.get('code'),mid:u.searchParams.get('mid')};
        const r=getRoom(q.code), m=r.members[String(q.mid||'')];
        if(!m) throw err('คุณไม่ได้อยู่ในห้องนี้แล้ว',403);
        r.chat=r.chat||[];
        if(post){
          const text=clean(q.text,200); if(!text) throw err('พิมพ์ข้อความก่อน',400);
          if(over('chat:'+au.id,8)) throw err(TOO_MANY,429); bump('chat:'+au.id,10000);
          r.chat=[...r.chat,{uid:m.uid,nick:m.nick,text,at:Date.now()}].slice(-50); persist();
        }
        return send(200,{items:r.chat});
      }
      if(u.pathname==='/api/room/predict'&&req.method==='POST'){
        const q=await readJson(req), r=getRoom(q.code), m=r.members[String(q.mid||'')];
        if(!m) throw err('คุณไม่ได้อยู่ในห้องนี้แล้ว',403);
        const items=(Array.isArray(q.items)?q.items:[]).slice(0,30); let fx=[]; if(items.length) fx=await fixturesFor(r.comp);
        const byId=new Map(fx.map(f=>[f.id,f])); m.preds=m.preds||{}; let saved=0,late=0,bad=0;
        for(const it of items){
          const fid=Math.floor(+(it&&it.fid)),h=Math.floor(+(it&&it.h)),a=Math.floor(+(it&&it.a)),f=byId.get(fid);
          if(!f||!(h>=0&&h<=15)||!(a>=0&&a<=15)){bad++;continue}
          if(new Date(f.date)<=Date.now()){late++;continue}
          m.preds[fid]={fid,home:f.home,away:f.away,date:f.date,md:f.md,h,a,at:Date.now()}; saved++;
        }
        const ks=Object.keys(m.preds); if(ks.length>MAX_PREDS) ks.sort((x,y)=>new Date(m.preds[x].date)-new Date(m.preds[y].date)).slice(0,ks.length-MAX_PREDS).forEach(k=>delete m.preds[k]);
        if(saved) persist(); return send(200,{saved,late,bad});
      }
      if(u.pathname==='/api/room/board'&&req.method==='GET'){
        const r=getRoom(u.searchParams.get('code')); let fin={},warn='';
        try{fin=await finished(r.comp)}catch(e){warn=e.message}
        const now=Date.now(),weeks=new Set();
        const members=Object.values(r.members).map(m=>{
          const o={id:m.uid,nick:m.nick,tot:0,exact:0,hit:0,n:0,pending:0,wk:{},list:[],done:{}};
          Object.values(m.preds||{}).forEach(p=>{
            const res=fin[p.fid],started=new Date(p.date)<=now;
            if(res){const pts=predPts(p.h,p.a,res.hs,res.as);o.done[p.fid]=pts;o.n++;o.tot+=pts;if(pts===3)o.exact++;if(pts>0)o.hit++;const w=p.md||res.md;if(w){o.wk[w]=(o.wk[w]||0)+pts;weeks.add(w)}
              o.list.push({home:p.home,away:p.away,date:p.date,h:p.h,a:p.a,res:res.hs+'-'+res.as,pts})}
            else if(started) o.list.push({home:p.home,away:p.away,date:p.date,h:p.h,a:p.a,res:null,pts:null});
            else o.pending++;
          });
          o.list.sort((x,y)=>new Date(y.date)-new Date(x.date)); o.list=o.list.slice(0,10); return o;
        });
        return send(200,{name:r.name,comp:r.comp,weeks:[...weeks].sort((a,b)=>b-a).slice(0,8),members,warn});
      }
      return send(404,{error:'not found'});
    }
    const root=path.join(__dirname,'public'), f=path.join(root,u.pathname==='/'?'index.html':u.pathname);
    if(!f.startsWith(root)) return send(403,'forbidden','text/plain');
    fs.readFile(f,(e,d)=>e?send(404,'not found','text/plain'):send(200,d,MIME[path.extname(f)]||'application/octet-stream'));
  }catch(e){send(e.code>=400&&e.code<600?e.code:500,{error:e.message})}
});
require('./squad')(server,t=>authUser({headers:{authorization:'Bearer '+t}}));
require('./ball')(server,t=>authUser({headers:{authorization:'Bearer '+t}}),cup);
(async()=>{
  if(SB){
    // โหลดไม่สำเร็จ = ไม่เปิดเซิร์ฟเวอร์ กันข้อมูลว่างไปเขียนทับของจริง
    for(const row of await (await sbFetch('?select=key,value')).json()){
      if(row.key==='rooms') rooms=row.value;
      if(row.key==='legends') legends=row.value;
      if(row.key==='users'){users=row.value;byName.clear();Object.values(users).forEach(u=>byName.set(normUser(u.username||u.email),u.id))}
    }
  }
  server.listen(PORT,()=>console.log('Match Insight พร้อมแล้วที่ http://localhost:'+PORT+(SB?' (Supabase)':' (เก็บเป็นไฟล์)')));
})().catch(e=>{console.error('เชื่อม Supabase ไม่ได้:',e.message);process.exit(1)});

process.on('uncaughtException',e=>console.error('uncaught',e));process.on('unhandledRejection',e=>console.error('unhandled',e));
