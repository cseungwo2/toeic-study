// 캐릭터 테마 — 움직이는 그림은 images/pets/ 의 WebP (출처는 README), 없는 캐릭터는 이 파일에서 그린 SVG
// CHARA.svg(id, { mood: "idle" | "happy" | "sad", body: true | false })
var CHARA = (function () {
  "use strict";
  var LINE = "#5b4636";
  var LIST = [
    { id: "chii", name: "치이카와", fur: "#fffdf8", ok: ["와아…!", "해냈다!", "맞았어…!"], no: ["으응…", "훌쩍…", "다시 해 볼게…"] },
    { id: "hachi", name: "하치와레", fur: "#fffdf8", ok: ["역시 대단해!", "이 기세로 가자!", "완벽해!"], no: ["어떻게든 될 거야!", "괜찮아, 괜찮아!", "다음엔 맞힐 수 있어!"] },
    { id: "usagi", name: "우사기", fur: "#fbe7a1", ok: ["야하! (정답!)", "우라! (잘했어!)", "후우웅! (완벽해!)"], no: ["하? (틀렸어)", "프루루… (다시 해 보자)", "우라…? (아까워)"] },
    { id: "momo", name: "모몽가", fur: "#f7f4ff", ok: ["칭찬해 줘!", "나 귀엽지?", "당연한 거야!"], no: ["흥!", "이건 문제가 나빠!", "한 번 더!"] },
    { id: "shisa", name: "시사", fur: "#fff2d9", ok: ["잘했어요!", "열심히 한 보람이 있어요!", "합격이에요!"], no: ["괜찮아요, 다시 해 봐요!", "포기하지 마요!", "조금만 더요!"] },
    { id: "kuri", name: "쿠리만쥬", fur: "#f0d3a8", ok: ["캬아…", "좋구먼.", "한 잔 하자."], no: ["흠…", "그럴 수도 있지.", "다시."] },
    { id: "rakko", name: "랏코", fur: "#a07a58", ok: ["훌륭하다.", "실력이 늘었군.", "그 감각이야."], no: ["복습이다.", "기본으로 돌아가라.", "다시 한 번."] },
    { id: "kani", name: "카니", fur: "#f26a5b", ok: ["헤헤헤… (맞았어!)", "헤헤… (좋았어!)", "…! (집게 척!)"], no: ["헤… (괜찮아, 다시 해 보자)", "…… (아깝다)", "헤헤… (같이 힘내자)"] }
  ];
  var st = 'stroke="' + LINE + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

  function eyes(y, r, m) {
    r = r || 3.8;
    var h;
    if (m === "happy") {
      h = '<path d="M39.5 ' + (y + 1.5) + ' q4.5 -6.5 9 0 M71.5 ' + (y + 1.5) + ' q4.5 -6.5 9 0" fill="none" ' + st + ' stroke-width="2.8"/>';
    } else {
      h = '<circle cx="44" cy="' + y + '" r="' + r + '" fill="#3b2a20"/><circle cx="76" cy="' + y + '" r="' + r + '" fill="#3b2a20"/>' +
        '<circle cx="45.3" cy="' + (y - 1.3) + '" r="1.2" fill="#fff"/><circle cx="77.3" cy="' + (y - 1.3) + '" r="1.2" fill="#fff"/>';
      if (m === "sad") {
        h += '<path d="M44 ' + (y + 5) + ' q-3.5 6 0 8.5 q3.5 -2.5 0 -8.5 M76 ' + (y + 5) + ' q-3.5 6 0 8.5 q3.5 -2.5 0 -8.5" fill="#8fd0ff" stroke="#5aa9e6" stroke-width="1"/>';
      }
    }
    return '<g class="eyes">' + h + '</g>';
  }
  function cheeks(c) {
    return '<ellipse cx="32" cy="78" rx="7.5" ry="4.8" fill="' + c + '" opacity=".85"/><ellipse cx="88" cy="78" rx="7.5" ry="4.8" fill="' + c + '" opacity=".85"/>';
  }
  function mouth(m, y) {
    y = y || 75;
    if (m === "happy") return '<path d="M52 ' + y + ' q8 10 16 0 Z" fill="#e9737e" ' + st + ' stroke-width="2.2"/>';
    if (m === "sad") return '<path d="M52 ' + (y + 4) + ' q4 -4.5 8 0 q4 -4.5 8 0" fill="none" ' + st + ' stroke-width="2.4"/>';
    return '<path d="M53 ' + y + ' q3.5 4.5 7 0 q3.5 4.5 7 0" fill="none" ' + st + ' stroke-width="2.4"/>';
  }
  function head(fill) { return '<ellipse cx="60" cy="68" rx="45" ry="38" fill="' + fill + '" ' + st + '/>'; }
  function outline() { return '<ellipse cx="60" cy="68" rx="45" ry="38" fill="none" ' + st + '/>'; }
  // 몸통: 머리 아래에 깔리는 둥근 몸 + 팔 + 발
  function body(fill) {
    return '<ellipse cx="47" cy="145" rx="9.5" ry="5.5" fill="' + fill + '" ' + st + '/><ellipse cx="73" cy="145" rx="9.5" ry="5.5" fill="' + fill + '" ' + st + '/>' +
      '<ellipse cx="60" cy="120" rx="27" ry="25" fill="' + fill + '" ' + st + '/>' +
      '<ellipse class="armL" cx="33" cy="114" rx="8.5" ry="6" fill="' + fill + '" ' + st + '/><ellipse class="armR" cx="87" cy="114" rx="8.5" ry="6" fill="' + fill + '" ' + st + '/>';
  }

  var DRAW = {
    chii: function (m) {
      return '<circle cx="27" cy="40" r="10" fill="#fffdf8" ' + st + '/><circle cx="93" cy="40" r="10" fill="#fffdf8" ' + st + '/>' +
        head("#fffdf8") + (m === "happy" ? "" : '<path d="M37 55 l9 -3 M83 55 l-9 -3" ' + st + ' stroke-width="2.2"/>') + eyes(67, 0, m) + mouth(m) + cheeks("#ffb3c7");
    },
    hachi: function (m) {
      return '<path d="M20 52 L25 20 L50 36 Z" fill="#6f9fe0" ' + st + '/><path d="M100 52 L95 20 L70 36 Z" fill="#6f9fe0" ' + st + '/>' +
        '<ellipse cx="60" cy="68" rx="45" ry="38" fill="#fffdf8"/>' +
        '<path d="M54 30.3 L45 60 Q30 55 15.3 72 A45 38 0 0 1 54 30.3 Z" fill="#6f9fe0"/><path d="M66 30.3 L75 60 Q90 55 104.7 72 A45 38 0 0 0 66 30.3 Z" fill="#6f9fe0"/>' +
        outline() + eyes(68, 0, m) + mouth(m) + cheeks("#ffb3c7");
    },
    usagi: function (m) {
      return '<ellipse cx="43" cy="27" rx="9.5" ry="25" fill="#fbe7a1" ' + st + '/><ellipse cx="77" cy="27" rx="9.5" ry="25" fill="#fbe7a1" ' + st + '/>' +
        head("#fbe7a1") + eyes(66, 4.2, m) +
        (m === "sad" ? mouth(m, 76) : '<ellipse cx="60" cy="78" rx="' + (m === "happy" ? 7 : 5) + '" ry="' + (m === "happy" ? 8 : 6) + '" fill="#e9737e" ' + st + ' stroke-width="2.2"/>') + cheeks("#ffb08a");
    },
    momo: function (m) {
      return '<ellipse cx="22" cy="46" rx="17" ry="13" transform="rotate(-28 22 46)" fill="#f1edff" ' + st + '/>' +
        '<ellipse cx="98" cy="46" rx="17" ry="13" transform="rotate(28 98 46)" fill="#f1edff" ' + st + '/>' +
        '<ellipse cx="21" cy="46" rx="9" ry="6.5" transform="rotate(-28 21 46)" fill="#ffc9dc"/><ellipse cx="99" cy="46" rx="9" ry="6.5" transform="rotate(28 99 46)" fill="#ffc9dc"/>' +
        head("#f7f4ff") + eyes(67, 5, m) + (m === "happy" ? "" : '<path d="M40 58 l-3 -4 M80 58 l3 -4" ' + st + ' stroke-width="2"/>') + mouth(m) + cheeks("#ffb3d1");
    },
    shisa: function (m) {
      var s = "";
      for (var i = 0; i < 12; i++) {
        var a = (i / 12) * Math.PI * 2;
        s += '<circle cx="' + (60 + Math.cos(a) * 44).toFixed(1) + '" cy="' + (66 + Math.sin(a) * 38).toFixed(1) + '" r="13" fill="#f3a45c" ' + st + '/>';
      }
      return s + '<ellipse cx="60" cy="68" rx="38" ry="32" fill="#fff2d9" ' + st + '/>' +
        eyes(66, 0, m) + mouth(m) + cheeks("#ffb08a") + '<path d="M52 44 q8 -7 16 0" fill="none" ' + st + ' stroke-width="2.2"/>';
    },
    kuri: function (m) {
      return '<circle cx="28" cy="42" r="8" fill="#a8703a" ' + st + '/><circle cx="92" cy="42" r="8" fill="#a8703a" ' + st + '/>' +
        '<ellipse cx="60" cy="68" rx="45" ry="38" fill="#f0d3a8"/>' +
        '<path d="M18.2 54 A45 38 0 0 1 101.8 54 Q60 42 18.2 54 Z" fill="#a8703a"/>' + outline() +
        eyes(69, 0, m) + mouth(m) + cheeks("#f7a48b");
    },
    rakko: function (m) {
      return '<circle cx="24" cy="46" r="8" fill="#a07a58" ' + st + '/><circle cx="96" cy="46" r="8" fill="#a07a58" ' + st + '/>' +
        head("#a07a58") + '<ellipse cx="60" cy="76" rx="29" ry="21" fill="#f3e2cc"/>' +
        eyes(63, 0, m) + '<ellipse cx="60" cy="70" rx="5.5" ry="4" fill="#3b2a20"/>' + mouth(m, 78);
    },
    kani: function (m) {
      return '<path d="M28 96 l-12 10 M40 102 l-8 12 M92 96 l12 10 M80 102 l8 12" ' + st + '/>' +
        '<path d="M30 70 Q12 66 14 50" fill="none" ' + st + '/><path d="M90 70 Q108 66 106 50" fill="none" ' + st + '/>' +
        '<g class="armL"><circle cx="14" cy="42" r="12" fill="#f26a5b" ' + st + '/><path d="M14 42 L8 28 M14 42 L22 30" ' + st + ' stroke-width="2.4"/></g>' +
        '<g class="armR"><circle cx="106" cy="42" r="12" fill="#f26a5b" ' + st + '/><path d="M106 42 L112 28 M106 42 L98 30" ' + st + ' stroke-width="2.4"/></g>' +
        '<path d="M46 52 L44 34 M74 52 L76 34" ' + st + '/>' +
        '<ellipse cx="60" cy="76" rx="40" ry="28" fill="#f26a5b" ' + st + '/>' +
        '<circle cx="44" cy="30" r="7" fill="#fff" ' + st + ' stroke-width="2.4"/><circle cx="76" cy="30" r="7" fill="#fff" ' + st + ' stroke-width="2.4"/>' +
        '<g class="eyes"><circle cx="44" cy="31" r="3" fill="#3b2a20"/><circle cx="76" cy="31" r="3" fill="#3b2a20"/></g>' +
        (m === "sad" ? '<path d="M38 36 q-3 6 0 8 q3 -2 0 -8 M82 36 q-3 6 0 8 q3 -2 0 -8" fill="#8fd0ff" stroke="#5aa9e6" stroke-width="1"/>' : "") +
        mouth(m, 80) +
        '<ellipse cx="34" cy="82" rx="7" ry="4.5" fill="#ffc2a8" opacity=".9"/><ellipse cx="86" cy="82" rx="7" ry="4.5" fill="#ffc2a8" opacity=".9"/>';
    }
  };

  function find(id) {
    for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i];
    return LIST[0];
  }
  function svg(id, opt) {
    opt = opt || {};
    var c = find(id), face = DRAW[c.id](opt.mood || "idle"), inner, box = "0 0 120 120";
    if (opt.body) {
      box = "0 0 120 152";
      inner = c.id === "kani" ? '<g transform="translate(0 32)">' + face + '</g>' : body(c.fur) + '<g class="hd">' + face + '</g>';
    } else inner = face;
    return '<svg viewBox="' + box + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + inner + '</svg>';
  }
  // 사용자가 넣은 그림이 있으면 그 그림을, 없으면 직접 그린 SVG 를 쓴다
  var custom = {};
  var GIF = { chii: "chiikawa", hachi: "hachiware", usagi: "usagi", momo: "momonga", shisa: "shisa", kuri: "kurimanju", rakko: "rakko", kani: "furuhonya" };
  // 고해상도 정지 그림이 있는 모션은 그 그림을 먼저 쓴다 (카니: 인사·훌라·잠·독서·아이스크림)
  var HQ = { kani: { idle: "hq-wave", waving: "hq-hula", waiting: "hq-sleep", running: "hq-read", jumping: "hq-icecream" } };
  var MOTION = { idle: "idle", happy: "jumping", sad: "failed" };
  function art(id, opt) {
    opt = opt || {};
    var u = custom[id + ":" + (opt.mood || "idle")] || custom[id + ":idle"];
    if (u) return '<img class="art" src="' + u + '" alt="" draggable="false">';
    // 움직이는 그림(GIF)이 있는 캐릭터는 상태에 맞는 모션을 쓴다
    if (GIF[id]) {
      var mo = opt.motion || MOTION[opt.mood || "idle"];
      if (HQ[id] && HQ[id][mo]) return '<img class="art gif hq" src="images/pets/' + GIF[id] + '/' + HQ[id][mo] + '.webp" alt="" draggable="false">';
      // look: 16방향 시선 그림 한 줄. 커서 방향에 맞는 칸을 보여 준다 (app.js 의 gaze)
      if (opt.look && !HQ[id]) return '<span class="art gif look" style="background-image:url(images/pets/' + GIF[id] + '/look.webp)"></span>';
      return '<img class="art gif" src="images/pets/' + GIF[id] + '/' + (opt.motion || MOTION[opt.mood || "idle"]) + '.webp" alt="" draggable="false">';
    }
    return svg(id, opt);
  }
  function has(id, mood) { return !!custom[id + ":" + mood]; }
  function say(id, ok) {
    var a = find(id)[ok ? "ok" : "no"];
    return a[Math.floor(Math.random() * a.length)];
  }
  return { list: LIST, svg: svg, art: art, has: has, custom: custom, say: say, find: find };
})();
