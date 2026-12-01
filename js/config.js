// Firebase 연결 설정. 방명록과 공부 순위가 이 설정으로 Firestore 에 연결된다.
// Firebase 콘솔 → 프로젝트 설정 → 내 앱(웹) 에 나오는 firebaseConfig 를 그대로 넣는다.
// null 이면 방명록·순위는 "연결 전" 안내만 보이고 나머지 기능은 그대로 동작한다.
var FIREBASE_CONFIG = null;
/* 예시
var FIREBASE_CONFIG = {
  apiKey: "...",
  authDomain: "....firebaseapp.com",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
*/
