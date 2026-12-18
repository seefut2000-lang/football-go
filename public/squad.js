// ห้อง 11v11: เครื่องหัวห้องคำนวณเกม เซิร์ฟเวอร์จัดห้องและส่งต่อข้อความ
const crypto=require('crypto');
module.exports=(server,userOf)=>{
  const rooms=new Map(),ORDER=[9,10,7,8,6,5,2,3,1,4];
  const send=(s,o)=>{if(!s||s.destroyed||s.writableLength>131072)return;const d=Buffer.from(JSON.stringify(o)),n=d.length;
    s.write(Buffer.concat([n<126?Buffer.from([129,n]):Buffer.from([129,126,n>>8,n&255]),d]))};
  const all=(r,o)=>r.p.forEach(p=>send(p.s,o));
  const info=r=>r.p.forEach(p=>send(p.s,{room:{code:r.code,you:p.uid,host:r.p[0].uid,on:r.on,players:r.p.map(q=>({uid:q.uid,name:q.name,slot:q.slot,look:q.look}))}}));
  const slot=(r,t,gk,me)=>(gk?[0]:ORDER).map(i=>t*11+i).find(n=>!r.p.some(p=>p!==me&&p.slot===n));
  const look=l=>{l=l||{};const c=v=>/^#[0-9a-f]{6}$/i.test(v)?v:'#2a1b10';return{skin:c(l.skin),hc:c(l.hc),boot:c(l.boot),hair:['','buzz','quiff','fringe','bun','afro','beard'].includes(l.hair)?l.hair:'',no:String(Math.min(99,Math.max(1,l.no|0))),face:'0',acc:['0','1','2','3'].includes(l.acc)?l.acc:'0',cel:['r','0','1','2','3'].includes(String(l.cel))?String(l.cel):'r'}};
  server.on('upgrade',(req,s)=>{
    if(req.url!=='/squad')return;const key=req.headers['sec-websocket-key'];if(!key)return s.destroy();
    s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
    s.setNoDelay(true);s.setTimeout(120000,()=>s.destroy());s.on('error',()=>{});
    let buf=Buffer.alloc(0),user=null,r=null,me=null,chat=0;
    function msg(m){
      if(!me){user=userOf(m.token);if(!user)return s.destroy();
        if(m.code){r=rooms.get(String(m.code));if(!r){send(s,{err:'ไม่พบห้องนี้'});return s.end()}}
        else{if(rooms.size>=20){send(s,{err:'ห้องเต็มระบบ'});return s.end()}let c;do c=String(1000+crypto.randomInt(9000));while(rooms.has(c));r={code:c,p:[],on:false,n:0};rooms.set(c,r)}
        const n=slot(r,r.p.filter(p=>p.slot<11).length<=r.p.length/2?0:1,false);
        if(n===undefined||r.p.length>=22){send(s,{err:'ห้องเต็มแล้ว'});return s.end()}
        me={s,uid:++r.n,name:String(user.name).slice(0,14),slot:n,look:look(m.look)};r.p.push(me);return info(r)}
      const host=r.p[0]===me;
      if(m.set){const n=slot(r,m.set.team?1:0,!!m.set.gk,me);if(!r.on){if(n!==undefined)me.slot=n;me.look=look(m.set.look)}info(r)}
      else if(m.say!==undefined&&Date.now()-(me.say||0)>900){me.say=Date.now();all(r,{say:{u:me.uid,i:m.say|0}})}
      else if(m.sig&&m.sig.d){const t=r.p.find(p=>p.uid===m.sig.to);if(t&&t!==me)send(t.s,{sig:{from:me.uid,d:m.sig.d}})}
      else if(m.mic!==undefined&&Date.now()-(me.mt||0)>150){me.mt=Date.now();all(r,{mic:{u:me.uid,m:m.mic|0}})}
      else if(m.end&&host){r.on=false;all(r,{end:m.end});info(r)}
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
    s.on('close',()=>{if(!me)return;const host=r.p[0]===me;r.p=r.p.filter(p=>p!==me);
      if(host){r.p.forEach(p=>{send(p.s,{err:'หัวห้องออกแล้ว ห้องปิด'});p.s.end()});rooms.delete(r.code)}else if(r.p.length)info(r)});
  });
};
