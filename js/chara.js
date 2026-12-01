// 캐릭터 테마 — 얼굴 그림은 이 파일에서 직접 그린 단순 SVG (공식 이미지 아님)
var CHARA = (function () {
  "use strict";
  var LINE = "#5b4636";
  var LIST = [
    { id: "chii", name: "치이카와" },
    { id: "hachi", name: "하치와레" },
    { id: "usagi", name: "우사기" },
    { id: "momo", name: "모몽가" },
    { id: "shisa", name: "시사" },
    { id: "kuri", name: "쿠리만쥬" },
    { id: "rakko", name: "랏코" },
    { id: "kani", name: "카니" }
  ];
  var st = 'stroke="' + LINE + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

  function eyes(y, r) {
    r = r || 3.8;
    return '<circle cx="44" cy="' + y + '" r="' + r + '" fill="#3b2a20"/><circle cx="76" cy="' + y + '" r="' + r + '" fill="#3b2a20"/>' +
      '<circle cx="45.3" cy="' + (y - 1.3) + '" r="1.2" fill="#fff"/><circle cx="77.3" cy="' + (y - 1.3) + '" r="1.2" fill="#fff"/>';
  }
  function cheeks(c) {
    return '<ellipse cx="32" cy="78" rx="7.5" ry="4.8" fill="' + c + '" opacity=".85"/><ellipse cx="88" cy="78" rx="7.5" ry="4.8" fill="' + c + '" opacity=".85"/>';
  }
  function mouth() { return '<path d="M53 75 q3.5 4.5 7 0 q3.5 4.5 7 0" fill="none" ' + st + ' stroke-width="2.4"/>'; }
  function head(fill) { return '<ellipse cx="60" cy="68" rx="45" ry="38" fill="' + fill + '" ' + st + '/>'; }
  // 머리 안쪽 무늬: 머리 타원의 호를 따라 그린 도형이라 잘라낼 필요가 없다
  function clip(inner) {
    return inner + '<ellipse cx="60" cy="68" rx="45" ry="38" fill="none" ' + st + '/>';
  }

  var DRAW = {
    chii: function () {
      return '<circle cx="27" cy="40" r="10" fill="#fffdf8" ' + st + '/><circle cx="93" cy="40" r="10" fill="#fffdf8" ' + st + '/>' +
        head("#fffdf8") + '<path d="M37 55 l9 -3 M83 55 l-9 -3" ' + st + ' stroke-width="2.2"/>' + eyes(67) + mouth() + cheeks("#ffb3c7");
    },
    hachi: function () {
      return '<path d="M20 52 L25 20 L50 36 Z" fill="#6f9fe0" ' + st + '/><path d="M100 52 L95 20 L70 36 Z" fill="#6f9fe0" ' + st + '/>' +
        '<ellipse cx="60" cy="68" rx="45" ry="38" fill="#fffdf8"/>' +
        clip('<path d="M54 30.3 L45 60 Q30 55 15.3 72 A45 38 0 0 1 54 30.3 Z" fill="#6f9fe0"/><path d="M66 30.3 L75 60 Q90 55 104.7 72 A45 38 0 0 0 66 30.3 Z" fill="#6f9fe0"/>') +
        eyes(68) + mouth() + cheeks("#ffb3c7");
    },
    usagi: function () {
      return '<ellipse cx="43" cy="27" rx="9.5" ry="25" fill="#fbe7a1" ' + st + '/><ellipse cx="77" cy="27" rx="9.5" ry="25" fill="#fbe7a1" ' + st + '/>' +
        head("#fbe7a1") + eyes(66, 4.2) + '<ellipse cx="60" cy="78" rx="5" ry="6" fill="#e9737e" ' + st + ' stroke-width="2.2"/>' + cheeks("#ffb08a");
    },
    momo: function () {
      return '<ellipse cx="22" cy="46" rx="17" ry="13" transform="rotate(-28 22 46)" fill="#f1edff" ' + st + '/>' +
        '<ellipse cx="98" cy="46" rx="17" ry="13" transform="rotate(28 98 46)" fill="#f1edff" ' + st + '/>' +
        '<ellipse cx="21" cy="46" rx="9" ry="6.5" transform="rotate(-28 21 46)" fill="#ffc9dc"/><ellipse cx="99" cy="46" rx="9" ry="6.5" transform="rotate(28 99 46)" fill="#ffc9dc"/>' +
        head("#f7f4ff") + eyes(67, 5) + '<path d="M40 58 l-3 -4 M80 58 l3 -4" ' + st + ' stroke-width="2"/>' + mouth() + cheeks("#ffb3d1");
    },
    shisa: function () {
      var m = "";
      for (var i = 0; i < 12; i++) {
        var a = (i / 12) * Math.PI * 2;
        m += '<circle cx="' + (60 + Math.cos(a) * 44).toFixed(1) + '" cy="' + (66 + Math.sin(a) * 38).toFixed(1) + '" r="13" fill="#f3a45c" ' + st + '/>';
      }
      return m + '<ellipse cx="60" cy="68" rx="38" ry="32" fill="#fff2d9" ' + st + '/>' +
        eyes(66) + mouth() + cheeks("#ffb08a") + '<path d="M52 44 q8 -7 16 0" fill="none" ' + st + ' stroke-width="2.2"/>';
    },
    kuri: function () {
      return '<circle cx="28" cy="42" r="8" fill="#a8703a" ' + st + '/><circle cx="92" cy="42" r="8" fill="#a8703a" ' + st + '/>' +
        '<ellipse cx="60" cy="68" rx="45" ry="38" fill="#f0d3a8"/>' +
        clip('<path d="M18.2 54 A45 38 0 0 1 101.8 54 Q60 42 18.2 54 Z" fill="#a8703a"/>') +
        eyes(69) + mouth() + cheeks("#f7a48b");
    },
    rakko: function () {
      return '<circle cx="24" cy="46" r="8" fill="#a07a58" ' + st + '/><circle cx="96" cy="46" r="8" fill="#a07a58" ' + st + '/>' +
        head("#a07a58") + '<ellipse cx="60" cy="76" rx="29" ry="21" fill="#f3e2cc"/>' +
        eyes(63) + '<ellipse cx="60" cy="70" rx="5.5" ry="4" fill="#3b2a20"/><path d="M53 78 q3.5 4 7 0 q3.5 4 7 0" fill="none" ' + st + ' stroke-width="2.4"/>' +
        '<path d="M22 22 l4 9 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1 z" fill="#ffd95e" ' + st + ' stroke-width="2" transform="translate(74 -6) scale(.6)"/>';
    },
    kani: function () {
      return '<path d="M28 96 l-12 10 M40 102 l-8 12 M92 96 l12 10 M80 102 l8 12" ' + st + '/>' +
        '<path d="M30 70 Q12 66 14 50" fill="none" ' + st + '/><path d="M90 70 Q108 66 106 50" fill="none" ' + st + '/>' +
        '<circle cx="14" cy="42" r="12" fill="#f26a5b" ' + st + '/><path d="M14 42 L8 28 M14 42 L22 30" ' + st + ' stroke-width="2.4"/>' +
        '<circle cx="106" cy="42" r="12" fill="#f26a5b" ' + st + '/><path d="M106 42 L112 28 M106 42 L98 30" ' + st + ' stroke-width="2.4"/>' +
        '<path d="M46 52 L44 34 M74 52 L76 34" ' + st + '/>' +
        '<ellipse cx="60" cy="76" rx="40" ry="28" fill="#f26a5b" ' + st + '/>' +
        '<circle cx="44" cy="30" r="7" fill="#fff" ' + st + ' stroke-width="2.4"/><circle cx="76" cy="30" r="7" fill="#fff" ' + st + ' stroke-width="2.4"/>' +
        '<circle cx="44" cy="31" r="3" fill="#3b2a20"/><circle cx="76" cy="31" r="3" fill="#3b2a20"/>' +
        '<path d="M53 80 q3.5 4.5 7 0 q3.5 4.5 7 0" fill="none" ' + st + ' stroke-width="2.4"/>' +
        '<ellipse cx="34" cy="82" rx="7" ry="4.5" fill="#ffc2a8" opacity=".9"/><ellipse cx="86" cy="82" rx="7" ry="4.5" fill="#ffc2a8" opacity=".9"/>';
    }
  };

  function svg(id) {
    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + (DRAW[id] || DRAW.chii)() + '</svg>';
  }
  return { list: LIST, svg: svg };
})();
