// Firebase 연결 설정. 방명록과 공부 순위가 이 설정으로 Firestore 에 연결된다.
// 웹에 공개되는 식별자이며 비밀번호가 아니다. 읽기·쓰기 범위는 firestore.rules 가 정한다.
// null 로 바꾸면 방명록·순위는 "연결 전" 안내만 보이고 나머지 기능은 그대로 동작한다.
var FIREBASE_CONFIG = {
  apiKey: "AIzaSyAlfrKQBEzMiYZxVP3euXRIF8fTFfzJqCs",
  authDomain: "cbt-toeic-d59da.firebaseapp.com",
  projectId: "cbt-toeic-d59da",
  storageBucket: "cbt-toeic-d59da.firebasestorage.app",
  messagingSenderId: "88301669031",
  appId: "1:88301669031:web:2e14208d2df4bbb538e982"
};
