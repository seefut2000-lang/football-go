(function(){
var d=document,ev=null;
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(function(){});
var land=d.getElementById('land');
if(land)land.onclick=function(){
  var m=d.getElementById('lmsg'),r=d.documentElement,fail=function(){m.textContent='เครื่องนี้ล็อกจอให้อัตโนมัติไม่ได้ กรุณาเปิด "หมุนอัตโนมัติ" แล้วตะแคงมือถือ'};
  if(!r.requestFullscreen||!screen.orientation||!screen.orientation.lock)return fail();
  r.requestFullscreen().then(function(){return screen.orientation.lock('landscape')}).catch(fail)};
var card=d.querySelector('#ov .cd');
if(!card||matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
var b=d.createElement('button'),p=d.createElement('p');b.id='inst';b.textContent='📲 ติดตั้งลงเครื่อง';card.appendChild(b);card.appendChild(p);
addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e});
addEventListener('appinstalled',function(){b.style.display='none';p.textContent='ติดตั้งแล้ว ดูไอคอนที่หน้าจอหลัก'});
b.onclick=function(){
  if(ev){ev.prompt();ev=null;return}
  var ua=navigator.userAgent;
  p.textContent=/Line\/|FBAN|FBAV|Instagram|; wv\)/.test(ua)?'ตอนนี้เปิดผ่านเบราว์เซอร์ในแอปอื่น ให้คัดลอกลิงก์ไปเปิดใน Chrome หรือ Safari แล้วกดอีกครั้ง':
   /iPhone|iPad/.test(ua)?'เปิดใน Safari กดปุ่มแชร์ แล้วเลือก "เพิ่มไปยังหน้าจอโฮม"':'กดเมนู ⋮ ของ Chrome แล้วเลือก "ติดตั้งแอป" หรือ "เพิ่มลงในหน้าจอหลัก"'};
})();
