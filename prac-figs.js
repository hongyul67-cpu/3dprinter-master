/* ══════════════════════════════════════════════════════════════
   3D프린터 마스터 — 실기 그림 모음 (prac-figs.js) · 상자 F · 2026-12-04
   공용 그리기 도우미 links/fig.js 를 쓴다. practical.html 이 fig.js → prac-data.js → 이 파일 순으로 부른다.

   · 쪽 그림(크롭) 없음 — 공개문제 · 교재가 「무단 복제 금지」라 모두 직접 그린 약도다.
   · 공통 배우기 그림 : p_exam · p_flow · p_read · p_cmds · p_mate · p_fit · p_engrave · p_slicer · p_level · p_post
   · 공개도면 그림     : d01_p1 · d01_p2 · d01_asm … d03_asm  (주요 치수만 — 실제 시험 도면을 늘 같이 볼 것)

   ■ 도면 그리기 도우미 PRAC3D.kit(ox, oy, s) — G · H 도 이것으로 그린다
     ox, oy = 그 투상도의 원점(0,0 mm)이 놓일 화면 좌표(px), s = 1mm 당 px. **y 는 위가 +** (도면처럼).
     k.shape(cmds,{fill})  외형(채움) · k.edge(cmds,{dash})  선만 · cmds = [['M',x,y],['L',x,y],['A',r,sweep,x,y,large],['Z']]
                           A 의 sweep : 도면(위가 +)에서 **시계 방향이면 1**, 반시계면 0
     k.line · k.hid(숨은선) · k.cl(중심선) · k.circ(cx,cy,r,{fill,dash}) · k.rect(x1,y1,x2,y2,{fill})
     k.dh(x1,y1,x2,y2, yd, '38')   가로 치수 — 두 점에서 높이 yd(mm)의 치수선까지 보조선
     k.dv(x1,y1,x2,y2, xd, '23')   세로 치수 — 두 점에서 x=xd(mm)의 치수선까지 보조선
     k.lead(x,y, dx,dy, 'R10')     지시선 — 점(mm)에서 dx,dy(px) 떨어진 곳에 글자
     k.t(x,y,'글자',{size,b,c,a})  글자(mm 좌표)
   ══════════════════════════════════════════════════════════════ */
(function () {
  var F = window.FIG, P = window.PRAC3D;
  if (!F || !P) return;
  var C = F.C;
  var PART1 = C.blueL, PART2 = C.orangeL, PAPER = '#f8fafc';
  function n(v) { return Math.round(v * 10) / 10; }

  /* ── 도면 그리기 도우미 ─────────────────────────────── */
  function Kit(ox, oy, s) {
    var k = { s: s };
    k.X = function (x) { return ox + x * s; };
    k.Y = function (y) { return oy - y * s; };
    k.d = function (cmds) {
      return cmds.map(function (c) {
        if (c[0] === 'Z') return 'Z';
        if (c[0] === 'A') return 'A' + n(c[1] * s) + ',' + n(c[1] * s) + ' 0 ' + (c[5] ? 1 : 0) + ' ' + c[2] + ' ' + n(k.X(c[3])) + ',' + n(k.Y(c[4]));
        return c[0] + n(k.X(c[1])) + ',' + n(k.Y(c[2]));
      }).join(' ');
    };
    k.shape = function (cmds, o) { o = o || {}; return F.path(k.d(cmds), { w: o.w || 2.2, fill: o.fill || PAPER, c: o.c }); };
    k.edge = function (cmds, o) { o = o || {}; return F.path(k.d(cmds), { w: o.w || 2.2, c: o.c, dash: o.dash }); };
    k.line = function (x1, y1, x2, y2, o) { o = o || {}; return F.line(k.X(x1), k.Y(y1), k.X(x2), k.Y(y2), { w: o.w || 2.2, c: o.c, dash: o.dash }); };
    k.hid = function (x1, y1, x2, y2) { return k.line(x1, y1, x2, y2, { w: 1.3, c: C.sub, dash: '5 4' }); };
    k.cl = function (x1, y1, x2, y2) { return k.line(x1, y1, x2, y2, { w: 1, c: C.line, dash: 'center' }); };
    k.circ = function (cx, cy, r, o) {
      o = o || {};
      return '<circle cx="' + n(k.X(cx)) + '" cy="' + n(k.Y(cy)) + '" r="' + n(r * s) + '" fill="' + (o.fill || 'none') +
        '" stroke="' + (o.c || C.ink) + '" stroke-width="' + (o.w || 1.8) + '"' + (o.dash ? ' stroke-dasharray="5 4"' : '') + '/>';
    };
    k.rect = function (x1, y1, x2, y2, o) { return k.shape([['M', x1, y1], ['L', x2, y1], ['L', x2, y2], ['L', x1, y2], ['Z']], o); };
    k.t = function (x, y, txt, o) { return F.t(k.X(x), k.Y(y), txt, Object.assign({ size: 14 }, o || {})); };
    k.lead = function (x, y, dx, dy, txt, o) { return F.callout(k.X(x), k.Y(y), k.X(x) + dx, k.Y(y) + dy, txt, Object.assign({ size: 14 }, o || {})); };
    function ext(px, py, qx, qy) {           /* 보조선 — 부품에서 3px 떨어져 치수선 5px 너머까지 */
      var dx = qx - px, dy = qy - py, L = Math.sqrt(dx * dx + dy * dy) || 1;
      return F.line(px + dx / L * 3, py + dy / L * 3, qx + dx / L * 5, qy + dy / L * 5, { c: C.ink, w: 0.9 });
    }
    k.dh = function (x1, y1, x2, y2, yd, txt, o) {
      o = o || {};
      var Yd = k.Y(yd), a = k.X(x1), b = k.X(x2);
      return ext(a, k.Y(y1), a, Yd) + ext(b, k.Y(y2), b, Yd) +
        F.arrow(a, Yd, b, Yd, { c: C.ink, w: 1, head: 8, both: true }) +
        F.t((a + b) / 2, Yd - 9, txt, { size: o.size || 14, a: 'm', c: o.c || C.ink, b: o.b });
    };
    k.dv = function (x1, y1, x2, y2, xd, txt, o) {
      o = o || {};
      var Xd = k.X(xd), a = k.Y(y1), b = k.Y(y2), mx = Xd - 9, my = (a + b) / 2;
      return ext(k.X(x1), a, Xd, a) + ext(k.X(x2), b, Xd, b) +
        F.arrow(Xd, a, Xd, b, { c: C.ink, w: 1, head: 8, both: true }) +
        '<g transform="rotate(-90 ' + n(mx) + ' ' + n(my) + ')">' + F.t(mx, my, txt, { size: o.size || 14, a: 'm', c: o.c || C.ink, b: o.b }) + '</g>';
    };
    return k;
  }
  P.kit = Kit;

  function title(x, y, s, o) { return F.t(x, y, s, Object.assign({ size: 15, b: 1, c: C.sub }, o || {})); }
  function partTag(x, y, k) { return '<circle cx="' + x + '" cy="' + y + '" r="13" fill="#fff" stroke="' + C.ink + '" stroke-width="1.5"/>' + F.t(x, y + 0.5, k, { size: 15, a: 'm', halo: false }); }
  function note(x, y, s) { return F.t(x, y, s, { size: 12.5, c: C.sub }); }

  /* ══ 공통 배우기 그림 ═══════════════════════════════════ */
  P.fig('p_exam', { cap: '실기 3시간 — [시험 1] 의 슬라이싱 파일을 [시험 2] 에서 그대로 출력한다', draw: function () {
    function lane(x, fill, head, steps) {
      var s = F.box(x, 46, 228, 150, { fill: fill, r: 14, w: 1.4 }) + F.t(x + 114, 70, head, { size: 16, b: 1, a: 'm' });
      steps.forEach(function (st, i) {
        var y = 96 + i * 32;
        s += F.box(x + 24, y, 180, 26, { fill: '#fff', r: 8, w: 1.2, label: st, size: 14, b: 0 });
        if (i) s += F.arrow(x + 114, y - 6, x + 114, y, { head: 7, w: 1.4 });
      });
      return s;
    }
    return F.svg(520, 236, lane(16, C.blueL, '[시험 1] 3D모델링 · 1시간', ['3D모델링 (① ② · A·B · 각인)', '어셈블리 → STP · STL', '슬라이싱 (1시간 20분 이내)']) +
      lane(276, C.greenL, '[시험 2] 3D프린팅 · 2시간', ['3D프린터 세팅', '3D프린팅 (1:1 · 조립 상태)', '후처리 (서포트 · 정리)']) +
      F.arrow(246, 182, 274, 182, { c: C.blue, w: 2.4 }) + F.t(260, 166, '출력 파일', { size: 12, a: 'm', c: C.blue, b: 1 }) +
      F.t(260, 218, '100점 만점 60점 합격 · 두 시험 중 하나라도 0점이면 실격', { size: 14, a: 'm', c: C.red, b: 1 }));
  } });

  P.fig('p_flow', { cap: '[시험 1] 파일 흐름 — 비번호가 02 일 때', draw: function () {
    var s = '', B = function (x, y, w, lab, fill) { return F.box(x, y, w, 36, { fill: fill || '#fff', r: 9, w: 1.4, label: lab, size: 14, b: 1 }); };
    s += B(14, 40, 92, '📁 02 폴더', C.yellowL) + F.arrow(108, 58, 128, 58, { head: 8 });
    s += B(130, 40, 82, '1.ipt') + F.t(171, 88, '부품 ①', { size: 12, a: 'm', c: C.sub });
    s += B(222, 40, 82, '2.ipt') + F.t(263, 88, '부품 ②', { size: 12, a: 'm', c: C.sub });
    s += F.arrow(306, 58, 330, 58, { head: 8 }) + B(332, 40, 98, '02.iam', C.blueL) + F.t(381, 88, '어셈블리', { size: 12, a: 'm', c: C.sub });
    s += F.route([[381, 78], [381, 108], [120, 108], [120, 132]], { head: 8, w: 1.6 }) + F.route([[381, 108], [300, 108], [300, 132]], { head: 8, w: 1.6 });
    s += B(64, 134, 112, '02.stp', C.greenL) + F.t(120, 184, '채점용 · 각인 확인', { size: 12, a: 'm', c: C.green, b: 1 });
    s += B(244, 134, 112, '02.stl') + F.arrow(358, 152, 382, 152, { head: 8 });
    s += B(384, 134, 120, '슬라이서', C.purpleL) + F.arrow(444, 172, 444, 198, { head: 8 });
    s += B(384, 200, 120, '02.gcode 등', C.orangeL) + F.t(380, 254, '예상 시간 확인받기 → USB · SD 제출', { size: 13, a: 'e', c: C.red, b: 1 });
    return F.svg(520, 270, s);
  } });

  P.fig('p_read', { cap: '도면에서 먼저 볼 것 — 부품 번호 · 척도 NS · A·B · 주서 · 괄호 치수 · 각인 자리', draw: function () {
    var k = Kit(70, 210, 4.2), s = '';
    s += k.shape([['M', 0, 0], ['L', 40, 0], ['L', 40, 30], ['L', 28, 30], ['L', 28, 12], ['L', 0, 12], ['Z']]);
    s += k.t(34, 22, '01', { size: 15, b: 1, c: C.sub });
    s += k.dh(0, 0, 40, 0, -7, '40') + k.dv(40, 0, 40, 30, 47, '(30)') + k.dv(0, 0, 0, 12, -6, 'A', { c: C.red, b: 1 });
    s += partTag(54, 54, '①');
    s += F.callout(213, 120, 300, 70, '각인 자리(「01」)', { a: 's' });
    s += F.callout(46, 176, 300, 104, 'A · B = 내가 정하는 치수', { a: 's', tc: C.red });
    s += F.callout(238, 85, 300, 138, '( ) = 참고 치수', { a: 's' });
    s += F.box(330, 172, 170, 62, { fill: '#fff', r: 6, w: 1.2 }) + F.t(342, 190, '주서', { size: 13, b: 1, a: 's' }) +
      F.t(342, 214, '1. 지시 없는 라운드 R3', { size: 12.5, a: 's' });
    s += F.box(330, 26, 170, 30, { fill: '#fff', r: 6, w: 1.2, label: '척도  NS', size: 14 });
    return F.svg(520, 260, s);
  } });

  P.fig('p_cmds', { cap: '자주 쓰는 명령 넷 — 돌출 · 회전은 모양을 만들고, 모깎기 · 모따기는 모서리를 다듬는다', draw: function () {
    var s = '';
    function panel(x, y, head) { return F.box(x, y, 244, 128, { fill: '#fff', r: 10, w: 1.2 }) + F.t(x + 12, y + 18, head, { size: 15, b: 1, a: 's' }); }
    /* 돌출 */
    s += panel(12, 12, '돌출');
    s += F.poly([[40, 112], [100, 112], [120, 98], [60, 98]], { close: 1, fill: C.blueL, w: 1.4 }) + F.arrow(80, 96, 80, 60, { c: C.blue, w: 2, head: 9 });
    s += F.poly([[150, 116], [200, 116], [220, 102], [170, 102]], { close: 1, fill: C.blueL, w: 1.4 }) +
      F.poly([[150, 116], [150, 66], [200, 66], [200, 116]], { close: 1, fill: '#eef4ff', w: 1.6 }) +
      F.poly([[200, 116], [220, 102], [220, 52], [200, 66]], { close: 1, fill: '#dde8fb', w: 1.6 }) + F.poly([[150, 66], [170, 52], [220, 52], [200, 66]], { close: 1, fill: '#f4f8ff', w: 1.6 });
    /* 회전 */
    s += panel(264, 12, '회전');
    s += F.line(300, 40, 300, 124, { c: C.red, w: 1.2, dash: 'center' }) + F.poly([[300, 54], [324, 54], [324, 76], [314, 76], [314, 112], [300, 112]], { close: 1, fill: C.blueL, w: 1.4 });
    s += F.path('M336,84 A22,10 0 1 1 336,86', { c: C.blue, w: 1.6 }) + F.arrow(338, 92, 330, 92, { c: C.blue, head: 7, w: 1.4 });
    s += '<ellipse cx="440" cy="56" rx="26" ry="8" fill="#f4f8ff" stroke="#1f2937" stroke-width="1.6"/>' +
      F.path('M414,56 L414,78 A26,8 0 0 0 466,78 L466,56', { w: 1.6, fill: '#eef4ff' }) +
      F.path('M426,80 L426,112 A14,5 0 0 0 454,112 L454,80', { w: 1.6, fill: '#eef4ff' });
    /* 모깎기 */
    s += panel(12, 152, '모깎기 (R)');
    s += F.path('M44,262 L44,200 L104,200', { w: 2.2 }) + F.arrow(118, 230, 146, 230, { head: 8 }) +
      F.path('M164,262 L164,222 A22,22 0 0 1 186,200 L224,200', { w: 2.2, c: C.blue }) + F.t(196, 232, 'R', { size: 15, b: 1, c: C.blue, a: 'm' });
    /* 모따기 */
    s += panel(264, 152, '모따기 (C)');
    s += F.path('M296,262 L296,200 L356,200', { w: 2.2 }) + F.arrow(370, 230, 398, 230, { head: 8 }) +
      F.path('M416,262 L416,222 L438,200 L476,200', { w: 2.2, c: C.blue }) + F.t(446, 232, 'C · 45°', { size: 14, b: 1, c: C.blue, a: 'm' });
    return F.svg(520, 294, s);
  } });

  P.fig('p_mate', { cap: '조립 구속 — 메이트는 마주 보게, 플러시는 같은 쪽을 보게, 삽입은 핀과 구멍을 한 번에', draw: function () {
    var s = '';
    function panel(x, head) { return F.box(x, 14, 160, 190, { fill: '#fff', r: 10, w: 1.2 }) + F.t(x + 80, 34, head, { size: 15, b: 1, a: 'm' }); }
    s += panel(10, '메이트');
    s += F.box(30, 60, 50, 70, { fill: C.blueL, r: 2, w: 1.6 }) + F.box(102, 60, 50, 70, { fill: C.orangeL, r: 2, w: 1.6 });
    s += F.arrow(64, 150, 82, 150, { c: C.blue, head: 8 }) + F.arrow(118, 150, 100, 150, { c: C.orange, head: 8 }) + F.t(90, 178, '면이 서로 마주 봄', { size: 12.5, a: 'm', c: C.sub });
    s += panel(180, '메이트 · 플러시');
    s += F.box(200, 80, 50, 60, { fill: C.blueL, r: 2, w: 1.6 }) + F.box(262, 80, 50, 60, { fill: C.orangeL, r: 2, w: 1.6 });
    s += F.line(194, 80, 318, 80, { c: C.green, w: 1.2, dash: '4 3' }) + F.arrow(225, 76, 225, 54, { c: C.blue, head: 8 }) + F.arrow(287, 76, 287, 54, { c: C.orange, head: 8 });
    s += F.t(260, 178, '면이 같은 쪽을 봄', { size: 12.5, a: 'm', c: C.sub });
    s += panel(350, '삽입');
    s += F.box(370, 112, 120, 48, { fill: C.blueL, r: 2, w: 1.6 }) + '<rect x="418" y="112" width="24" height="48" fill="#fff" stroke="#1f2937" stroke-width="1.2" stroke-dasharray="4 3"/>';
    s += F.box(421, 52, 18, 46, { fill: C.orangeL, r: 3, w: 1.6 }) + F.line(430, 44, 430, 168, { c: C.red, w: 1, dash: 'center' }) + F.arrow(452, 74, 452, 104, { c: C.orange, head: 8 });
    s += F.t(430, 184, '축 + 면을 한 번에', { size: 12.5, a: 'm', c: C.sub });
    return F.svg(520, 218, s);
  } });

  P.fig('p_fit', { cap: '조립부 공차 — 들어가는 쪽을 1 작게 하면 양쪽에 0.5 씩 틈이 생겨 움직인다', draw: function () {
    var s = '';
    function slot(x, w, ok) {
      var g = '';
      g += F.box(x, 70, 70, 70, { fill: C.blueL, r: 0, w: 1.6 }) + F.box(x + 150, 70, 70, 70, { fill: C.blueL, r: 0, w: 1.6 });
      var nx = x + 70 + (80 - w) / 2;
      g += F.box(nx, 40, w, 130, { fill: ok ? C.orangeL : '#fecaca', r: 0, w: 1.6 });
      return g;
    }
    s += F.t(130, 26, '목 8 · 홈 8 (기준 그대로)', { size: 15, b: 1, a: 'm' }) + slot(20, 80, false);
    s += F.t(130, 196, '✗ 틈 0 → 녹아 붙는다', { size: 15, b: 1, a: 'm', c: C.red });
    s += F.t(390, 26, '목 7 · 홈 8 (A = 기준 − 1)', { size: 15, b: 1, a: 'm' }) + slot(280, 70, true);
    s += F.callout(352, 120, 330, 186, '0.5', { a: 'm', tc: C.green, b: 1 }) + F.callout(428, 120, 452, 186, '0.5', { a: 'm', tc: C.green, b: 1 });
    s += F.t(390, 214, '✓ 움직인다', { size: 15, b: 1, a: 'm', c: C.green });
    return F.svg(520, 228, s);
  } });

  P.fig('p_engrave', { cap: '비번호는 음각 — 면 안으로 파 들어간 글자', draw: function () {
    var s = '';
    s += F.t(130, 28, '음각 ✓', { size: 16, b: 1, a: 'm', c: C.green }) + F.t(390, 28, '양각 ✗ (실격)', { size: 16, b: 1, a: 'm', c: C.red });
    s += F.path('M30,80 L100,80 L100,100 L118,100 L118,80 L142,80 L142,100 L160,100 L160,80 L230,80 L230,150 L30,150 Z', { fill: C.orangeL, w: 1.8 });
    s += F.callout(109, 96, 150, 182, '글자 자리가 파여 있다', { a: 'm' });
    s += F.path('M290,100 L360,100 L360,80 L378,80 L378,100 L402,100 L402,80 L420,80 L420,100 L490,100 L490,150 L290,150 Z', { fill: '#fecaca', w: 1.8 });
    s += F.callout(369, 84, 410, 182, '글자가 튀어나와 있다', { a: 'm' });
    s += F.t(130, 66, '0 2', { size: 13, a: 'm', c: C.sub }) + F.t(390, 66, '0 2', { size: 13, a: 'm', c: C.sub });
    return F.svg(520, 200, s);
  } });

  P.fig('p_slicer', { cap: '시간을 줄이는 두 손잡이 — 레이어 높이와 채우기 밀도', draw: function () {
    var s = '';
    function stack(x, h, k, lab) {
      var g = '';
      for (var i = 0; i < k; i++) g += F.box(x, 170 - (i + 1) * h, 90, h, { fill: i % 2 ? C.blueL : '#eef4ff', r: 0, w: 0.8 });
      return g + F.t(x + 45, 190, lab, { size: 13, a: 'm', b: 1 });
    }
    s += F.t(130, 26, '레이어 높이', { size: 15, b: 1, a: 'm' });
    s += stack(30, 8, 12, '0.2 · 느림 · 매끈') + stack(140, 12, 8, '0.3 · 빠름 · 거칢');
    s += F.t(390, 26, '채우기(인필) 밀도', { size: 15, b: 1, a: 'm' });
    s += F.box(290, 74, 90, 90, { fill: '#fff', r: 0, w: 2 });
    for (var i = 1; i < 5; i++) s += F.line(290 + i * 18, 74, 290 + i * 18, 164, { w: 1, c: C.blue }) + F.line(290, 74 + i * 18, 380, 74 + i * 18, { w: 1, c: C.blue });
    s += F.box(400, 74, 90, 90, { fill: C.blue, r: 0, w: 2 });
    s += F.t(335, 190, '20% · 빠름', { size: 13, a: 'm', b: 1 }) + F.t(445, 190, '100% · 느림', { size: 13, a: 'm', b: 1 });
    s += F.t(260, 220, '크기(배율)는 손잡이가 아니다 — 늘 1:1', { size: 13.5, a: 'm', c: C.red, b: 1 });
    return F.svg(520, 236, s);
  } });

  P.fig('p_level', { cap: '베드 레벨링 — 노즐 아래 종이 한 장이 살짝 걸리는 정도', draw: function () {
    var s = '';
    function rig(x, gap, head, c) {
      var g = F.t(x + 70, 28, head, { size: 15, b: 1, a: 'm', c: c });
      g += F.poly([[x + 52, 60], [x + 88, 60], [x + 88, 92], [x + 78, 92], [x + 70, 108 - 6], [x + 62, 92], [x + 52, 92]], { close: 1, fill: C.grayM, w: 1.4 });
      var by = 104 + gap;
      g += F.box(x + 10, by, 120, 12, { fill: C.grayM, r: 2, w: 1 });
      if (gap > 0 && gap < 20) g += F.line(x + 24, by - 1.5, x + 116, by - 1.5, { c: C.orange, w: 2.6 });
      return g;
    }
    s += rig(14, 0, '✗ 너무 붙음', C.red) + F.t(84, 150, '필라멘트가 안 나온다', { size: 12.5, a: 'm', c: C.sub });
    s += rig(188, 4, '✓ 알맞음', C.green) + F.t(258, 150, '종이가 살짝 걸린다', { size: 12.5, a: 'm', c: C.sub });
    s += rig(362, 28, '✗ 너무 뜸', C.red) + F.t(432, 158, '첫 층이 안 붙는다', { size: 12.5, a: 'm', c: C.sub });
    return F.svg(520, 176, s);
  } });

  P.fig('p_post', { cap: '후처리 — 서포트를 다 떼고, 움직임을 확인하고, 프린터를 정리한다', draw: function () {
    var s = '';
    function part(x, sup) {
      var g = F.box(x, 70, 96, 30, { fill: C.orangeL, r: 3, w: 1.6 }) + F.box(x + 66, 100, 30, 50, { fill: C.orangeL, r: 3, w: 1.6 });
      if (sup) for (var i = 0; i < 5; i++) g += F.line(x + 8 + i * 12, 102, x + 8 + i * 12, 150, { c: C.sub, w: 1.4, dash: '3 2' });
      return g + F.box(x - 10, 150, 116, 8, { fill: C.grayM, r: 2, w: 1 });
    }
    s += F.t(70, 30, '① 출력 끝', { size: 15, b: 1, a: 'm' }) + part(22, true) + F.t(70, 182, '서포트(점선)', { size: 12.5, a: 'm', c: C.sub });
    s += F.arrow(150, 110, 182, 110, { head: 9 });
    s += F.t(256, 30, '② 서포트 떼기', { size: 15, b: 1, a: 'm' }) + part(208, false) + F.t(256, 182, '보호장갑 · 니퍼', { size: 12.5, a: 'm', c: C.sub });
    s += F.arrow(336, 110, 368, 110, { head: 9 });
    s += F.t(440, 30, '③ 움직여 보기', { size: 15, b: 1, a: 'm' }) + part(392, false) + F.arrow(410, 60, 470, 60, { c: C.green, both: true, head: 8 }) +
      F.t(440, 182, '도면 동작 범위 100%', { size: 12.5, a: 'm', c: C.green, b: 1 });
    return F.svg(520, 200, s);
  } });

  /* ══ 공개도면 01 — 홈 따라 미끄러지는 버섯 핀 ═══════════════ */
  P.fig('d01_p1', { cap: '공개도면 01 부품 ① ㄴ자 받침 — 직접 그린 약도(좌측면도 · 정면도 · 평면도, 주요 치수만)', draw: function () {
    var F1 = Kit(222, 338, 4.4), L = Kit(64, 338, 4.4), T = Kit(222, 196, 4.4), s = '';
    /* 평면도 */
    s += T.shape([['M', 10, 0], ['L', 38, 0], ['L', 38, 20], ['L', 10, 20], ['A', 10, 0, 10, 0], ['Z']]);
    s += T.line(30, 0, 30, 20, { w: 1.8 }) + T.edge([['M', 30, 6], ['L', 10, 6], ['L', 10, 14], ['L', 30, 14]], { w: 1.8 });
    s += T.cl(-3, 10, 41, 10) + T.cl(10, -3, 10, 23);
    s += T.dh(10, 20, 30, 20, 25, '20') + T.dv(10, 0, 10, 20, -6, '20') + T.dv(20, 6, 20, 14, 4, '8');
    s += T.lead(10 - 7.07, 10 + 7.07, -26, -16, 'R10');
    /* 정면도 */
    s += F1.shape([['M', 0, 0], ['L', 33, 0], ['L', 38, 5], ['L', 38, 23], ['L', 30, 23], ['L', 30, 10], ['L', 3, 10], ['A', 3, 0, 0, 7], ['Z']]);
    s += F1.hid(10, 0, 10, 10) + F1.hid(30, 0, 30, 10) + F1.hid(30, 14, 38, 14) + F1.hid(30, 20, 38, 20) + F1.cl(27, 17, 41, 17);
    s += F1.dh(0, 0, 38, 0, -7, '38') + F1.dv(38, 0, 38, 23, 45, '23') + F1.dh(30, 23, 38, 23, 27, '8');
    s += F1.dv(0, 0, 0, 10, -4, 'B', { c: C.red, b: 1 }) + F1.lead(35.5, 2.5, 18, 22, 'C5');
    /* 좌측면도 */
    s += L.shape([['M', 0, 0], ['L', 20, 0], ['L', 20, 17], ['A', 6, 0, 14, 23], ['L', 6, 23], ['A', 6, 0, 0, 17], ['Z']]);
    s += L.edge([['M', 0, 7], ['A', 3, 1, 3, 10], ['L', 17, 10], ['A', 3, 1, 20, 7]], { w: 1.6 });
    s += L.edge([['M', 6, 20], ['L', 14, 20], ['A', 3, 1, 14, 14], ['L', 6, 14], ['A', 3, 1, 6, 20], ['Z']], { w: 1.8 });
    s += L.hid(6, 0, 6, 10) + L.hid(14, 0, 14, 10) + L.cl(10, -3, 10, 26) + L.cl(2, 17, 18, 17);
    s += L.dv(0, 0, 6, 17, -5, '17') + L.dh(6, 20, 14, 20, 28, '8') + L.lead(18.2, 21.2, 20, -14, 'R6');
    s += partTag(36, 46, '①') + note(16, 390, '주서: 지시 없는 라운드 R3 · B = 수험자가 정함');
    return F.svg(470, 404, s);
  } });

  P.fig('d01_p2', { cap: '공개도면 01 부품 ② 버섯 모양 핀 — 정면도 · 우측면도(약도). 머리 넓은 면에 비번호 음각', draw: function () {
    var Fv = Kit(150, 320, 5), R = Kit(300, 320, 5), s = '';
    s += Fv.shape([['M', -7.5, 0], ['L', 7.5, 0], ['L', 7.5, 5], ['L', 4, 5], ['L', 4, 15], ['L', 10, 15], ['L', 10, 25], ['A', 5, 0, 5, 30],
      ['L', -5, 30], ['A', 5, 0, -10, 25], ['L', -10, 15], ['L', -4, 15], ['L', -4, 5], ['L', -7.5, 5], ['Z']]);
    s += Fv.cl(0, -3, 0, 33) + Fv.t(0, 22, '01', { size: 20, b: 1, c: C.sub, a: 'm' });
    s += Fv.dh(-10, 30, 10, 30, 35, '20') + Fv.dh(-4, 5, 4, 5, -4, 'A', { c: C.red, b: 1 }) + Fv.dh(-7.5, 0, 7.5, 0, -10, '15');
    s += Fv.dv(7.5, 5, 7.5, 15, 15, '10') + Fv.dv(7.5, 0, 7.5, 5, 15, '5') + Fv.lead(8.5, 28.5, 22, -14, '2×R5');
    s += Fv.lead(-3, 21, -58, -30, '비번호 음각', { tc: C.green, b: 1 });
    s += R.rect(0, 0, 8, 30) + R.line(0, 5, 8, 5, { w: 1.6 }) + R.line(0, 15, 8, 15, { w: 1.6 });
    s += R.dh(0, 30, 8, 30, 35, '8') + R.dv(8, 0, 8, 30, 16, '30');
    s += partTag(34, 40, '②');
    return F.svg(440, 380, s);
  } });

  P.fig('d01_asm', { cap: '공개도면 01 조립부(홈을 가로로 자른 모습) — A · B 를 1 씩 줄여 틈 0.5 (틈은 크게 그림)', draw: function () {
    var k = Kit(190, 240, 8), s = '';
    s += k.rect(-16, 0, -4, 9, { fill: PART1 }) + k.rect(4, 0, 16, 9, { fill: PART1 });
    s += k.shape([['M', -7.5, -5.5], ['L', 7.5, -5.5], ['L', 7.5, -0.5], ['L', 3.5, -0.5], ['L', 3.5, 9.5], ['L', 10, 9.5], ['L', 10, 19.5], ['A', 5, 0, 5, 24.5],
      ['L', -5, 24.5], ['A', 5, 0, -10, 19.5], ['L', -10, 9.5], ['L', -3.5, 9.5], ['L', -3.5, -0.5], ['L', -7.5, -0.5], ['Z']], { fill: PART2 });
    s += k.cl(0, -8, 0, 27);
    s += k.lead(-13, 4.5, -10, 50, '부품① 바닥판', { a: 's' }) + k.lead(8, 17, 40, -24, '부품② 머리', { a: 's' });
    s += k.lead(3.75, 4.5, 120, -70, '틈 0.5', { tc: C.green, b: 1, a: 's' }) + k.lead(6, -0.25, 0, 52, '틈 0.5', { tc: C.green, b: 1, a: 'm' });
    s += F.box(336, 226, 172, 78, { fill: '#fff', r: 8, w: 1.2 }) +
      F.t(348, 250, 'A = 홈 8 − 1 = 7', { size: 14, b: 1, a: 's', c: C.red }) + F.t(348, 280, 'B = 틈 10 − 1 = 9', { size: 14, b: 1, a: 's', c: C.red });
    return F.svg(520, 320, s);
  } });

  /* ══ 공개도면 02 — 꺾인 홈을 따라가는 포크 ═══════════════ */
  P.fig('d02_p1', { cap: '공개도면 02 부품 ① 꺾인 홈 팔 — 평면도 · 정면도(약도, 주요 치수만)', draw: function () {
    var T = Kit(110, 128, 5), Fv = Kit(110, 316, 5), s = '';
    /* 평면도 : 블록 폭 16 · 팔 두께 6 */
    s += T.shape([['M', 0, -8], ['L', 8, -8], ['L', 8, -3], ['L', 38, -3], ['L', 38, 3], ['L', 8, 3], ['L', 8, 8], ['L', 0, 8], ['Z']]);
    s += T.hid(1.5, -8, 1.5, 8) + T.hid(6.5, -8, 6.5, 8) + T.cl(-3, 0, 41, 0) + T.cl(14, -5, 14, 5) + T.cl(31, -5, 31, 5);
    s += T.dv(8, 8, 8, -8, 52, '16') + T.dv(38, 3, 38, -3, 43, '6');
    s += partTag(28, 42, '①');
    /* 정면도 */
    s += Fv.shape([['M', 0, 5], ['L', 0, 14], ['L', 20, 14], ['A', 4, 0, 24, 18], ['L', 38, 18], ['L', 38, 14], ['A', 14, 1, 24, 0], ['L', 5, 0], ['Z']]);
    s += Fv.line(3, 14, 8, 9, { w: 1.6 }) + Fv.line(8, 9, 8, 0, { w: 1.6 });
    s += Fv.circ(4, 6, 2.5);
    s += Fv.edge([['M', 14, 10], ['L', 24.76, 10], ['L', 28.88, 14.12], ['A', 3, 1, 33.12, 9.88], ['L', 27.24, 4], ['L', 14, 4], ['A', 3, 1, 14, 10], ['Z']], { w: 1.8 });
    s += Fv.cl(11, 7, 26, 7) + Fv.cl(26, 7, 33, 14) + Fv.cl(4, 3, 4, 9) + Fv.cl(1, 6, 7, 6);
    s += Fv.dh(0, 0, 38, 0, -10, '38') + Fv.dh(8, 0, 38, 0, -4.5, '30');
    s += Fv.dv(5, 0, 0, 14, -5, '14') + Fv.dv(38, 0, 38, 18, 44, '18');
    s += Fv.lead(4 - 1.8, 6 + 1.8, -40, -26, 'Ø5') + Fv.lead(33.9, 4.1, 20, 30, 'R14') + Fv.lead(21.2, 15.2, -8, -40, 'R4');
    s += Fv.lead(20, 10, 70, -60, '홈 폭 6 · 45° 꺾임', { a: 's' });
    s += note(16, 392, '주서: 지시 없는 모떼기 C5 · 라운드 R3 · 블록 끝면에 비번호 음각');
    return F.svg(470, 404, s);
  } });

  P.fig('d02_p2', { cap: '공개도면 02 부품 ② 포크 — 정면도 · 우측면도(약도). 틈 B · 핀 A 는 수험자가 정함', draw: function () {
    var Fv = Kit(130, 300, 6), R = Kit(360, 300, 6), s = '';
    s += Fv.shape([['M', -8, 0], ['L', -3, 0], ['L', -3, 23], ['L', 3, 23], ['L', 3, 0], ['L', 8, 0], ['L', 8, 28], ['L', 3, 33], ['L', -3, 33], ['L', -8, 28], ['Z']]);
    s += Fv.rect(-3, 2, 3, 8, { fill: '#fff' }) + Fv.cl(0, -3, 0, 36) + Fv.cl(-11, 5, 11, 5);
    s += Fv.dh(-8, 0, 8, 0, -9, '16') + Fv.dh(-3, 0, 3, 0, -3.5, 'B', { c: C.red, b: 1 });
    s += Fv.dv(8, 23, 8, 33, 14, '10') + Fv.dv(8, 0, 8, 33, 21, '33') + Fv.lead(-2, 5, -44, -40, 'A 핀 굵기', { tc: C.red, b: 1, a: 'e', size: 13 });
    s += Fv.lead(5.5, 30.5, 26, -16, 'C5');
    /* 우측면도 : 위 폭 6 기둥 + 아래 R8 원판 */
    s += R.shape([['M', -3, 33], ['L', 3, 33], ['L', 3, 15.42], ['A', 8, 1, -3, 15.42, 1], ['Z']]);
    s += R.circ(0, 5, 3, { dash: 1, c: C.sub, w: 1.3 }) + R.cl(0, -3, 0, 36) + R.cl(-10, 8, 10, 8);
    s += R.dh(-3, 33, 3, 33, 37, '6') + R.dv(-3, 33, 0, 5, -12, '28') + R.lead(5.66, 2.34, 34, 24, 'R8');
    s += partTag(36, 40, '②');
    return F.svg(460, 380, s);
  } });

  P.fig('d02_asm', { cap: '공개도면 02 조립부(핀을 따라 자른 모습) — 핀 A 는 1 작게, 틈 B 는 1 크게', draw: function () {
    var k = Kit(200, 160, 8.5), s = '';
    s += k.rect(-3, 3, 3, 11, { fill: PART1 }) + k.rect(-3, -11, 3, -3, { fill: PART1 });
    s += k.rect(-8, -12, -3.5, 13, { fill: PART2 }) + k.rect(3.5, -12, 8, 13, { fill: PART2 }) + k.rect(-3.5, -2.5, 3.5, 2.5, { fill: PART2 });
    s += k.cl(0, -14, 0, 15) + k.cl(-11, 0, 11, 0);
    s += k.lead(0, 9, -60, -30, '부품① 팔(두께 6)', { a: 'e' }) + k.lead(6, 11, 50, -26, '부품② 볼', { a: 's' }) + k.lead(-1, 0, -70, 40, '핀 A', { a: 'e', tc: C.red, b: 1 });
    s += k.lead(3.25, 6, 70, 10, '틈 0.5', { tc: C.green, b: 1, a: 's' }) + k.lead(1.5, 2.75, 80, 56, '틈 0.5', { tc: C.green, b: 1, a: 's' });
    s += F.box(342, 214, 166, 70, { fill: '#fff', r: 8, w: 1.2 }) +
      F.t(354, 236, 'A = 홈 6 − 1 = 5', { size: 14, b: 1, a: 's', c: C.red }) + F.t(354, 264, 'B = 팔 6 + 1 = 7', { size: 14, b: 1, a: 's', c: C.red });
    return F.svg(520, 300, s);
  } });

  /* ══ 공개도면 03 — 핀으로 도는 경첩 ═══════════════ */
  P.fig('d03_p1', { cap: '공개도면 03 부품 ① 두 장 판 — 측면도 · 정면도(약도). 막힌 곳의 경계(안쪽 벽 5 · 19)는 실제 도면을 볼 것', draw: function () {
    var S = Kit(150, 300, 5), Fv = Kit(390, 300, 5), s = '';
    s += S.shape([['M', 6, 0], ['L', 6, 26], ['L', -8.66, 43], ['A', 33, 0, -3.64, -4.77], ['A', 6, 0, 6, 0], ['Z']]);
    s += S.circ(0, 0, 3) + S.cl(-6, 0, 10, 0) + S.cl(0, -9, 0, 6);
    s += S.dh(-16.6, 21.5, 6, 26, 48, '23');
    s += S.dv(6, 26, 6, 0, 13, '26') + S.dv(-8.66, 43, 0, 0, 20, '43') + S.dv(-8.66, 43, 0, -6, 27, '(49)');
    s += S.lead(-14.4, 9, -36, 10, 'R33') + S.lead(4.24, -4.24, 22, 22, 'R6') + S.lead(-2.1, 2.1, -50, -16, 'Ø6');
    s += S.t(-6, 22, '01', { size: 18, b: 1, c: C.sub, a: 'm' });
    s += Fv.rect(-8, -6, 8, 43) + Fv.edge([['M', -4, -6], ['L', -4, 39], ['L', 4, 39], ['L', 4, -6]], { w: 1.8 });
    s += Fv.line(-8, 26, -4, 26, { w: 1.4 }) + Fv.line(4, 26, 8, 26, { w: 1.4 }) + Fv.line(-4, 19, 4, 19, { w: 1.4 });
    s += Fv.hid(-8, 3, -4, 3) + Fv.hid(-8, -3, -4, -3) + Fv.hid(4, 3, 8, 3) + Fv.hid(4, -3, 8, -3) + Fv.cl(0, -9, 0, 46) + Fv.cl(-11, 0, 11, 0);
    s += Fv.dh(-8, -6, 8, -6, -16, '16') + Fv.dh(-4, -6, 4, -6, -10.5, '8') + Fv.dv(-8, 0, -8, 19, -12, '19');
    s += partTag(36, 40, '①') + note(16, 392, '바깥 판 넓은 면(「01」 자리)에 비번호 음각');
    return F.svg(470, 404, s);
  } });

  P.fig('d03_p2', { cap: '공개도면 03 부품 ② 핀 달린 막대 — 평면도 · 정면도(약도). 몸통 두께 B · 핀 지름 A 는 수험자가 정함', draw: function () {
    var T = Kit(120, 112, 6), Fv = Kit(120, 262, 6), s = '';
    s += T.rect(0, -4, 20, 4) + T.rect(20, -3, 28, 3);
    s += T.shape([['M', 2, 4], ['L', 2, 8], ['L', 8, 8], ['L', 8, 4]]) + T.shape([['M', 2, -4], ['L', 2, -8], ['L', 8, -8], ['L', 8, -4]]);
    s += T.cl(-3, 0, 31, 0) + T.cl(5, -11, 5, 11);
    s += T.dv(2, 8, 2, -8, -10, '16') + T.dv(0, 4, 0, -4, -4, 'B', { c: C.red, b: 1 }) + T.dh(2, -8, 8, -8, -11.5, 'A', { c: C.red, b: 1 }) + T.dv(28, 3, 28, -3, 33, '6');
    s += Fv.shape([['M', 5, 5], ['L', 20, 5], ['L', 20, 4], ['L', 24, 4], ['A', 4, 1, 24, -4], ['L', 20, -4], ['L', 20, -5], ['L', 5, -5], ['A', 5, 1, 5, 5], ['Z']]);
    s += Fv.circ(5, 0, 3) + Fv.cl(-3, 0, 31, 0) + Fv.cl(5, -8, 5, 8) + Fv.cl(24, -6, 24, 6);
    s += Fv.dv(0, 5, 0, -5, -5, '10') + Fv.dh(5, -5, 20, -5, -10, '15') + Fv.dh(20, -4, 28, -4, -10, '8') + Fv.dh(0, 0, 28, 0, -16, '28');
    s += Fv.dh(20, 4, 24, 4, 10, '4') + Fv.lead(1.5, 3.5, -30, -24, 'R5') + Fv.lead(26.8, 2.8, 26, -20, 'R4');
    s += partTag(36, 40, '②');
    return F.svg(460, 380, s);
  } });

  P.fig('d03_asm', { cap: '공개도면 03 조립부(핀을 따라 자른 모습) — 핀 A · 몸통 B 를 1 씩 줄여 틈 0.5', draw: function () {
    var k = Kit(200, 150, 8.5), s = '';
    s += k.rect(-8, 3, -4, 11, { fill: PART1 }) + k.rect(-8, -9, -4, -3, { fill: PART1 }) + k.rect(4, 3, 8, 11, { fill: PART1 }) + k.rect(4, -9, 8, -3, { fill: PART1 });
    s += k.shape([['M', -8, -2.5], ['L', -3.5, -2.5], ['L', -3.5, -5], ['L', 3.5, -5], ['L', 3.5, -2.5], ['L', 8, -2.5], ['L', 8, 2.5], ['L', 3.5, 2.5], ['L', 3.5, 5],
      ['L', -3.5, 5], ['L', -3.5, 2.5], ['L', -8, 2.5], ['Z']], { fill: PART2 });
    s += k.cl(-11, 0, 11, 0) + k.cl(0, -12, 0, 13);
    s += k.lead(-6, 9, -50, -30, '부품① 판', { a: 'e' }) + k.lead(0, 4, 30, -70, '부품② 몸통 B', { a: 's', tc: C.red, b: 1 }) + k.lead(-6.5, 0, -60, 46, '핀 A', { a: 'e', tc: C.red, b: 1 });
    s += k.lead(-3.75, -4, -40, 60, '틈 0.5', { tc: C.green, b: 1, a: 'e' }) + k.lead(6, 2.75, 70, 20, '틈 0.5', { tc: C.green, b: 1, a: 's' });
    s += F.box(342, 214, 166, 70, { fill: '#fff', r: 8, w: 1.2 }) +
      F.t(354, 236, 'A = 구멍 6 − 1 = 5', { size: 14, b: 1, a: 's', c: C.red }) + F.t(354, 264, 'B = 틈 8 − 1 = 7', { size: 14, b: 1, a: 's', c: C.red });
    return F.svg(520, 300, s);
  } });
})();
