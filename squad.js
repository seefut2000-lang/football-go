// ห้อง 11v11: เครื่องหัวห้องคำนวณเกม เซิร์ฟเวอร์จัดห้องและส่งต่อข้อความ
const crypto=require('crypto');
module.exports=(server,userOf)=>{
  const rooms=new Map(),ORDER=[9,10,7,8,6,5,2,3,1,4],GRACE=60000,fails=new Map(),KP=['#e0202e','#1668e3','#12a150','#f5c400','#f26a1b','#7b3fe4','#ff4d8d','#20242c','#f1f1f1'];
  const send=(s,o)=>{if(!s||s.destroyed||s.writableLength>131072)return;const d=Buffer.from(JSON.stringify(o)),n=d.length;
    s.write(Buffer.concat([n<126?Buffer.from([129,n]):Buffer.from([129,126,n>>8,n&255]),d]))};
  const all=(r,o)=>r.p.forEach(p=>send(p.s,o));
  const info=r=>r.p.forEach(p=>send(p.s,{room:{code:r.code,you:p.uid,key:p.key,host:r.p[0].uid,on:r.on,len:r.len,pw:!!r.pw,tn:r.tn,tc:r.tc,players:r.p.map(q=>({uid:q.uid,name:q.name,slot:q.slot,look:q.look,rd:!!q.rd,a:!!q.away}))}}));
  const slot=(r,t,gk,me)=>(gk?[0]:ORDER).map(i=>t*11+i).find(n=>!r.p.some(p=>p!==me&&p.slot===n));
  const look=l=>{l=l||{};const c=v=>/^#[0-9a-f]{6}$/i.test(v)?v:'#2a1b10';return{skin:c(l.skin),hc:c(l.hc),boot:c(l.boot),hair:['','buzz','quiff','fringe','bun','afro','beard'].includes(l.hair)?l.hair:'',no:String(Math.min(99,Math.max(1,l.no|0))),face:'0',acc:['0','1','2','3'].includes(l.acc)?l.acc:'0',cel:['r','0','1','2','3'].includes(String(l.cel))?String(l.cel):'r'}};
  const drop=(r,me)=>{clearTimeout(me.t);const host=r.p[0]===me;r.p=r.p.filter(p=>p!==me);
    if(host){r.p.forEach(p=>{send(p.s,{err:'หัวห้องออกแล้ว ห้องปิด'});p.s&&p.s.end()});rooms.delete(r.code)}else if(r.p.length)info(r);else rooms.delete(r.code)};
  const tooMany=n=>{const f=fails.get(n)||{c:0,t:Date.now()};if(Date.now()-f.t>60000){f.c=0;f.t=Date.now()}fails.set(n,f);return f.c>=8};
  const fail=n=>{const f=fails.get(n);if(f)f.c++};
  server.on('upgrade',(req,s)=>{
    if(req.url!=='/squad')return;const key=req.headers['sec-websocket-key'];if(!key)return s.destroy();
    s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
    s.setNoDelay(true);s.setTimeout(120000,()=>s.destroy());s.on('error',()=>{});
    let buf=Buffer.alloc(0),user=null,r=null,me=null,chat=0;
    const bye=t=>{send(s,{err:t});s.end()};
    function msg(m){
      if(m.p)return;
      if(!me){user=userOf(m.token);if(!user)return s.destroy();const nm=String(user.name);
        if(m.rejoin){r=rooms.get(String(m.code));const p=r&&r.p.find(q=>q.uid===m.rejoin.uid&&q.key===m.rejoin.key);
          if(!p)return bye('เชื่อมต่อใหม่ไม่ได้ ห้องอาจปิดไปแล้ว');
          clearTimeout(p.t);if(p.s&&p.s!==s)p.s.destroy();p.s=s;p.away=false;me=p;return info(r)}
        if(m.code){if(tooMany(nm))return bye('ลองรหัสผิดบ่อยเกินไป รอสักครู่');r=rooms.get(String(m.code));
          if(!r){fail(nm);return bye('ไม่พบห้องนี้')}
          if(r.ban.has(nm))return bye('คุณถูกเตะออกจากห้องนี้');
          if(r.pw&&String(m.pw||'')!==r.pw){fail(nm);return bye('รหัสผ่านห้องไม่ถูกต้อง')}}
        else{if(rooms.size>=20)return bye('ห้องเต็มระบบ');let c;do c=String(1000+crypto.randomInt(9000));while(rooms.has(c));
          r={code:c,p:[],on:false,n:0,len:5,tn:['RED','BLUE'],tc:['#e0202e','#1668e3'],pw:String(m.pw||'').slice(0,12),ban:new Set()};rooms.set(c,r)}
        const n=slot(r,r.p.filter(p=>p.slot<11).length<=r.p.length/2?0:1,false);
        if(n===undefined||r.p.length>=22)return bye('ห้องเต็มแล้ว');
        me={s,uid:++r.n,key:crypto.randomBytes(8).toString('hex'),name:nm.slice(0,14),uname:nm,slot:n,look:look(m.look),rd:false};r.p.push(me);return info(r)}
      const host=r.p[0]===me;
      if(m.set){const n=slot(r,m.set.team?1:0,!!m.set.gk,me);if(!r.on){if(n!==undefined)me.slot=n;me.look=look(m.set.look);me.rd=false}info(r)}
      else if(m.ready!==undefined&&!r.on){me.rd=!!m.ready;info(r)}
      else if(m.cfg&&host&&!r.on){if([3,5,10].includes(m.cfg.len))r.len=m.cfg.len;
        if(Array.isArray(m.cfg.tn)&&Array.isArray(m.cfg.tc))for(let i=0;i<2;i++){const n=String(m.cfg.tn[i]==null?'':m.cfg.tn[i]).replace(/[<>&"']/g,'').trim().slice(0,10),c=m.cfg.tc[i];r.tn[i]=n||['RED','BLUE'][i];if(KP.includes(c))r.tc[i]=c}
        info(r)}
      else if(m.kick&&host){const t=r.p.find(p=>p.uid===m.kick);if(t&&t!==me){r.ban.add(t.uname);send(t.s,{err:'คุณถูกเตะออกจากห้อง'});t.s&&t.s.end();drop(r,t)}}
      else if(m.sig&&m.sig.d){const t=r.p.find(p=>p.uid===m.sig.to);if(t&&t!==me)send(t.s,{sig:{from:me.uid,d:m.sig.d}})}
      else if(m.mic!==undefined&&Date.now()-(me.mt||0)>150){me.mt=Date.now();all(r,{mic:{u:me.uid,m:m.mic|0}})}
      else if(m.say!==undefined&&Date.now()-(me.say||0)>900){me.say=Date.now();all(r,{say:{u:me.uid,i:m.say|0}})}
      else if(m.end&&host){r.on=false;r.p.forEach(p=>p.rd=false);all(r,{end:m.end});info(r)}
      else if(m.start&&host){r.on=true;all(r,{go:1});info(r)}
      else if(m.in&&!host)send(r.p[0].s,{in:m.in,from:me.uid});
      else if(m.k==='s'&&host)r.p.slice(1).forEach(p=>send(p.s,m));
      else if(m.chat&&Date.now()-chat>800){chat=Date.now();all(r,{chat:me.name+': '+String(m.chat).slice(0,100)})}
    }
    s.on('data',d=>{buf=Buffer.concat([buf,d]);
      while(buf.length>=6){let n=buf[1]&127,o=2;if(n===126){if(buf.length<8)return;n=buf.readUInt16BE(2);o=4}
        if(n>16384||n===127||!(buf[1]&128))return s.destroy();if(buf.length<o+4+n)return;
        const op=buf[0]&15,k=buf.subarray(o,o+4),b=Buffer.from(buf.subarray(o+4,o+4+n));for(let i=0;i<n;i++)b[i]^=k[i&3];buf=buf.subarray(o+4+n);
        if(op===8)return s.end();if(op===1){try{msg(JSON.parse(b))}catch{return s.destroy()}}}});
    s.on('close',()=>{if(!me||me.s!==s||!r.p.includes(me))return;
      me.away=true;me.t=setTimeout(()=>drop(r,me),GRACE);info(r)});
  });
};
