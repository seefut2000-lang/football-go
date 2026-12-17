// ห้องทัวร์นาเมนต์ (เก็บในหน่วยความจำ)
const crypto=require('crypto');
const cups=new Map();
const fail=(m,c=400)=>Object.assign(new Error(m),{code:c});
const open=c=>c.rounds.at(-1)||[];
function nextRound(c,ids){
  if(ids.length===1){c.champ=ids[0];return}
  const a=[...ids];for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}
  const r=[];for(let i=0;i<a.length;i+=2)r.push({a:a[i],b:a[i+1]||null,w:a[i+1]?null:a[i]});
  c.rounds.push(r);
}
function win(c,m,id,score){if(m.w||!open(c).includes(m))return;m.w=id;m.score=score;
  if(open(c).every(x=>x.w))nextRound(c,open(c).map(x=>x.w))}
const mine=(c,id)=>c&&open(c).find(m=>!m.w&&(m.a===id||m.b===id));
function api(u,q){
  let code=String(q.code||''),c=cups.get(code);
  if(q.op==='create'){for(const[k,v]of cups)if(Date.now()-v.at>216e5)cups.delete(k);
    if(cups.size>=50)throw fail('ห้องทัวร์เต็ม',503);
    do code=String(10000+crypto.randomInt(90000));while(cups.has(code));
    cups.set(code,c={owner:u.id,p:new Map(),rounds:[],champ:null,at:Date.now()})}
  if(!c)throw fail('ไม่พบห้องทัวร์นี้',404);
  if(q.op==='create'||q.op==='join'){if(!c.p.has(u.id)){
    if(c.rounds.length)throw fail('ทัวร์เริ่มไปแล้ว');if(c.p.size>=16)throw fail('ห้องเต็ม (16 คน)');c.p.set(u.id,u.name)}}
  if(!c.p.has(u.id))throw fail('คุณไม่ได้อยู่ในทัวร์นี้',403);
  if(q.op==='start'){if(c.owner!==u.id||c.rounds.length||c.p.size<2)throw fail('เริ่มไม่ได้');nextRound(c,[...c.p.keys()])}
  if(q.op==='force'){const m=open(c)[q.i];if(c.owner!==u.id||!m||![m.a,m.b].includes(q.winner))throw fail('ตัดสินไม่ได้');win(c,m,q.winner,'ตัดสิน')}
  const name=id=>id?c.p.get(id):null;
  return{code,me:u.id,owner:c.owner===u.id,players:[...c.p.values()],champ:name(c.champ),myMatch:!!mine(c,u.id),
    rounds:c.rounds.map(r=>r.map(m=>({a:m.a,b:m.b,an:name(m.a),bn:name(m.b),w:m.w,score:m.score})))};
}
// ใช้โดย ball.js: หาห้องแข่งของผู้เล่น
function match(code,id){const c=cups.get(String(code)),m=mine(c,id);if(!m)return null;
  return{key:'cup'+code+'-'+c.rounds.length+'-'+open(c).indexOf(m),
    // sc = [ประตูหัวห้อง, ประตูอีกฝ่าย] ถ้าเสมอให้แข่งใหม่
    end(host,guest,sc){if(sc[0]!==sc[1])win(c,m,sc[0]>sc[1]?host:guest,(host===m.a?sc:[sc[1],sc[0]]).join('-'))}}}
module.exports={api,match};
