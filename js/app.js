// 토익 Part 5 퀴즈 CBT — 홈 · 풀이 · 결과 · 오답노트 · 정리 노트
(function () {
  "use strict";
  var KEY = "toeic-study-v2";
  var LET = ["A", "B", "C", "D"];
  var app = document.getElementById("app");
  var prog = load();      // { 문제id: { n: 푼 횟수, ok: 마지막에 맞혔는지 } }
  var S = null;           // 진행 중인 풀이
  var view = "home";
  var pref = { mode: "study", shuffle: false };

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* 저장 못 해도 풀이는 계속 */ }
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function blank(s) { return s.replace("-------", '<span class="blank"></span>'); }
  function keyHtml(t) { return t.replace(/\(([^)]+)\)/, "<em>($1)</em>"); }

  // 해설에 보기 뜻이 없으면 보기 풀이 사전(G)에서 찾아 붙인다
  function glossLine(x) {
    if (x[2].indexOf("보기 뜻") >= 0) return "";
    var a = x[1].filter(function (o) { return G[o.toLowerCase()]; }).map(function (o) { return o + " " + G[o.toLowerCase()]; });
    return a.length ? "<br><b>보기 뜻</b> " + a.join(" / ") : "";
  }
  // 참고 표(R)를 문제 옆에 띄울 HTML로
  function refHtml(key) {
    var r = R[key];
    if (!r) return "";
    return '<aside class="paper ref"><span class="lbl">' + r.h + '</span>' + (r.n ? '<p class="sub">' + r.n + '</p>' : '') + '<table>' +
      r.rows.map(function (row) { return '<tr>' + row.map(function (c) { return '<td>' + c + '</td>'; }).join("") + '</tr>'; }).join("") + '</table></aside>';
  }

  // 문제 은행을 한 줄로 편다: 항목마다 데일리 퀴즈 1개 + 토익형 예문
  var ALL = [];
  D.forEach(function (d, i) {
    if (d.q) ALL.push({ id: i + "q", quiz: true, cat: d.c, text: d.q, o: d.o, expl: d.e, key: d.t, part: P[i] });
    d.x.forEach(function (x, k) {
      ALL.push({ id: i + "x" + k, quiz: false, cat: d.c, text: x[0], o: x[1], expl: x[2] + glossLine(x), key: d.t, part: P[i], ref: d.r });
    });
  });
  var CATS = [];
  ALL.forEach(function (q) { if (CATS.indexOf(q.cat) < 0) CATS.push(q.cat); });

  function wrongList() { return ALL.filter(function (q) { return prog[q.id] && !prog[q.id].ok; }); }
  function count(list) {
    var ok = 0, no = 0;
    list.forEach(function (q) { var p = prog[q.id]; if (p) { if (p.ok) ok++; else no++; } });
    return { ok: ok, no: no, n: list.length };
  }

  // ---------- 공통 틀 ----------
  function shell(body) {
    var w = wrongList().length;
    document.getElementById("deco").classList.toggle("solving", view === "solve");
    app.innerHTML =
      '<div class="top"><div class="pick" role="group" aria-label="캐릭터 테마">' +
      CHARA.list.map(function (c) {
        return '<button data-chara="' + c.id + '" title="' + c.name + '" aria-label="' + c.name + ' 테마" aria-pressed="' + (c.id === theme) + '">' + CHARA.art(c.id) + '</button>';
      }).join("") + '<button class="pick-add" id="art-btn" title="내 그림 넣기" aria-label="내 그림 넣기" aria-expanded="' + artOpen + '">＋</button></div>' +
      (artOpen ? artBox() : "") + '<div class="nav">' +
      '<button data-nav="home" class="' + (view === "home" || view === "solve" || view === "result" ? "on" : "") + '">문제 풀기</button>' +
      '<button data-nav="wrong" class="' + (view === "wrong" ? "on" : "") + '">오답노트<span class="cnt">' + w + '</span></button>' +
      '<button data-nav="notes" class="' + (view === "notes" ? "on" : "") + '">정리 노트</button>' +
      '<button data-nav="words" class="' + (view === "words" ? "on" : "") + '">단어 암기</button>' +
      '<button data-nav="book" class="' + (view === "book" ? "on" : "") + '">방명록</button>' +
      '<button data-nav="rank" class="' + (view === "rank" ? "on" : "") + '">공부 순위</button>' +
      '</div></div>' + body;
    app.querySelectorAll("[data-nav]").forEach(function (b) {
      b.onclick = function () { go(b.dataset.nav); };
    });
    app.querySelectorAll("[data-chara]").forEach(function (b) {
      b.onclick = function () {
        setTheme(b.dataset.chara);
        rerender();
      };
    });
    document.getElementById("art-btn").onclick = function () { artOpen = !artOpen; artMsg = ""; rerender(); };
    app.querySelectorAll("[data-slot]").forEach(function (inp) {
      inp.onchange = function () {
        if (!inp.files[0]) return;
        ART.put(theme + ":" + inp.dataset.slot, inp.files[0]).then(function () { artMsg = ""; refreshArt(); },
          function (err) { artMsg = err.message || "그림을 저장하지 못했습니다. 다른 파일로 다시 해 보세요."; rerender(); });
      };
    });
    app.querySelectorAll("[data-del]").forEach(function (b) {
      b.onclick = function () { ART.del(theme + ":" + b.dataset.del).then(refreshArt, refreshArt); };
    });
  }
  function rerender() {
    if (view === "solve") solve(); else if (view === "result") result();
    else if (view === "wrong") wrong(); else if (view === "notes") notes(); else if (view === "words") words();
    else if (view === "book") book(); else if (view === "rank") rank(); else home();
  }
  // 방명록 · 공부 순위 (내용은 js/social.js)
  function book() { shell(SOCIAL.bookHtml()); SOCIAL.bind(rerender); }
  function rank() { shell(SOCIAL.rankHtml()); SOCIAL.bind(rerender); }

  // ---------- 내 그림 넣기 ----------
  var artOpen = false, artMsg = "";
  var SLOTS = [["idle", "기본"], ["happy", "정답일 때"], ["sad", "오답일 때"]];
  function artBox() {
    var h = '<div class="paper artbox"><p class="t-h">' + CHARA.find(theme).name + ' 그림 넣기</p>' +
      '<p class="sub">다른 그림으로 바꾸고 싶으면 내 기기에 있는 그림이나 움짤(GIF, PNG, JPG, WebP)을 고르세요. 고른 그림은 이 브라우저에만 저장됩니다.</p><div class="slots">';
    SLOTS.forEach(function (s) {
      h += '<div class="slot"><div class="thumb">' + CHARA.art(theme, { mood: s[0], body: true }) + '</div><b>' + s[1] + '</b>' +
        '<label class="btn">고르기<input type="file" accept="image/*" hidden data-slot="' + s[0] + '" id="art-' + s[0] + '"></label>' +
        (CHARA.has(theme, s[0]) ? '<button class="link" data-del="' + s[0] + '">지우기</button>' : '<span class="sub">기본 그림</span>') + '</div>';
    });
    return h + '</div>' + (artMsg ? '<p class="art-err">' + artMsg + '</p>' : '') + '</div>';
  }
  function refreshArt() { setTheme(theme); rerender(); }
  ART.loadAll().then(function (n) { if (n) refreshArt(); });

  // ---------- 캐릭터 테마 ----------
  var THEME_KEY = "toeic-study-theme";
  var theme = "chii";
  try { theme = localStorage.getItem(THEME_KEY) || "chii"; } catch (e) { /* 기본 테마 */ }
  function setTheme(id) {
    theme = id;
    document.documentElement.setAttribute("data-chara", id);
    var s = CHARA.art(id);
    document.getElementById("deco").innerHTML =
      '<div class="d1" data-gaze>' + CHARA.art(id, { look: true }) + '</div><div class="d2" data-gaze>' + CHARA.art(id, { motion: "waving" }) + '</div>' +
      '<div class="d3" data-gaze>' + CHARA.art(id, { motion: "waiting" }) + '</div><div class="d4" data-gaze>' + CHARA.art(id, { motion: "running" }) + '</div>' +
      '<div class="walk"><div class="walk-in"><span class="wr">' + CHARA.art(id, { body: true, motion: "running-right" }) + '</span>' +
      '<span class="wl">' + CHARA.art(id, { body: true, motion: "running-left" }) + '</span></div></div>';
    TIMER.setChara(id);
    try { localStorage.setItem(THEME_KEY, id); } catch (e) { /* 저장 못 해도 적용은 됨 */ }
  }
  setTheme(theme);

  // 펫: 문제 카드 위에 앉아 있다가 정답이면 뛰고 오답이면 운다
  function petHtml(mood, text) {
    return '<div class="pet ' + mood + '" data-gaze>' + CHARA.art(theme, { mood: mood, body: true, look: mood === "idle" }) + '</div>' +
      (text ? '<div class="say ' + mood + '">' + text + '</div>' : '');
  }
  // 눈이 커서를 따라간다
  var gx = 0, gy = 0, raf = 0;
  function gaze() {
    raf = 0;
    document.querySelectorAll(".look").forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (!r.width) return;
      var dx = gx - (r.left + r.width / 2), dy = gy - (r.top + r.height / 2);
      // 12시 방향이 0번, 시계 방향으로 16칸
      var i = (Math.round(Math.atan2(dx, -dy) / (Math.PI / 8)) + 16) % 16;
      s.style.backgroundPosition = (i / 15 * 100) + "% 0";
    });
    document.querySelectorAll("[data-gaze] svg").forEach(function (s) {
      var e = s.querySelector(".eyes"), r = s.getBoundingClientRect();
      if (!e || !r.width) return;
      var dx = gx - (r.left + r.width / 2), dy = gy - (r.top + r.height * 0.4), d = Math.sqrt(dx * dx + dy * dy) || 1;
      var k = Math.min(1, d / 260) * 2.8;
      e.setAttribute("transform", "translate(" + (dx / d * k).toFixed(2) + " " + (dy / d * k).toFixed(2) + ")");
    });
  }
  document.addEventListener("pointermove", function (e) {
    gx = e.clientX; gy = e.clientY;
    if (!raf) raf = requestAnimationFrame(gaze);
  });
  function go(v) {
    if (v === "home" && S && !S.done) v = "solve";   // 풀던 문제가 있으면 이어서
    view = v;
    if (v === "home") home(); else if (v === "solve") solve();
    else if (v === "wrong") wrong(); else if (v === "notes") notes(); else if (v === "words") words();
    else if (v === "book") book(); else if (v === "rank") rank();
    window.scrollTo(0, 0);
  }

  // ---------- 홈 ----------
  function rowHtml(set, title, desc, list) {
    var c = count(list), n = c.n || 1;
    return '<button class="row" data-set="' + set + '"' + (c.n ? "" : " disabled") + '>' +
      '<span><b>' + title + '</b><small>' + desc + '</small></span>' +
      '<span class="gauge"><i style="width:' + (c.ok / n * 100) + '%"></i><u style="width:' + (c.no / n * 100) + '%"></u></span>' +
      '<span class="num">' + c.ok + ' / ' + c.n + '</span></button>';
  }
  function setList(set) {
    if (set === "quiz") return ALL.filter(function (q) { return q.quiz; });
    if (set === "ex") return ALL.filter(function (q) { return !q.quiz; });
    if (set === "new") return ALL.filter(function (q) { return !prog[q.id]; });
    if (set === "wrong") return wrongList();
    if (set === "rand") return shuffle(ALL.filter(function (q) { return !q.quiz; })).slice(0, 20);
    if (set.indexOf("cat") === 0) { var c = CATS[+set.slice(3)]; return ALL.filter(function (q) { return q.cat === c; }); }
    return ALL;
  }
  function home() {
    S = null;
    var c = count(ALL), tried = c.ok + c.no;
    var h = '<div class="stats" style="margin-top:0"><div><b>' + tried + ' / ' + ALL.length + '</b><span>풀어 본 문제</span></div>' +
      '<div><b>' + (tried ? Math.round(c.ok / tried * 100) + "%" : "–") + '</b><span>정답률 (마지막 풀이 기준)</span></div>' +
      '<div><b>' + c.no + '</b><span>오답노트</span></div></div>' +
      '<div class="opts"><label><input type="radio" name="mode" value="study"' + (pref.mode === "study" ? " checked" : "") + '> 연습 (고르면 바로 해설)</label>' +
      '<label><input type="radio" name="mode" value="exam"' + (pref.mode === "exam" ? " checked" : "") + '> 실전 (다 풀고 채점)</label>' +
      '<label><input type="checkbox" id="shuf"' + (pref.shuffle ? " checked" : "") + '> 문제 순서 섞기</label></div>' +
      '<div class="rows" style="margin-top:20px">' +
      (setList("quiz").length ? rowHtml("quiz", "데일리 퀴즈", "", setList("quiz")) : "") +
      rowHtml("ex", "토익형 예문", "", setList("ex")) +
      '<button class="row" data-set="rand"><span><b>랜덤 20문제</b></span><span></span><span class="num">20</span></button>' +
      '</div><h2>분류별 (퀴즈 + 예문)</h2><div class="rows">';
    CATS.forEach(function (name, i) { h += rowHtml("cat" + i, name, "", setList("cat" + i)); });
    h += '</div><h2>복습</h2><div class="rows">' +
      rowHtml("new", "아직 안 푼 문제", "한 번도 풀지 않은 문제만", setList("new")).replace(/<span class="gauge">.*?<\/span><span class="num">\d+ \/ /, '<span></span><span class="num">') +
      rowHtml("wrong", "오답 다시 풀기", "맞히면 오답노트에서 빠집니다", setList("wrong")).replace(/<span class="gauge">.*?<\/span><span class="num">\d+ \/ /, '<span></span><span class="num">') +
      '</div><p style="margin-top:20px" id="reset-box"><button class="link" id="reset">풀이 기록 초기화</button></p>';
    shell(h);
    app.querySelectorAll('input[name="mode"]').forEach(function (r) { r.onchange = function () { pref.mode = r.value; }; });
    document.getElementById("shuf").onchange = function (e) { pref.shuffle = e.target.checked; };
    app.querySelectorAll(".row").forEach(function (b) { b.onclick = function () { start(setList(b.dataset.set), b.dataset.set === "rand"); }; });
    document.getElementById("reset").onclick = function () {
      document.getElementById("reset-box").innerHTML = '<span class="confirm">기록을 모두 지울까요? <button class="link" id="yes">지우기</button><button class="link" id="no">취소</button></span>';
      document.getElementById("yes").onclick = function () { prog = {}; try { localStorage.removeItem(KEY); } catch (e) { } home(); };
      document.getElementById("no").onclick = home;
    };
  }

  // ---------- 풀이 ----------
  function start(list, already) {
    if (!list.length) return;
    if (pref.shuffle && !already) list = shuffle(list);
    list = list.map(function (q) {
      var c = Object.create(q);
      c.opts = shuffle(q.o.map(function (t, i) { return { t: t, ok: i === 0 }; }));
      c.right = c.opts.findIndex(function (o) { return o.ok; });
      return c;
    });
    S = { list: list, i: 0, ans: {}, mode: pref.mode, done: false };
    view = "solve"; solve(); window.scrollTo(0, 0);
  }
  function record(q, a) { var p = prog[q.id] || { n: 0 }; p.n++; p.ok = a === q.right; prog[q.id] = p; save(); }
  function pick(k) {
    var q = S.list[S.i];
    if (k >= q.opts.length) return;
    if (S.mode === "study") { if (S.ans[q.id] != null) return; S.ans[q.id] = k; record(q, k); }
    else S.ans[q.id] = k;
    solve();
  }
  function move(d) {
    var n = S.i + d;
    if (n < 0) return;
    if (n >= S.list.length) { if (S.mode === "study") finish(); return; }
    S.i = n; solve();
  }
  function solve() {
    var q = S.list[S.i], a = S.ans[q.id], n = S.list.length;
    var show = S.mode === "study" && a != null, last = S.i === n - 1;
    var en = q.quiz ? "" : " en";
    var mood = show ? (a === q.right ? "happy" : "sad") : "idle";
    if (show && S.said !== q.id) { S.said = q.id; S.line = CHARA.say(theme, a === q.right); }
    var ref = S.mode === "study" && q.ref ? refHtml(q.ref) : "";
    var h = '<div class="solve' + (ref ? " has-ref" : "") + '"><section class="paper has-pet">' + petHtml(mood, show && S.said === q.id ? S.line : "") + '<div class="bar">' +
      '<span class="lbl">' + (S.i + 1) + ' / ' + n + '</span></div>' +
      '<p class="qtext' + en + '">' + blank(q.text) + '</p><div class="choices">';
    q.opts.forEach(function (o, k) {
      var c = "ch" + en;
      if (show) { if (o.ok) c += " ok"; else if (k === a) c += " no"; } else if (k === a) c += " sel";
      h += '<button class="' + c + '" data-k="' + k + '"' + (show ? " disabled" : "") + '><span class="bub">' + LET[k] + '</span><span>' + o.t + '</span>' +
        (show && G[o.t.toLowerCase()] ? '<i class="gl">' + G[o.t.toLowerCase()] + '</i>' : '') + '</button>';
    });
    h += '</div>';
    if (show) {
      h += '<div class="expl"><p class="verdict ' + (a === q.right ? "ok" : "no") + '">' + (a === q.right ? "정답" : "오답") +
        ' · 정답은 (' + LET[q.right] + ') ' + q.opts[q.right].t + '</p>' +
        '<p>' + q.expl + '</p><p class="key">핵심: ' + keyHtml(q.key) + '</p><p class="sub">출제 예상: ' + q.part + '</p></div>';
    }
    h += '<div class="btns"><button class="btn" id="prev"' + (S.i ? "" : " disabled") + '>이전</button><span style="display:flex;gap:8px">' +
      '<button class="btn" id="quit">그만 풀기</button>' +
      (last ? '<button class="btn pri" id="fin">' + (S.mode === "exam" ? "제출하고 채점" : "결과 보기") + '</button>' : '<button class="btn pri" id="next">다음</button>') +
      '</span></div></section>' + ref +
      '<aside class="paper sheet"><span class="lbl">Answer sheet</span><div class="grid">';
    var ok = 0, no = 0, done = 0;
    S.list.forEach(function (x, k) {
      var c = "cell", v = S.ans[x.id];
      if (v != null) {
        done++;
        if (S.mode === "study") { if (v === x.right) { c += " ok"; ok++; } else { c += " no"; no++; } } else c += " done";
      }
      if (k === S.i) c += " cur";
      h += '<button class="' + c + '" data-go="' + k + '" aria-label="' + (k + 1) + '번">' + (k + 1) + '</button>';
    });
    var study = S.mode === "study";
    h += '</div><div class="tally"><div class="tbar">' +
      (study ? '<i class="o" style="width:' + (ok / n * 100) + '%"></i><i class="x" style="width:' + (no / n * 100) + '%"></i>'
             : '<i class="d" style="width:' + (done / n * 100) + '%"></i>') + '</div><div class="tnums">' +
      (study ? '<div class="o"><b>' + ok + '</b><span>정답</span></div><div class="x"><b>' + no + '</b><span>오답</span></div>'
             : '<div class="d"><b>' + done + '</b><span>표기</span></div>') +
      '<div><b>' + (n - done) + '</b><span>남음</span></div></div>' +
      (study && done ? '<p class="trate">지금까지 정답률 <b>' + Math.round(ok / done * 100) + '%</b></p>' : '') +
      '</div></aside></div>';
    shell(h);
    app.querySelectorAll(".ch").forEach(function (b) { b.onclick = function () { pick(+b.dataset.k); }; });
    app.querySelectorAll(".cell").forEach(function (b) { b.onclick = function () { S.i = +b.dataset.go; solve(); }; });
    document.getElementById("prev").onclick = function () { move(-1); };
    document.getElementById("quit").onclick = function () { if (Object.keys(S.ans).length) finish(); else { S = null; go("home"); } };
    var nx = document.getElementById("next"); if (nx) nx.onclick = function () { move(1); };
    var fn = document.getElementById("fin"); if (fn) fn.onclick = finish;
  }
  function finish() {
    if (S.mode === "exam") S.list.forEach(function (q) { if (S.ans[q.id] != null) record(q, S.ans[q.id]); });
    S.done = true; view = "result"; result(); window.scrollTo(0, 0);
  }

  // ---------- 결과 ----------
  function reviewItem(q, a) {
    var right = q.opts ? q.opts[q.right].t : q.o[0];
    return '<div class="item"><span class="lbl">' + (q.quiz ? "데일리 퀴즈" : "Part 5 형식") + ' · ' + q.cat + '</span>' +
      '<p class="s' + (q.quiz ? " ko" : "") + '">' + blank(q.text) + '</p>' +
      '<p class="a">' + (a === undefined ? "" : '<span class="mine">내 답: ' + (a == null ? "안 풂" : q.opts[a].t) + '</span> → ') + '<span class="right">정답: ' + right + '</span></p>' +
      '<p class="a">' + q.expl + '</p><p class="key a">핵심: ' + keyHtml(q.key) + '</p><p class="sub">출제 예상: ' + q.part + '</p></div>';
  }
  function result() {
    var ok = 0, miss = [], skipped = 0;
    S.list.forEach(function (q) {
      var a = S.ans[q.id];
      if (a == null) { skipped++; miss.push(q); } else if (a === q.right) ok++; else miss.push(q);
    });
    var n = S.list.length;
    var good = ok / n >= 0.7;
    if (!S.endLine) S.endLine = CHARA.say(theme, good);
    var h = '<div class="paper has-pet result">' + petHtml(good ? "happy" : "sad", S.endLine) + '<span class="lbl">Result</span><div class="score">' + ok + ' / ' + n + '</div>' +
      '<p class="sub">정답률 ' + Math.round(ok / n * 100) + '%' + (skipped ? ' · 안 푼 문제 ' + skipped + '개는 기록에 넣지 않았습니다' : '') + '</p>' +
      '<div class="btns"><span></span><span style="display:flex;gap:8px"><button class="btn" id="home">처음으로</button>' +
      (miss.length ? '<button class="btn pri" id="again">틀린 문제 다시 풀기</button>' : '') + '</span></div></div>';
    if (miss.length) {
      h += '<div class="list">';
      miss.forEach(function (q) { h += reviewItem(q, S.ans[q.id] == null ? null : S.ans[q.id]); });
      h += '</div>';
    }
    shell(h);
    document.getElementById("home").onclick = function () { S = null; go("home"); };
    var ag = document.getElementById("again");
    if (ag) ag.onclick = function () {
      var ids = miss.map(function (q) { return q.id; });
      pref.mode = "study";
      start(ALL.filter(function (q) { return ids.indexOf(q.id) >= 0; }), true);
    };
  }

  // ---------- 오답노트 ----------
  function wrong() {
    var list = wrongList();
    var h = '<h1>오답노트</h1><p class="sub">마지막 풀이에서 틀린 문제입니다. 다시 풀어 맞히면 여기서 빠집니다.</p>';
    if (!list.length) h += '<p class="empty">틀린 문제가 없습니다.</p>';
    else {
      h += '<p style="margin-top:14px"><button class="btn pri" id="redo">' + list.length + '문제 다시 풀기</button></p><div class="list">';
      list.forEach(function (q) { h += reviewItem(q); });
      h += '</div>';
    }
    shell(h);
    var r = document.getElementById("redo");
    if (r) r.onclick = function () { pref.mode = "study"; start(shuffle(list), true); };
  }

  // ---------- 정리 노트 ----------
  function notes() {
    var h = '<h1>정리 노트</h1><p class="sub">괄호 안이 답입니다. 예문은 펼쳐서 볼 수 있습니다.</p>', cat = "";
    D.forEach(function (d, i) {
      if (d.c !== cat) { cat = d.c; h += '<h2 class="cat">' + cat + '</h2><div class="list" style="margin-top:0">'; }
      h += '<div class="item"><h3>' + keyHtml(d.t) + '</h3><p class="a">' + d.e + '</p><p class="sub">출제 예상: ' + P[i] + '</p>' +
        '<details><summary>토익형 예문 ' + d.x.length + '개</summary><ol>';
      d.x.forEach(function (x) {
        h += '<li>' + blank(x[0]) + '<div class="o">' + x[1].slice().sort().map(function (t, k) { return "(" + LET[k] + ") " + t; }).join("  ") +
          '</div><div class="e"><b>정답 ' + x[1][0] + '</b> · ' + x[2] + '</div></li>';
      });
      h += '</ol></details></div>';
      if (!D[i + 1] || D[i + 1].c !== cat) h += '</div>';
    });
    shell(h);
  }

  // ---------- 단어 암기 ----------
  // 외우기: 번호 순서대로 단어와 뜻을 같이 본다. 랜덤: 섞어서 단어만 보고, 모르는 단어는 뒤에 다시 나온다.
  var V = null;           // 진행 중인 단어 카드 { day, rand, q: 남은 단어 번호, i, open }
  function wid(day, k) { return "w:" + day + ":" + k; }
  function wordStart(day, rand) {
    var q = W[day].map(function (_, k) { return k; });
    V = { day: day, rand: rand, q: rand ? shuffle(q) : q, i: 0, open: !rand };
    words(); window.scrollTo(0, 0);
  }
  function wordMove(d) {
    var n = V.i + d;
    if (n < 0) return;
    if (n >= V.q.length) { V = null; words(); return; }
    V.i = n; V.open = !V.rand; words();
  }
  function wordMark(ok) {
    var k = V.q[V.i], id = wid(V.day, k), p = prog[id] || { n: 0 };
    p.n++; p.ok = ok; prog[id] = p; save();
    if (!ok) V.q.push(k);
    wordMove(1);
  }
  function words() {
    var h;
    if (!V) {
      h = '<h1>단어 암기</h1><div class="list">';
      Object.keys(W).forEach(function (day) {
        var ok = W[day].filter(function (_, k) { var p = prog[wid(day, k)]; return p && p.ok; }).length;
        h += '<div class="item wday"><h3>' + day + '</h3><span class="num">' + ok + ' / ' + W[day].length + '</span>' +
          '<button class="btn" data-day="' + day + '">외우기</button><button class="btn pri" data-day="' + day + '" data-rand="1">랜덤</button></div>';
      });
      shell(h + '</div>');
      app.querySelectorAll("[data-day]").forEach(function (b) { b.onclick = function () { wordStart(b.dataset.day, !!b.dataset.rand); }; });
      return;
    }
    var w = W[V.day][V.q[V.i]];
    h = '<section class="paper wcard"><div class="bar"><span class="lbl">' + V.day + ' · ' + (V.rand ? "랜덤" : "외우기") + '</span>' +
      '<span class="lbl">' + (V.rand ? "남은 단어 " + (V.q.length - V.i) : (V.i + 1) + " / " + V.q.length) + '</span></div>' +
      '<p class="qtext en">' + w[0] + '</p><p class="wmean">' + (V.open ? w[1] : "&nbsp;") + '</p><div class="btns">' +
      (V.rand ? '<span></span>' : '<button class="btn" id="wprev"' + (V.i ? "" : " disabled") + '>이전</button>') +
      '<span style="display:flex;gap:8px"><button class="btn" id="wquit">그만</button>' +
      (!V.rand ? '<button class="btn pri" id="wnext">다음</button>'
        : !V.open ? '<button class="btn pri" id="wopen">뜻 보기</button>'
        : '<button class="btn" id="wno">몰라요</button><button class="btn pri" id="wyes">알아요</button>') +
      '</span></div></section>';
    shell(h);
    var on = function (id, f) { var b = document.getElementById(id); if (b) b.onclick = f; };
    on("wprev", function () { wordMove(-1); });
    on("wnext", function () { wordMove(1); });
    on("wquit", function () { V = null; words(); });
    on("wopen", function () { V.open = true; words(); });
    on("wno", function () { wordMark(false); });
    on("wyes", function () { wordMark(true); });
  }
  // 단어 카드 단축키: 외우기 ←/→, 랜덤 Space·Enter 뜻 보기 → ← 몰라요 / → 알아요
  document.addEventListener("keydown", function (e) {
    if (view !== "words" || !V || e.ctrlKey || e.metaKey || e.altKey) return;
    var next = e.key === "ArrowRight" || e.key === "Enter" || e.key === " ", prev = e.key === "ArrowLeft";
    if (!next && !prev) return;
    e.preventDefault();
    if (!V.rand) wordMove(next ? 1 : -1);
    else if (!V.open) { if (next) { V.open = true; words(); } }
    else wordMark(next);
  });

  document.addEventListener("keydown", function (e) {
    if (view !== "solve" || !S || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key >= "1" && e.key <= "4") pick(+e.key - 1);
    else if (e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowLeft") move(-1);
  });

  home();
})();
