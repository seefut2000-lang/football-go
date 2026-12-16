// เสียงสังเคราะห์ระดับอาร์เคด + สั่น + ปุ่ม 3D Glass เปิด/ปิดเสียง ใช้ร่วมกันทุกเกม (ไม่ต้องมีไฟล์เสียง)
var FX = (function () {
  var c, mg, comp, on = 1;
  try { on = localStorage.getItem("mute") ? 0 : 1; } catch (e) {}

  function ctx() {
    if (!c) {
      try {
        c = new (window.AudioContext || window.webkitAudioContext)();
        mg = c.createGain();
        mg.gain.value = 0.62;
        if (c.createDynamicsCompressor) {
          comp = c.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.knee.value = 18;
          comp.ratio.value = 6;
          comp.attack.value = 0.004;
          comp.release.value = 0.18;
          mg.connect(comp);
          comp.connect(c.destination);
        } else {
          mg.connect(c.destination);
        }
      } catch (e) {}
    }
    if (c && c.state === "suspended") c.resume();
    return c;
  }

  function tone(f, d, t, v, s, fEnd) {
    var a = ctx();
    if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), n = a.currentTime + (s || 0);
    o.type = t || "sine";
    o.frequency.setValueAtTime(f, n);
    o.frequency.exponentialRampToValueAtTime(Math.max(32, fEnd || f * 0.42), n + d);
    g.gain.setValueAtTime(0.001, n);
    g.gain.linearRampToValueAtTime(v || 0.3, n + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, n + d);
    o.connect(g);
    g.connect(mg);
    o.start(n);
    o.stop(n + d + 0.02);
  }

  function noise(d, v, fq, type, s) {
    var a = ctx();
    if (!a) return;
    var n = a.currentTime + (s || 0);
    var len = Math.max(1, (a.sampleRate * d) | 0);
    var b = a.createBuffer(1, len, a.sampleRate), k = b.getChannelData(0);
    for (var i = 0; i < k.length; i++) {
      var env = Math.pow(1 - i / k.length, 1.35);
      k[i] = (Math.random() * 2 - 1) * env;
    }
    var o = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    o.buffer = b;
    f.type = type || "bandpass";
    f.frequency.setValueAtTime(fq || 1500, n);
    f.Q.value = 1.4;
    g.gain.setValueAtTime(0.001, n);
    g.gain.linearRampToValueAtTime(v || 0.3, n + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, n + d);
    o.connect(f);
    f.connect(g);
    g.connect(mg);
    o.start(n);
  }

  var P = {
    // ลูกเตะ: ซับเบสกระแทก + เสียงหนังลูกบอล + เสียงหวดอากาศเมื่อยิงแรง (s > 6)
    kick: function (s) {
      var p = Math.min(18, Math.max(0, s || 0));
      tone(195 + p * 7, 0.18, "sine", 0.65, 0, 42);
      tone(110 + p * 4, 0.12, "triangle", 0.28, 0, 48);
      noise(0.075, 0.32, 950 + p * 45, "bandpass");
      if (p > 6) noise(0.16, 0.22, 2200, "highpass", 0.02);
    },
    // โหม่งบอล: เสียงเด้งแน่นมีมิติ
    head: function (s) {
      var p = Math.min(15, Math.max(0, s || 0));
      tone(265 + p * 5, 0.13, "triangle", 0.45, 0, 95);
      tone(150, 0.09, "sine", 0.3, 0, 65);
      noise(0.055, 0.2, 2500, "bandpass");
    },
    // ชนเสา/คาน: เสียงเหล็กกังวาน 3 ชั้น
    post: function () {
      tone(1180, 0.62, "sine", 0.26, 0, 1140);
      tone(1790, 0.48, "sine", 0.14, 0, 1740);
      tone(2640, 0.25, "triangle", 0.08, 0, 2580);
      noise(0.04, 0.22, 3200, "highpass");
    },
    // ลงพื้นสนาม
    land: function () {
      tone(95, 0.09, "sine", 0.22, 0, 38);
      noise(0.08, 0.15, 340, "lowpass");
    },
    // ยิงเข้าประตู: เสียงเฮกระหึ่ม + แตรฉลองแชมป์ 4 โน้ตคู่ประสาน
    goal: function () {
      noise(1.55, 0.34, 780, "bandpass", 0);
      noise(1.2, 0.2, 1850, "bandpass", 0.08);
      var notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (f, i) {
        var t = i * 0.095;
        tone(f, 0.52, "triangle", 0.24, t, f * 0.98);
        tone(f * 0.5, 0.52, "sine", 0.16, t, f * 0.49);
      });
    },
    // ผู้รักษาประตูเซฟ: เสียงถุงมือปัด + พลังป้องกัน
    save: function () {
      tone(320, 0.2, "sawtooth", 0.15, 0, 110);
      tone(540, 0.14, "sine", 0.18, 0.02, 240);
      noise(0.13, 0.26, 680, "bandpass");
    },
    // คลิกปุ่ม UI คมชัด
    click: function () {
      tone(820, 0.045, "sine", 0.11, 0, 420);
      noise(0.02, 0.06, 3000, "highpass");
    },
    // พลิกการ์ด / เปลี่ยนหน้า
    flip: function () {
      tone(460, 0.08, "triangle", 0.15, 0, 740);
      noise(0.05, 0.08, 1900, "bandpass");
    },
    // สำเร็จ / เลือกตัวละคร
    ok: function () {
      tone(660, 0.12, "triangle", 0.22, 0, 650);
      tone(990, 0.22, "triangle", 0.24, 0.085, 980);
    },
    // แจ้งเตือน / ไม่ผ่าน
    no: function () {
      tone(210, 0.14, "sawtooth", 0.14, 0, 160);
      tone(165, 0.22, "sawtooth", 0.14, 0.11, 110);
    },
    // เสียงนกหวีดกรรมการ (เผื่อเรียกใช้ตอนเริ่ม/จบเกม)
    whistle: function () {
      tone(2850, 0.38, "sine", 0.16, 0, 2780);
      tone(2920, 0.38, "triangle", 0.1, 0, 2840);
    }
  };

  // ปุ่มลำโพง 3D Glassmorphism มุมขวาบน
  var ICON_ON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none">' +
    '<defs><linearGradient id="fx_sp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ee7b7"/><stop offset="1" stop-color="#10b981"/></linearGradient></defs>' +
    '<path d="M4 9.5h3.8L13 5v14l-5.2-4.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" fill="url(#fx_sp)"/>' +
    '<path d="M16.2 8.8a4.5 4.5 0 0 1 0 6.4M18.8 6.2a8.2 8.2 0 0 1 0 11.6" stroke="#a7f3d0" stroke-width="2.1" stroke-linecap="round"/>' +
  '</svg>';

  var ICON_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none">' +
    '<path d="M4 9.5h3.8L13 5v14l-5.2-4.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" fill="#94a3b8"/>' +
    '<path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="#f87171" stroke-width="2.2" stroke-linecap="round"/>' +
  '</svg>';

  addEventListener("pointerdown", ctx);
  addEventListener("keydown", ctx);
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("button,a.gm") && !e.target.closest("#pad,#mute")) {
      FX.play("click");
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    var m = document.createElement("span");
    m.id = "mute";
    m.setAttribute("role", "button");
    m.setAttribute("aria-label", "เปิด/ปิดเสียง");
    function paint() {
      m.innerHTML = on ? ICON_ON : ICON_OFF;
      m.style.cssText =
        "position:fixed;top:8px;right:8px;z-index:20;width:38px;height:38px;border-radius:50%;" +
        "display:grid;place-items:center;cursor:pointer;user-select:none;transition:transform .12s ease,box-shadow .2s ease;" +
        "backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);" +
        (on
          ? "background:linear-gradient(145deg,rgba(16,185,129,.28),rgba(6,78,59,.62));border:1px solid rgba(110,231,183,.45);box-shadow:0 4px 14px rgba(16,185,129,.28),inset 0 1px 1px rgba(255,255,255,.35);"
          : "background:linear-gradient(145deg,rgba(30,41,59,.65),rgba(15,23,42,.82));border:1px solid rgba(248,113,113,.35);box-shadow:0 4px 12px rgba(0,0,0,.4),inset 0 1px 1px rgba(255,255,255,.15);");
    }
    paint();
    m.onpointerdown = function () { m.style.transform = "scale(0.9)"; };
    m.onpointerup = m.onpointerleave = function () { m.style.transform = "scale(1)"; };
    m.onclick = function () {
      on = on ? 0 : 1;
      paint();
      if (on) { ctx(); FX.play("click"); }
      try { on ? localStorage.removeItem("mute") : localStorage.setItem("mute", "1"); } catch (e) {}
    };
    document.body.appendChild(m);
  });

  return {
    play: function (n, s) {
      if (on && P[n]) try { P[n](s || 0); } catch (e) {}
    },
    haptic: function (p) {
      if (on && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {}
    }
  };
})();
