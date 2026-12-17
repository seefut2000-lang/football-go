// ตัวส่งต่อข้อความแบบเรียลไทม์ (WebSocket) สำหรับเตะบอลหัวโต: เครื่องหัวห้องคำนวณเกม เซิร์ฟเวอร์แค่ส่งต่อ
const crypto=require('crypto');
module.exports=(server,userOf,cup)=>{
  const rooms=new Map();
  const send=(s,o)=>{if(!s||s.destroyed||s.writableLength>65536)return;const d=Buffer.from(JSON.stringify(o)),n=d.length;
    s.write(Buffer.concat([n<126?Buffer.from([129,n]):Buffer.from([129,126,n>>8,n&255]),d]))};
  server.on('upgrade',(req,s)=>{
    const key=req.headers['sec-websocket-key'];
    if(req.url==='/squad')return;
    if(req.url!=='/ball'||!key)return s.destroy();
    s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+
      crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
    s.setNoDelay(true);s.setTimeout(120000,()=>s.destroy());s.on('error',()=>{});
    let buf=Buffer.alloc(0),user=null,code=null,side=0;
    function msg(m){
      const r=rooms.get(code);
      if(!user){user=userOf(m.token);if(!user)return s.destroy();
        if(m.cup){const x=cup.match(m.cup,user.id);if(!x){send(s,{err:'ไม่มีแมตช์ที่รอแข่ง กลับไปดูสายทัวร์'});return s.end()}
          code=x.key;const j=rooms.get(code);
          if(j&&!j[1]&&j[0].id!==user.id){side=1;j.x=x;j[1]={s,name:user.name,id:user.id};j.forEach((p,i)=>send(p.s,{start:i,names:[j[0].name,j[1].name]}))}
          else if(!j){rooms.set(code,[{s,name:user.name,id:user.id,g:'cup'}])}
          else{send(s,{err:'แมตช์นี้มีคนอยู่ครบแล้ว'});code=null;return s.end()}
        }else if(m.join){const j=rooms.get(String(m.join));
          if(!j||j[1]||j[0].g!==String(m.g||'')){send(s,{err:j&&j[1]?'ห้องเต็มแล้ว':'ไม่พบห้องนี้'});return s.end()}
          code=String(m.join);side=1;j[1]={s,name:user.name};
          j.forEach((p,i)=>send(p.s,{start:i,names:[j[0].name,j[1].name]}));
        }else{if(rooms.size>100)return s.destroy();do code=String(1000+crypto.randomInt(9000));while(rooms.has(code));rooms.set(code,[{s,name:user.name,g:String(m.g||'')}]);send(s,{code})}
      }else if(m.ping)return;
      else if(r&&r[1-side]){if(r.x&&side===0&&m.k==='s'&&m.m==='end'&&Array.isArray(m.g))r.x.end(r[0].id,r[1].id,m.g);send(r[1-side].s,m)}
    }
    s.on('data',d=>{
      buf=Buffer.concat([buf,d]);
      while(buf.length>=6){
        let n=buf[1]&127,o=2;if(n===126){if(buf.length<8)return;n=buf.readUInt16BE(2);o=4}
        if(n>4096||n===127||!(buf[1]&128))return s.destroy();
        if(buf.length<o+4+n)return;
        const op=buf[0]&15,mask=buf.subarray(o,o+4),body=Buffer.from(buf.subarray(o+4,o+4+n));
        for(let i=0;i<n;i++)body[i]^=mask[i&3];
        buf=buf.subarray(o+4+n);
        if(op===8)return s.end();
        if(op===1){try{msg(JSON.parse(body))}catch{return s.destroy()}}
      }
    });
    s.on('close',()=>{const r=rooms.get(code);if(!r||!r[side]||r[side].s!==s)return;rooms.delete(code);if(r[1-side]){send(r[1-side].s,{left:1});r[1-side].s.end()}});
  });
};
