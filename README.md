# 토익 Part 5 퀴즈 CBT

전치사 · 접속사 · 접속부사를 토익 Part 5 형식(빈칸 4지선다) 95문제로 푸는 정적 웹앱. 연습 모드에서는 문제 옆에 교재 표가 뜨고, 답을 고르면 보기마다 품사와 뜻이 붙는다.
고르면 바로 해설이 나오는 연습 모드와 다 풀고 채점하는 실전 모드가 있고, 틀린 문제는 오답노트에 쌓인다. 기록은 브라우저에 저장(기기별).

**접속:** https://cseungwo2.github.io/toeic-study/ (폰·PC 브라우저)

## 로컬 실행

```bash
python -m http.server 8000
# http://localhost:8000
```

## 구조

- `index.html`, `css/style.css`, `js/app.js` — 웹앱 (문제 풀기 · 오답노트 · 정리 노트)
- `data/questions.js` — 문제 은행. `D`가 항목 배열, `P`가 항목별 출제 예상 파트(같은 순서), `G`가 보기 풀이(품사·뜻), `R`이 문제 옆에 띄우는 참고 표
- `data/words.js` — 단어집. `W`에 `"DAY 3": [[단어, 뜻], ...]`를 이어 붙이면 단어 암기 탭에 자동으로 나온다(외우기 = 순서대로 뜻 같이, 랜덤 = 섞어서 뜻 가리고)

## 문제 추가

`data/questions.js`의 `D` 끝에 항목을 추가하고 `P`에도 같은 위치에 한 줄 추가한다. 보기 배열은 **첫 번째가 정답**이다(화면에서 섞임).

```js
{c:"분류",r:"R의 표 이름",t:"핵심 (답)",e:"설명",
 x:[["Sentence with ------- blank.",["정답","오답","오답","오답"],"<b>해석</b> ...<br><b>왜 답인가</b> ..."]]}
```

## 캐릭터 그림 출처

`images/pets/`의 움직이는 그림은 [heelee912/chiikawa-dots-pets](https://github.com/heelee912/chiikawa-dots-pets)의 팬 제작 모션입니다. 비공식 팬 제작물이며, 치이카와 캐릭터와 이름의 권리는 원작자 나가노(ナガノ)와 각 권리자에게 있습니다. 상업적으로 쓰지 않으며, 권리자나 제작자의 요청이 있으면 바로 내립니다.

`images/pets/furuhonya/hq-*.webp` 5장(카니)은 사이트 주인이 사용 허락을 받아 제공한 그림입니다.

## 방명록 · 공부 순위 연결 (Firebase)

1. [Firebase 콘솔](https://console.firebase.google.com)에서 프로젝트를 만들고 **Firestore Database**를 만든다.
2. Firestore **규칙** 탭에 `firestore.rules` 내용을 붙여 넣고 게시한다.
3. 프로젝트 설정 → 내 앱 → 웹 앱을 추가하고, 나오는 `firebaseConfig`를 `js/config.js`의 `FIREBASE_CONFIG`에 넣는다.

`FIREBASE_CONFIG`가 `null`이면 두 화면에는 "연결 전" 안내만 나온다. 공부 시간은 집중 타이머가 센 시간(초)이다.
