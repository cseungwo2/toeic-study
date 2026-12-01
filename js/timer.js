// 집중 타이머 — 화면 왼쪽 아래 캐릭터. 누르면 시간을 고르고, 캐릭터 둘레의 원이 줄어든다.
var TIMER = (function () {
  "use strict";
  var KEY = "toeic-study-focus";
  var R = 46, C = 2 * Math.PI * R;
  var el, chara = "chii";
  var total = 0, left = 0, endAt = 0, timer = 0, state = "idle";   // idle | run | pause | done
  var open = false, log = load();

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(log)); } catch (e) { /* 기록만 못 남김 */ } }
  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function addFocus(sec) { log[today()] = (log[today()] || 0) + sec; save(); if (window.SOCIAL) SOCIAL.addFocus(sec); }
  function sync() { if (window.SOCIAL) SOCIAL.flush(); }
  function fmt(s) { s = Math.max(0, Math.ceil(s)); var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; }

  function chime() {
    try {
      var A = window.AudioContext || window.webkitAudioContext, ctx = new A();
      [523, 659, 784, 1047].forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.16;
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.45);
      });
    } catch (e) { /* 소리 없이 진행 */ }
  }

  function start(min) {
    total = left = Math.round(min * 60);
    endAt = Date.now() + left * 1000; state = "run"; open = false;
    clearInterval(timer); timer = setInterval(tick, 500); draw();
  }
  function tick() {
    var now = (endAt - Date.now()) / 1000, passed = left - now;
    if (passed >= 1) { addFocus(Math.floor(passed)); left -= Math.floor(passed); }
    if (now <= 0) { clearInterval(timer); left = 0; state = "done"; open = false; chime(); sync(); draw(); return; }
    update();
  }
  function pause() { clearInterval(timer); state = "pause"; sync(); draw(); }
  function resume() { endAt = Date.now() + left * 1000; state = "run"; timer = setInterval(tick, 500); draw(); }
  function stop() { clearInterval(timer); state = "idle"; total = left = 0; open = false; sync(); draw(); }

  function update() {
    var t = el.querySelector(".t-time"), ring = el.querySelector(".t-live");
    if (t) t.textContent = fmt(left);
    if (ring) ring.style.strokeDashoffset = (C * (1 - left / total)).toFixed(1);
    var orb = el.querySelector(".t-orb");
    if (orb) orb.style.setProperty("--a", (360 * (1 - left / total)).toFixed(1) + "deg");
    el.classList.toggle("late", total > 0 && left / total <= 0.1);
  }
  function draw() {
    var mood = state === "done" ? "happy" : "idle";
    var motion = { run: "running", pause: "waiting", done: "jumping" }[state] || "idle";
    var mins = Math.floor((log[today()] || 0) / 60);
    var h = '<button class="t-pet" id="t-pet" aria-label="집중 타이머" aria-expanded="' + open + '">' +
      '<svg class="t-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="' + R + '"/>' +
      '<circle class="t-live" cx="50" cy="50" r="' + R + '" stroke-dasharray="' + C.toFixed(1) + '" transform="rotate(-90 50 50)"/></svg>' +
      (state === "run" || state === "pause" ? '<span class="t-orb"><img src="images/pets/siren/idle.webp" alt=""></span>' : '') +
      '<span class="t-ch" data-gaze>' + CHARA.art(chara, { mood: mood, motion: motion }) + '</span></button>';
    if (state === "run" || state === "pause") h += '<div class="t-time">' + fmt(left) + '</div>';
    else if (state === "done") h += '<div class="t-time done">' + Math.round(total / 60) + '분 집중 끝!</div>';
    else h += '<div class="t-time hint">집중 타이머</div>';
    if (open) {
      h += '<div class="t-pop" role="dialog" aria-label="집중 타이머 설정">';
      if (state === "run" || state === "pause") {
        h += '<p class="t-h">' + (state === "run" ? "집중하는 중" : "잠깐 쉬는 중") + '</p><div class="t-row">' +
          '<button class="btn pri" id="t-toggle">' + (state === "run" ? "일시정지" : "계속하기") + '</button><button class="btn" id="t-stop">해제</button></div>';
      } else {
        h += '<p class="t-h">몇 분 집중할까요?</p><div class="t-row">' +
          [15, 30, 60].map(function (m) { return '<button class="btn" data-min="' + m + '">' + m + '분</button>'; }).join("") + '</div>' +
          '<div class="t-row"><input type="number" id="t-custom" min="1" max="180" value="25" aria-label="직접 입력 (분)"><span>분</span>' +
          '<button class="btn pri" id="t-go">시작</button></div>';
      }
      h += '<p class="t-log">오늘 집중 <b>' + mins + '분</b></p></div>';
    }
    el.className = state + (open ? " open" : "");
    el.innerHTML = h;
    el.querySelector(".t-live").style.strokeDashoffset = total ? (C * (1 - left / total)).toFixed(1) : C.toFixed(1);
    el.classList.toggle("late", state !== "done" && total > 0 && left / total <= 0.1);
    var orb0 = el.querySelector(".t-orb");
    if (orb0) orb0.style.setProperty("--a", (360 * (1 - left / total)).toFixed(1) + "deg");

    document.getElementById("t-pet").onclick = function () {
      if (state === "done") { state = "idle"; total = left = 0; }
      open = !open; draw();
    };
    el.querySelectorAll("[data-min]").forEach(function (b) { b.onclick = function () { start(+b.dataset.min); }; });
    var go = document.getElementById("t-go");
    if (go) go.onclick = function () {
      var v = Math.round(+document.getElementById("t-custom").value);
      if (v >= 1 && v <= 180) start(v); else document.getElementById("t-custom").focus();
    };
    var tg = document.getElementById("t-toggle"); if (tg) tg.onclick = function () { if (state === "run") pause(); else resume(); };
    var sp = document.getElementById("t-stop"); if (sp) sp.onclick = stop;
  }
  function init() {
    el = document.createElement("div"); el.id = "timer";
    document.body.appendChild(el);
    // 안쪽을 누르면 다시 그리면서 눌린 요소가 사라지므로, 바깥 클릭 판정은 전파를 막아서 한다
    el.addEventListener("click", function (e) { e.stopPropagation(); });
    document.addEventListener("click", function () { if (open) { open = false; draw(); } });
    draw();
  }
  function setChara(id) { chara = id; if (el) draw(); }
  init();
  return { setChara: setChara };
})();
