/* ══════════════════════════════════════════════════════════════
   slide-materials.js — 선생님이 띄우는 수업 슬라이드 두 벌에서 자료 열기

   ▸ 두 벌
       ① 과목 첫 화면 「📽️ 수업 슬라이드」 — lesson.js 14장 · 4단원, 첫 장 「적층가공 — 깎지 않고 쌓아 올린다」
       ② theory.html 「이론 수업 12차시」 — theory-data.js 75장, 첫 장 「1차시 · 3D프린팅이란? — 쌓아서 만든다」
   ▸ 장마다 공용 뷰어(links/board-pro.js)의 「이 장의 활동지」가 생긴다.
     그 활동지는 같은 장의 그림 · 요점 · 「같이 복습하자」 발문을 그대로 쓰는 학생 PC 화면이고,
     같은 화면에서 A4 로 인쇄한다. 여기서는 장마다 고정 주소(materialId)와 관련 자료(materials)만 붙인다.
   ▸ 주차 유인물은 센서 브래킷 SB-2 를 쓰는 다른 사례라 이름 앞에 「응용」을 붙인다.
     유인물마다 적힌 「전자칠판 N장 이어 받기」를 거꾸로 따라 그 장에 붙였다.
   ▸ 주소
       index.html?bp-slide=p3d-book-9     → 선생님 · ①벌 9장(슬라이싱)을 바로 연다
       index.html?bp-sheet=p3d-book-9     → 학생 · 9장의 PC 활동지(A4 인쇄)를 바로 연다
       theory.html?bp-slide=p3d-c8-2      → 선생님 · ②벌 8차시 2번째 장
   ▸ 학교 교안(2025이전_수업/3D프린터 「3D 프린터 운용기능사 1~8장」)의 순서
       1 개요·작업장 안전 → 2 스캐닝·출력 방식 → 3 넙스 모델링(데이터 편집·저장) → 4 엔지니어링 모델링(도면)
       → 5 SW 설정(보조물·슬라이싱·G코드) → 6 HW 설정(소재) → 7 출력용 데이터 확정 → 8 제품 출력(오류·회수)
     슬라이드는 방식·재료를 ①단원에, 안전을 ④단원 끝에 둔다. 선수 관계(방식 → 슬라이싱, 도면 → 공차,
     슬라이싱 → G코드, 출력 → 오류·후처리)는 같다.
   ══════════════════════════════════════════════════════════════ */
(function (W) {
  'use strict';
  // 기존 목차에서 공유한 s- 주소는 원래의 자동 식별자로 찾는다.
  var legacyLink = /^s-/.test(new URLSearchParams(location.search).get('bp-slide') || new URLSearchParams(location.search).get('bp-sheet') || '');
  var L = W.LESSON;
  if (!L || !L.length) return;

  var H = 'handout/';
  var R = {
    w01: ['응용 · SB-2 출력물 관찰 카드 (1주 유인물)', H + 'w01.html'],
    w02: ['응용 · SB-2 방식별 형성 과정도 (2주 유인물)', H + 'w02.html'],
    w03: ['응용 · SB-2 지지 필요 부분 표시도 (3주 유인물)', H + 'w03.html'],
    w04: ['응용 · SB-2 부품별 설계 조건표 (4주 유인물)', H + 'w04.html'],
    w05: ['응용 · SB-2 20개 출력 방식 선정표 (5주 유인물)', H + 'w05.html'],
    w06: ['응용 · SB-2.stl 두 배치 화면 (6주 유인물)', H + 'w06.html'],
    w07: ['응용 · SB-2 층별 지지 관찰 메모 (7주 유인물)', H + 'w07.html'],
    w08: ['응용 · SB-2 층 높이별 예상표 (8주 유인물)', H + 'w08.html'],
    w09: ['응용 · SB-2 내부 구조(인필) 비교표 (9주 유인물)', H + 'w09.html'],
    w10: ['응용 · SB-2 조립면 방향 판단서 (10주 유인물)', H + 'w10.html'],
    w11: ['응용 · SB-2 두 설정과 결과 예상 기록 — PETG 1,800 g (11주 유인물)', H + 'w11.html'],
    w12: ['응용 · 출력 준비 점검표 — 시작 코드 검토 (12주 유인물)', H + 'w12.html'],
    w13: ['응용 · SB-2 첫 층 관찰표 (13주 유인물)', H + 'w13.html'],
    w14: ['응용 · SB-2 이상 현상 근거표 (14주 유인물)', H + 'w14.html'],
    w15: ['응용 · SB-2 후처리 관찰 스케치 (15주 유인물)', H + 'w15.html'],
    w16: ['응용 · SB-2 형상 변형 위치도 (16주 유인물)', H + 'w16.html'],
    w17: ['응용 · SB-2 출력 점검 기록과 변경안 (17주 유인물)', H + 'w17.html'],
    m1: ['보충지 1 · 한 층을 만든 재료와 에너지 찾기(쉬운 단계·심화)', H + 'm1-plus.html'],
    m2: ['보충지 2 · 같은 높이를 두께가 다른 층으로 나누기(쉬운 단계·심화)', H + 'm2-plus.html'],
    m3: ['보충지 3 · 보이는 변화에 이름 붙이기(쉬운 단계·심화)', H + 'm3-plus.html'],
    pm: ['응용 실습 파일 · 출력 방식과 설계 조건 찾기', 'print-method.html#assignment'],
    po: ['응용 실습 파일 · 모델의 출력 방향과 설정 비교하기', 'print-orient.html#assignment'],
    pc: ['응용 실습 파일 · 출력 명령·오류·후처리·안전 함께 점검하기', 'print-check.html#assignment'],
    sb: ['응용 실습 파일 · SB-2.stl 원설계 모형 내려받기', 'files/SB-2.stl'],
    ss: ['응용 실습 파일 · SB-2 비교용 설정표(SB-2-settings.json) 내려받기', 'files/SB-2-settings.json'],
    mc: ['응용 · 교사 시범 파일 · 모터 커버 캡 MC-1.stl 내려받기', 'files/MC-1.stl'],
    pr: ['응용 · 실기 공개도면 27형 배우기(모델링 명령 순서)', 'practical.html']
  };

  /* ①벌 장 번호(1부터) : [장 제목, 이론 차시, 이론 덱 안의 자리, 관련 자료 키] — 장 제목은 lesson.js 와 대조해 둔다.
     이론 덱 자리는 theory.html 의 deckOf() 규칙(표지 다음, 7차시만 새 장 뒤)으로 센 값 — theory.html 에서 다시 대조한다. */
  var ROWS = {
    1: ['적층가공 — 깎지 않고 쌓아 올린다', 1, 2, 'w01 m1 pm'],
    2: ['프린팅 방식 — 무엇을 굳히느냐로 갈린다', 2, 2, 'w02 w05 m1 pm'],
    3: ['재료 — PLA 와 ABS 를 가르는 한 가지', 3, 2, 'w11 ss'],
    4: ['3D 스캐닝 — 실물을 데이터로 되돌린다', 4, 2, ''],
    5: ['스캔 데이터 다듬기 — 맞추고 · 합치고 · 다듬고 · 메시로', 4, 3, ''],
    6: ['데이터 포맷 — STL 이 표준인 이유와 한계', 5, 2, 'w06 sb'],
    7: ['3D 모델링 — 스케치에 구속을 걸고 살을 붙인다', 6, 2, 'pr mc'],
    8: ['도면과 공차 — 맞물리는 두 부품의 약속', 7, 4, 'w04 w10 w17 pr'],
    9: ['슬라이싱 — 출력 품질은 여기서 거의 정해진다', 8, 2, 'w03 w07 w08 w09 w11 m2 po ss'],
    10: ['G코드 · M코드 — 움직임은 G, 장치는 M', 9, 2, 'w12 pc'],
    11: ['출력 오류 — 증상만 보고 원인을 짚는다', 10, 2, 'w13 w14 w16 m3 pc'],
    12: ['후처리 — 뽑은 뒤가 진짜 마무리다', 11, 2, 'w15 pc'],
    13: ['안전 — 200℃ 노즐과 유해가스 곁에서 일한다', 12, 2, 'w12 pc'],
    14: ['호흡 보호구 — 산소부터 보고, 막을 것으로 고른다', 12, 3, '']
  };
  /* 이론 차시 이름 — theory-data.js 의 title (과목 첫 화면은 그 파일을 읽지 않는다) */
  var TITLE = { 1: '3D프린팅이란? — 쌓아서 만든다', 2: '프린팅 방식 — 무엇을 어떻게 굳히나', 3: '재료 — 소재마다 성질과 온도가 다르다',
    4: '3D 스캐닝 — 실물을 데이터로', 5: '데이터 포맷 — STL 과 친구들', 6: '3D 모델링 — 스케치에서 입체로',
    7: '도면 읽기 — 투상 · 선 · 치수 · 공차', 8: '슬라이싱 — 품질과 시간은 여기서 정해진다', 9: 'G코드 · M코드 — 프린터가 읽는 말',
    10: '출력 오류 — 증상을 보고 원인을 짚는다', 11: '회수와 후처리 — 뽑은 뒤가 진짜 마무리', 12: '안전 — 화재 · 보호구 · 응급처치' };
  var T = W.THEORY || [];
  function theoryTitle(n) { return n + '차시 · ' + TITLE[n]; }

  function keys(list) {
    var out = [];
    list.forEach(function (k) { if (k && out.indexOf(k) < 0 && R[k]) out.push(k); });
    return out;
  }
  // 장의 주제에 맞는 응용 자료 옆에 PC에서 역할을 교대하는 실습을 둔다.
  function withPair(items) {
    var more=[];
    items.forEach(function(it){
      more.push(it);
      var w=/handout\/w(\d+)\.html/.exec(it.url);
      if (w) more.push({label:'응용 · '+Number(w[1])+'주 시범과 짝 PC 실습',url:H+'class-w'+w[1]+'.html#practice'});
    });
    return more;
  }
  function practice(s) {
    var go = s.go && s.go[1] ? String(s.go[1]) : '';
    var m = go.match(/[?&]t=([a-z]+)/);
    return m ? { label: '보충 연습 · ' + s.go[0].replace(/^\S+\s/, ''), url: 'index.html?t=' + m[1] } : null;
  }

  /* 이론 수업 덱에서 ①벌 장이 놓이는 자리 — theory.html 의 deckOf() 와 같은 규칙 */
  function theoryPosition(n, bookIndex) {
    var t = T.filter(function (x) { return x.n === n; })[0];
    if (!t) return 0;
    var at = (t.use || []).indexOf(bookIndex);
    if (at < 0) return 0;
    return t.useLast ? 1 + t.slides.length + at + 1 : 1 + at + 1;
  }

  var ok = true;
  L.forEach(function (s, i) {
    var row = ROWS[i + 1];
    if (!row || row[0] !== s.t) {           /* 원고의 장이 바뀌면 엉뚱한 자료를 붙이지 않는다 */
      ok = false;
      if (W.console) console.warn('slide-materials: ' + (i + 1) + '장 제목 확인 필요 — ' + s.t);
      return;
    }
    if (!legacyLink) s.materialId = 'p3d-book-' + (i + 1);
    var items = [];
    var pos = row[2];
    if (T.length && (theoryPosition(row[1], i) !== pos || !T[row[1] - 1] || T[row[1] - 1].title !== TITLE[row[1]])) {
      ok = false;
      if (W.console) console.warn('slide-materials: 이론 ' + row[1] + '차시 자리·제목 확인 필요');
    }
    items.push({ label: '보충 설명 · 이론 수업 ' + theoryTitle(row[1]) + ' 다시 보기(정답까지 보임)', url: 'theory.html?c=' + row[1] });
    if (pos) items.push({ label: '같은 장 · 이론 수업 ' + row[1] + '차시 슬라이드에서 이 장 열기', url: 'theory.html?bp-slide=p3d-c' + row[1] + '-' + pos });
    var p = practice(s); if (p) items.push(p);
    keys(row[3].split(' ')).forEach(function (k) { items.push({ label: R[k][0], url: R[k][1] }); });
    s.materials = withPair(items);
  });

  /* ②벌 — theory.html 의 deckOf() 가 덱을 만든 뒤 부른다 */
  var BY_THEORY = {};
  Object.keys(ROWS).forEach(function (k) {
    var n = ROWS[k][1];
    (BY_THEORY[n] = BY_THEORY[n] || []).push(Number(k));
  });
  W.P3D_THEORY_MATERIALS = function (t, deck) {
    var books = BY_THEORY[t.n] || [];
    var common = [];
    books.forEach(function (b) {
      common.push({ label: '같은 개념 · 수업 슬라이드 ' + b + '장 「' + ROWS[b][0] + '」', url: 'index.html?bp-slide=p3d-book-' + b });
    });
    var p = books.length ? practice(L[books[0] - 1]) : null;
    if (p) common.push(p);
    var ks = [];
    books.forEach(function (b) { ks = ks.concat(ROWS[b][3].split(' ')); });
    keys(ks).forEach(function (k) { common.push({ label: R[k][0], url: R[k][1] }); });
    deck.forEach(function (s, j) {
      if (!legacyLink) s.materialId = 'p3d-c' + t.n + '-' + (j + 1);
      var main = L[(books[0] || 1) - 1];
      if (!(s.svg || s.img || s.fig) && main.svg) s.svg = main.svg;
      if (!s.ask && !s.ansq) s.ask = j === deck.length - 1 ? '첫 과제에서 사용할 그림의 위치와 확인할 값을 짝에게 말해 보세요.' : t.hook;
      var own = [];
      var bookAt = books.filter(function (b) { return s.t === ROWS[b][0]; })[0];
      if (bookAt) own.push({ label: '같은 장 · 수업 슬라이드 ' + bookAt + '장(과목 첫 화면 벌)', url: 'index.html?bp-slide=p3d-book-' + bookAt });
      s.materials = own.concat(common.filter(function (m) { return !bookAt || m.url !== 'index.html?bp-slide=p3d-book-' + bookAt; }));
    });
    deck.forEach(function(s){s.materials=withPair(s.materials);});
    return deck;
  };
  W.P3D_SLIDE_MATERIALS_OK = ok;
})(window);
