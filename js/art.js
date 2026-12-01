// 내 그림 넣기 — 사용자가 자기 기기에서 고른 그림·움짤을 이 브라우저(IndexedDB)에만 저장한다.
// 저장소나 서버로는 올라가지 않는다. 키는 "캐릭터:상태" (예: "usagi:happy").
var ART = (function () {
  "use strict";
  var DB = "toeic-study-art", STORE = "imgs", MAX = 8 * 1024 * 1024;

  function open() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error("no indexedDB"));
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function tx(mode, fn) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(STORE, mode), out = fn(t.objectStore(STORE));
        t.oncomplete = function () { res(out && out.result); };
        t.onerror = t.onabort = function () { rej(t.error); };
      });
    });
  }
  function setUrl(key, blob) {
    if (CHARA.custom[key]) URL.revokeObjectURL(CHARA.custom[key]);
    if (blob) CHARA.custom[key] = URL.createObjectURL(blob); else delete CHARA.custom[key];
  }
  // 저장된 그림을 모두 읽어 CHARA.custom 에 연결
  function loadAll() {
    return open().then(function (db) {
      return new Promise(function (res) {
        var n = 0, c = db.transaction(STORE).objectStore(STORE).openCursor();
        c.onsuccess = function () {
          var cur = c.result;
          if (!cur) return res(n);
          setUrl(cur.key, cur.value); n++; cur.continue();
        };
        c.onerror = function () { res(n); };
      });
    }).catch(function () { return 0; });
  }
  function put(key, file) {
    if (!/^image\//.test(file.type)) return Promise.reject(new Error("그림 파일(GIF, PNG, JPG, WebP)만 넣을 수 있습니다."));
    if (file.size > MAX) return Promise.reject(new Error("8MB보다 작은 파일을 골라 주세요."));
    return tx("readwrite", function (s) { s.put(file, key); }).then(function () { setUrl(key, file); });
  }
  function del(key) {
    return tx("readwrite", function (s) { s.delete(key); }).then(function () { setUrl(key, null); });
  }
  return { loadAll: loadAll, put: put, del: del };
})();
