diff --git a/squad.js b/squad.js
index c4f183d..a3645a9 100644
--- a/squad.js
+++ b/squad.js
@@ -1,11 +1,11 @@
 // ห้อง 11v11: เครื่องหัวห้องคำนวณเกม เซิร์ฟเวอร์จัดห้องและส่งต่อข้อความ
 const crypto=require('crypto');
 module.exports=(server,userOf)=>{
-  const rooms=new Map(),ORDER=[9,10,7,8,6,5,2,3,1,4],GRACE=60000,fails=new Map();
+  const rooms=new Map(),ORDER=[9,10,7,8,6,5,2,3,1,4],GRACE=60000,fails=new Map(),KP=['#e0202e','#1668e3','#12a150','#f5c400','#f26a1b','#7b3fe4','#ff4d8d','#20242c','#f1f1f1'];
   const send=(s,o)=>{if(!s||s.destroyed||s.writableLength>131072)return;const d=Buffer.from(JSON.stringify(o)),n=d.length;
     s.write(Buffer.concat([n<126?Buffer.from([129,n]):Buffer.from([129,126,n>>8,n&255]),d]))};
   const all=(r,o)=>r.p.forEach(p=>send(p.s,o));
-  const info=r=>r.p.forEach(p=>send(p.s,{room:{code:r.code,you:p.uid,key:p.key,host:r.p[0].uid,on:r.on,len:r.len,pw:!!r.pw,players:r.p.map(q=>({uid:q.uid,name:q.name,slot:q.slot,look:q.look,rd:!!q.rd,a:!!q.away}))}}));
+  const info=r=>r.p.forEach(p=>send(p.s,{room:{code:r.code,you:p.uid,key:p.key,host:r.p[0].uid,on:r.on,len:r.len,pw:!!r.pw,tn:r.tn,tc:r.tc,players:r.p.map(q=>({uid:q.uid,name:q.name,slot:q.slot,look:q.look,rd:!!q.rd,a:!!q.away}))}}));
   const slot=(r,t,gk,me)=>(gk?[0]:ORDER).map(i=>t*11+i).find(n=>!r.p.some(p=>p!==me&&p.slot===n));
   const look=l=>{l=l||{};const c=v=>/^#[0-9a-f]{6}$/i.test(v)?v:'#2a1b10';return{skin:c(l.skin),hc:c(l.hc),boot:c(l.boot),hair:['','buzz','quiff','fringe','bun','afro','beard'].includes(l.hair)?l.hair:'',no:String(Math.min(99,Math.max(1,l.no|0))),face:'0',acc:['0','1','2','3'].includes(l.acc)?l.acc:'0',cel:['r','0','1','2','3'].includes(String(l.cel))?String(l.cel):'r'}};
   const drop=(r,me)=>{clearTimeout(me.t);const host=r.p[0]===me;r.p=r.p.filter(p=>p!==me);
@@ -29,14 +29,16 @@ module.exports=(server,userOf)=>{
           if(r.ban.has(nm))return bye('คุณถูกเตะออกจากห้องนี้');
           if(r.pw&&String(m.pw||'')!==r.pw){fail(nm);return bye('รหัสผ่านห้องไม่ถูกต้อง')}}
         else{if(rooms.size>=20)return bye('ห้องเต็มระบบ');let c;do c=String(1000+crypto.randomInt(9000));while(rooms.has(c));
-          r={code:c,p:[],on:false,n:0,len:5,pw:String(m.pw||'').slice(0,12),ban:new Set()};rooms.set(c,r)}
+          r={code:c,p:[],on:false,n:0,len:5,tn:['RED','BLUE'],tc:['#e0202e','#1668e3'],pw:String(m.pw||'').slice(0,12),ban:new Set()};rooms.set(c,r)}
         const n=slot(r,r.p.filter(p=>p.slot<11).length<=r.p.length/2?0:1,false);
         if(n===undefined||r.p.length>=22)return bye('ห้องเต็มแล้ว');
         me={s,uid:++r.n,key:crypto.randomBytes(8).toString('hex'),name:nm.slice(0,14),uname:nm,slot:n,look:look(m.look),rd:false};r.p.push(me);return info(r)}
       const host=r.p[0]===me;
       if(m.set){const n=slot(r,m.set.team?1:0,!!m.set.gk,me);if(!r.on){if(n!==undefined)me.slot=n;me.look=look(m.set.look);me.rd=false}info(r)}
       else if(m.ready!==undefined&&!r.on){me.rd=!!m.ready;info(r)}
-      else if(m.cfg&&host&&!r.on){if([3,5,10].includes(m.cfg.len))r.len=m.cfg.len;info(r)}
+      else if(m.cfg&&host&&!r.on){if([3,5,10].includes(m.cfg.len))r.len=m.cfg.len;
+        if(Array.isArray(m.cfg.tn)&&Array.isArray(m.cfg.tc))for(let i=0;i<2;i++){const n=String(m.cfg.tn[i]==null?'':m.cfg.tn[i]).replace(/[<>&"']/g,'').trim().slice(0,10),c=m.cfg.tc[i];r.tn[i]=n||['RED','BLUE'][i];if(KP.includes(c))r.tc[i]=c}
+        info(r)}
       else if(m.kick&&host){const t=r.p.find(p=>p.uid===m.kick);if(t&&t!==me){r.ban.add(t.uname);send(t.s,{err:'คุณถูกเตะออกจากห้อง'});t.s&&t.s.end();drop(r,t)}}
       else if(m.sig&&m.sig.d){const t=r.p.find(p=>p.uid===m.sig.to);if(t&&t!==me)send(t.s,{sig:{from:me.uid,d:m.sig.d}})}
       else if(m.mic!==undefined&&Date.now()-(me.mt||0)>150){me.mt=Date.now();all(r,{mic:{u:me.uid,m:m.mic|0}})}
