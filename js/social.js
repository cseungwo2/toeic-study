// 방명록 + 공부 순위 — Firestore 에 저장해 모든 사람에게 바로 보인다.
// posts: 방명록 글(한마디 또는 퀴즈), study/{uid}: 사람별 공부 시간(초). 설정은 js/config.js
var SOCIAL = (function () {
  "use strict";
  var K_NICK = "toeic-study-nick", K_UID = "toeic-study-uid", K_PEND = "toeic-study-pending";
  var SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
  var db = null, state = FIREBASE_CONFIG ? "loading" : "off";   // off | loading | on | error
  var posts = [], study = [], picked = {}, mode = "today", delAsk = "";
  var nick = "", uid = "", pending = 0, editing = false, onRedraw = function () { };

  try {
    nick = localStorage.getItem(K_NICK) || ""; uid = localStorage.getItem(K_UID) || "";
    pending = +localStorage.getItem(K_PEND) || 0;
  } catch (e) { /* 저장소를 못 쓰면 이번 방문 동안만 기억 */ }
  if (!uid) {
    uid = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    try { localStorage.setItem(K_UID, uid); } catch (e) { }
  }
  // 공부 시간은 닉네임으로 묶는다: 폰과 맥북에서 같은 닉네임을 쓰면 한 줄로 합쳐진다
  function sid() { return "n_" + nick.replace(/[\/.#$\[\]]/g, "_"); }
  function keep() { try { localStorage.setItem(K_PEND, pending); } catch (e) { } }

  // 다른 사람이 쓴 글이 그대로 화면에 들어가므로 반드시 이 함수를 거친다
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function myChara() { return document.documentElement.getAttribute("data-chara") || "chii"; }
  function okChara(c) { return CHARA.list.some(function (x) { return x.id === c; }) ? c : "chii"; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function day(d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function weekDays() {   // 이번 주 월요일부터 오늘까지
    var out = [], d = new Date(), n = (d.getDay() + 6) % 7;
    for (var i = 0; i <= n; i++) { var x = new Date(d); x.setDate(d.getDate() - i); out.push(day(x)); }
    return out;
  }
  function dur(s) {
    s = Math.floor(s);
    if (s < 60) return s + "초";
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return h ? h + "시간 " + m + "분" : m + "분";
  }
  function ago(ts) {
    if (!ts || !ts.toMillis) return "방금";
    var s = (Date.now() - ts.toMillis()) / 1000;
    if (s < 60) return "방금";
    if (s < 3600) return Math.floor(s / 60) + "분 전";
    if (s < 86400) return Math.floor(s / 3600) + "시간 전";
    var d = new Date(ts.toMillis()); return (d.getMonth() + 1) + "월 " + d.getDate() + "일";
  }
  function avatar(c) { return '<span class="pava">' + CHARA.art(okChara(c)) + '</span>'; }

  // ---------- 연결 ----------
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }
  function fail() { state = "error"; drawBook(); drawRank(); }
  function init() {
    if (!FIREBASE_CONFIG) return;
    var ready = window.firebase && firebase.firestore ? Promise.resolve()
      : loadScript(SDK + "firebase-app-compat.js").then(function () { return loadScript(SDK + "firebase-firestore-compat.js"); });
    ready.then(function () {
      if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      db = firebase.firestore(); state = "on";
      db.collection("posts").orderBy("ts", "desc").limit(100).onSnapshot(function (snap) {
        posts = snap.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; }); drawBook();
      }, fail);
      db.collection("study").onSnapshot(function (snap) {
        study = snap.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; }); drawRank();
      }, fail);
      onRedraw(); flush();
    }).catch(fail);
  }

  // ---------- 공부 시간 ----------
  function addFocus(sec) { pending += sec; keep(); if (pending >= 60) flush(); else drawRank(); }
  function flush() {
    if (!db || !nick || pending < 1) return;
    var p = pending, F = firebase.firestore.FieldValue, days = {};
    pending = 0; keep();
    days[day()] = F.increment(p);
    db.collection("study").doc(sid()).set({ nick: nick, chara: myChara(), total: F.increment(p), days: days, updated: F.serverTimestamp() }, { merge: true })
      .catch(function () { pending += p; keep(); });
  }

  // ---------- 화면 틀 ----------
  function statusNote() {
    if (state === "off") return '<p class="empty">아직 연결 전입니다. 연결되면 여기에 모두의 글과 순위가 나타납니다.</p>';
    if (state === "error") return '<p class="empty">연결하지 못했습니다. 잠시 뒤 새로고침해 주세요.</p>';
    if (state === "loading") return '<p class="empty">불러오는 중…</p>';
    return "";
  }
  function nickBox() {
    if (!nick || editing) {
      return '<div class="paper nickbox"><p class="t-h">닉네임을 정해 주세요</p><div class="t-row">' +
        '<input type="text" id="nick-in" maxlength="10" placeholder="10자까지" value="' + esc(nick) + '" aria-label="닉네임">' +
        '<button class="btn pri" id="nick-ok">정하기</button></div><p class="art-err" id="nick-msg"></p></div>';
    }
    return '<p class="whoami">' + avatar(myChara()) + '<b>' + esc(nick) + '</b><button class="link" id="nick-change">닉네임 바꾸기</button></p>';
  }
  function bookHtml() {
    var h = '<h1>방명록</h1>' + nickBox();
    if (nick && !editing && state === "on") {
      h += '<div class="paper composer"><textarea id="book-text" maxlength="400" rows="3" placeholder="한마디 또는 퀴즈 문제" aria-label="내용"></textarea>' +
        '<label class="qtoggle"><input type="checkbox" id="book-quiz"> 퀴즈로 내기</label><div id="quiz-fields" hidden>';
      for (var k = 0; k < 4; k++) {
        h += '<label class="qopt"><input type="radio" name="bq-ans" value="' + k + '" id="bq-r' + k + '" aria-label="보기 ' + "ABCD"[k] + ' 를 정답으로">' +
          '<input type="text" id="bq-' + k + '" maxlength="60" placeholder="보기 ' + "ABCD"[k] + '"></label>';
      }
      h += '<input type="text" id="bq-expl" maxlength="200" placeholder="해설 (안 써도 됩니다)"><p class="sub">정답인 보기 앞의 동그라미를 눌러 주세요.</p></div>' +
        '<div class="btns"><span class="art-err" id="book-msg"></span><button class="btn pri" id="book-send">올리기</button></div></div>';
    }
    return h + '<div id="book-list" class="list"></div>';
  }
  function rankHtml() {
    return '<h1>공부 순위</h1><p class="sub">왼쪽 아래 집중 타이머로 공부한 시간이 쌓입니다.</p>' + nickBox() +
      '<div class="nav rtabs">' + [["today", "오늘"], ["week", "이번 주"], ["total", "누적"]].map(function (m) {
        return '<button data-mode="' + m[0] + '" class="' + (mode === m[0] ? "on" : "") + '">' + m[1] + '</button>';
      }).join("") + '</div><div id="rank-list"></div>';
  }

  // ---------- 목록 그리기 (입력 중인 글이 지워지지 않게 목록만 다시 그린다) ----------
  function drawBook() {
    var el = document.getElementById("book-list");
    if (!el) return;
    if (state !== "on") { el.innerHTML = statusNote(); return; }
    if (!posts.length) { el.innerHTML = '<p class="empty">첫 글을 남겨 보세요.</p>'; return; }
    el.innerHTML = posts.map(function (p) {
      var h = '<div class="item post" data-id="' + esc(p.id) + '"><div class="phead">' + avatar(p.chara) + '<b>' + esc(p.nick) + '</b><span class="sub">' + ago(p.ts) + '</span>' +
        (p.quiz ? '<span class="lbl">퀴즈</span>' : '') + '</div><p class="ptext">' + esc(p.text) + '</p>';
      var q = p.quiz;
      if (q && Array.isArray(q.opts) && q.opts.length >= 2) {
        var a = picked[p.id], shown = a != null;
        h += '<div class="choices">' + q.opts.slice(0, 4).map(function (o, k) {
          var c = "ch";
          if (shown) { if (k === q.ans) c += " ok"; else if (k === a) c += " no"; }
          return '<button class="' + c + '" data-post="' + esc(p.id) + '" data-k="' + k + '"' + (shown ? " disabled" : "") + '><span class="bub">' + "ABCD"[k] + '</span><span>' + esc(o) + '</span></button>';
        }).join("") + '</div>';
        if (shown) h += '<p class="verdict ' + (a === q.ans ? "ok" : "no") + '">' + (a === q.ans ? "정답" : "오답") + (q.expl ? ' · ' + esc(q.expl) : '') + '</p>';
      }
      if (delAsk === p.id) {
        h += '<p class="delask">이 글을 지울까요? <button class="btn" data-del-yes="' + esc(p.id) + '">지우기</button><button class="btn" data-del-no="1">취소</button></p>';
      }
      return h + '</div>';
    }).join("");
  }
  function secs(u) {
    var d = u.days || {};
    if (mode === "today") return +d[day()] || 0;
    if (mode === "week") return weekDays().reduce(function (s, k) { return s + (+d[k] || 0); }, 0);
    return +u.total || 0;
  }
  function drawRank() {
    var el = document.getElementById("rank-list");
    if (!el) return;
    var rows = study.map(function (u) { return { id: u.id, nick: u.nick, chara: u.chara, s: secs(u) }; });
    // 아직 올라가지 않은 내 시간도 바로 보이게 더한다
    var mine = nick ? sid() : uid;
    var me = rows.filter(function (r) { return r.id === mine; })[0];
    if (pending > 0 || state !== "on") {
      if (me) me.s += pending; else if (pending > 0) rows.push({ id: mine, nick: nick || "나", chara: myChara(), s: pending });
    }
    rows = rows.filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; });
    var note = state === "on" ? "" : statusNote();
    if (!rows.length) { el.innerHTML = note || '<p class="empty">아직 기록이 없습니다. 타이머로 첫 기록을 남겨 보세요.</p>'; return; }
    var top = rows[0].s;
    el.innerHTML = '<div class="rows">' + rows.map(function (r, i) {
      return '<div class="row rank' + (r.id === mine ? " me" : "") + '"><span class="who"><span class="rk">' + (i + 1) + '</span>' + avatar(r.chara) + '<b>' + esc(r.nick) + '</b></span>' +
        '<span class="gauge"><i style="width:' + (r.s / top * 100) + '%"></i></span><span class="num">' + dur(r.s) + '</span></div>';
    }).join("") + '</div>' + note;
  }

  // ---------- 동작 연결 ----------
  function send() {
    var msg = document.getElementById("book-msg"), text = document.getElementById("book-text").value.trim();
    var isQuiz = document.getElementById("book-quiz").checked, quiz = null;
    if (!text) { msg.textContent = "내용을 적어 주세요."; return; }
    if (isQuiz) {
      var opts = [0, 1, 2, 3].map(function (k) { return document.getElementById("bq-" + k).value.trim(); });
      var sel = document.querySelector('input[name="bq-ans"]:checked');
      if (opts.some(function (o) { return !o; })) { msg.textContent = "보기 네 개를 모두 채워 주세요."; return; }
      if (!sel) { msg.textContent = "정답인 보기를 골라 주세요."; return; }
      quiz = { opts: opts, ans: +sel.value, expl: document.getElementById("bq-expl").value.trim() };
    }
    var btn = document.getElementById("book-send"); btn.disabled = true; msg.textContent = "";
    db.collection("posts").add({ uid: uid, nick: nick, chara: myChara(), text: text, quiz: quiz, ts: firebase.firestore.FieldValue.serverTimestamp() })
      .then(function () { onRedraw(); }, function () { btn.disabled = false; msg.textContent = "올리지 못했습니다. 다시 눌러 주세요."; });
  }
  function bind(redraw) {
    onRedraw = redraw;
    var ok = document.getElementById("nick-ok");
    if (ok) {
      var save = function () {
        var v = document.getElementById("nick-in").value.trim();
        if (!v) { document.getElementById("nick-msg").textContent = "닉네임을 한 글자 이상 적어 주세요."; return; }
        nick = v.slice(0, 10); editing = false;
        try { localStorage.setItem(K_NICK, nick); } catch (e) { }
        flush(); onRedraw();
      };
      ok.onclick = save;
      document.getElementById("nick-in").onkeydown = function (e) { if (e.key === "Enter") save(); };
    }
    var ch = document.getElementById("nick-change"); if (ch) ch.onclick = function () { editing = true; onRedraw(); };
    var qz = document.getElementById("book-quiz");
    if (qz) qz.onchange = function () { document.getElementById("quiz-fields").hidden = !qz.checked; };
    var sd = document.getElementById("book-send"); if (sd) sd.onclick = send;
    var bl = document.getElementById("book-list");
    if (bl) bl.onclick = function (e) {
      var t = e.target.closest ? e.target : null;
      if (!t) return;
      var yes = t.closest("[data-del-yes]"), no = t.closest("[data-del-no]"), b = t.closest("[data-post]");
      if (yes) {
        var id = yes.dataset.delYes; delAsk = "";
        db.collection("posts").doc(id).delete().catch(function () { drawBook(); });
      } else if (no) { delAsk = ""; drawBook(); }
      else if (b) { picked[b.dataset.post] = +b.dataset.k; drawBook(); }
    };
    // 글을 우클릭(폰은 길게 누르기)하면 지울지 묻는다. 누구나 지울 수 있다.
    if (bl) bl.oncontextmenu = function (e) {
      var post = e.target.closest ? e.target.closest(".post") : null;
      if (!post || state !== "on") return;
      e.preventDefault(); delAsk = post.dataset.id; drawBook();
    };
    document.querySelectorAll("[data-mode]").forEach(function (b) {
      b.onclick = function () {
        mode = b.dataset.mode;
        document.querySelectorAll("[data-mode]").forEach(function (x) { x.classList.toggle("on", x === b); });
        drawRank();
      };
    });
    drawBook(); drawRank();
  }

  document.addEventListener("visibilitychange", function () { if (document.hidden) flush(); });
  init();
  return { bookHtml: bookHtml, rankHtml: rankHtml, bind: bind, addFocus: addFocus, flush: flush };
})();
