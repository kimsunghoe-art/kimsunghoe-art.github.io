// 지도자 — 1년 턴 국정 (v4)
// 지도자_1년턴_시제품.html에서 옮김. 계산(ECON)은 시제품 econ.js 부분, 화면은 main.js 부분. 바꾼 곳은 "v4" 주석
// 연초 결산 → 국정 회의 → (대본 장면) → 올해의 일. 4년차 끝 선거. 게임과는 window.Gov로 이어짐 (js/engine.js)
const GOV_CSS=":host{--bg:#141416;--pn:#1b1b1d;--pn2:#202023;--ln:#2c2c2f;--ln2:#3a3a3d;--tx:#e8e6df;--mu:#a9a69c;--dim:#77746b;--brass:#BA7517;--good:#8fae86;--paper:#1d1c19;--pl:#2e2b24;--pt:#cfc6ae}\n*{box-sizing:border-box}\n\nbutton{font-family:inherit}\n.fr{position:absolute;left:0;top:0;width:1280px;height:720px;background:var(--bg);overflow:hidden;font-size:15px;font-family:var(--f-body);color:var(--tx);cursor:default;user-select:none;-webkit-user-select:none}\n.tb{position:absolute;left:0;right:0;top:0;height:96px;background:#0d0d0e;border-bottom:1px solid var(--ln);padding:0 .9em;white-space:nowrap}\n.ib{position:relative;width:2.4em;height:2.4em;border:1px solid var(--ln2);border-radius:5px;background:var(--pn);color:var(--mu);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}\n.ib svg{width:1.45em;height:1.45em;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}\n.ib.on{border-color:var(--brass);color:var(--brass)}\n.ib .dot{position:absolute;right:-.3em;top:-.3em;width:.7em;height:.7em;border-radius:50%;background:var(--brass)}\n.dt{font-weight:600;margin-left:.3em}.dt small{color:var(--brass);font-weight:400;margin-left:.4em}\n.rs{color:var(--mu);cursor:default}.rs i{font-style:normal;color:var(--tx);margin-left:.25em}.rs .lo{color:var(--brass)}\n.goal{display:flex;align-items:center;gap:.5em;border:1px solid var(--ln2);border-radius:5px;padding:.2em .6em;cursor:default}.goal.lo{border-color:var(--brass)}\n.gb{position:relative;width:5em;height:.55em;background:var(--ln);border-radius:2px}.gb i{position:absolute;left:0;top:0;bottom:0;background:var(--tx)}.gb b{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--brass)}\n.steps{display:flex;align-items:center;gap:.4em;font-size:.88em;color:var(--dim)}.steps i{width:.6em;height:.6em;border-radius:50%;border:1px solid var(--ln2);display:inline-block;margin-right:.3em}\n.steps .on{color:var(--tx)}.steps .on i{background:var(--brass);border-color:var(--brass)}.steps .ok i{background:var(--mu)}\n.sb{background:var(--pn);border:1px solid var(--ln2);color:var(--mu);border-radius:4px;padding:.25em .6em;cursor:pointer;font-size:.92em}.sb:hover{color:var(--tx)}\n.lp{position:absolute;left:0;top:96px;bottom:0;width:40%;background:var(--pn);border-right:1px solid var(--ln);padding:.8em 1em 1.2em;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#3a3a3d transparent}\n.pt{font-size:1.25em;font-weight:600;margin:0 0 .3em}\n.h{font-size:.85em;color:var(--dim);margin:.9em 0 .35em;border-bottom:1px solid var(--ln);padding-bottom:.2em;display:flex;justify-content:space-between}\n.dc{display:flex;justify-content:space-between;align-items:center;gap:.6em;border:1px solid var(--ln);border-radius:4px;padding:.4em .6em;margin-top:.3em;cursor:pointer;background:var(--pn2)}\n.dc:hover{border-color:var(--tx)}.dc.lock{color:var(--dim);cursor:default}.dc.lock:hover{border-color:var(--ln)}.dc.on{border-color:var(--brass)}.dc.done{border-color:#3d4a3a;cursor:default}\n.dc .k{border:1px solid var(--ln2);border-radius:3px;font-size:.8em;padding:0 .35em;color:var(--dim);margin-right:.5em}\n.rq{font-size:.82em;color:var(--mu);text-align:right}.lock .rq{color:var(--brass)}.done .rq{color:var(--good)}\n.pv{font-size:.85em;color:var(--mu);margin:.15em 0 0 1.9em;line-height:1.55}\n.ic{display:inline-flex;align-items:center;justify-content:center;min-width:2.2em;height:2.2em;padding:0 .4em;border:1px solid #4a4a4e;margin:0 .3em .3em 0;font-size:.95em;background:#242427;cursor:default;border-radius:3px}\n.ic.n{border-color:var(--brass);color:var(--brass)}.ic.s{border-color:#8a7a52;color:#e9dfc6}\n.row{display:flex;align-items:baseline;padding:.2em 0;cursor:default}.dots{flex:1;border-bottom:1px dotted var(--ln2);margin:0 .5em;transform:translateY(-3px)}.dl{min-width:2.8em;text-align:right;font-size:.85em}\n.up{color:var(--good)}.dn{color:var(--brass)}\n.br{display:grid;grid-template-columns:5.5em 1fr 3.5em;gap:.6em;align-items:center;margin:.3em 0;cursor:default;font-size:.95em}.br .r{font-size:.88em;color:var(--mu);text-align:right}\n.bar{height:.6em;background:var(--ln);border-radius:2px;position:relative;overflow:hidden}.bar i{position:absolute;left:0;top:0;bottom:0;background:var(--tx);opacity:.9}.bar .mk{position:absolute;top:0;bottom:0;width:2px;background:#555}\n.sbar{position:relative;height:.8em;background:var(--ln);border-radius:2px;margin:.4em 0 1.3em;cursor:default}.sbar i{position:absolute;left:0;top:0;bottom:0;background:var(--tx);border-radius:2px}\n.tick{position:absolute;top:-2px;bottom:-2px;border-left:1px solid var(--pn)}.tl{position:absolute;top:1.1em;font-size:.72em;color:var(--dim);transform:translateX(-50%)}\n.paper{background:var(--paper);border:1px solid var(--pl);border-radius:4px;padding:.55em .75em;color:var(--pt);line-height:1.65;margin-top:.35em}.paper b{color:#e9dfc6;font-weight:600}\n.big{display:block;width:100%;margin-top:.8em;background:var(--pn2);border:1px solid var(--brass);color:var(--tx);border-radius:4px;padding:.5em;cursor:pointer;font-size:1em}.big.q{border-color:var(--ln2)}\n.chip{display:inline-block;border:1px solid var(--ln2);border-radius:3px;padding:0 .45em;margin:.15em .2em 0 0;font-size:.85em;color:var(--mu)}\n.st{position:absolute;left:40%;right:0;top:96px;bottom:0;background:#121214}\n.win{position:absolute;left:10%;top:8%;width:22%;height:40%;border:2px solid var(--ln);background:#1a1a1d}.win:after{content:'';position:absolute;left:50%;top:0;bottom:0;border-left:2px solid var(--ln)}\n.desk{position:absolute;left:0;right:0;bottom:30%;height:9%;background:#0b0b0c}\n.ch{position:absolute;left:54%;bottom:39%;width:12%;height:38%;border-radius:45% 45% 6px 6px;transition:opacity .35s,background .35s;opacity:0}\n.news{position:absolute;right:4%;top:6%;width:42%;font-size:.86em;line-height:1.5}\n.news .p{background:var(--paper);border:1px solid var(--pl);border-radius:3px;padding:.5em .7em;color:var(--pt)}\n.news .p b{display:block;font-weight:600;color:#e9dfc6;font-size:.95em;border-bottom:1px solid #3a352a;padding-bottom:.2em;margin-bottom:.3em}\n.news .p div{padding:.15em 0;border-bottom:1px dotted #3a352a}.news .p div:last-child{border:0}\n.mapbox{position:absolute;left:2.5%;right:2.5%;top:2.5%;height:64%;display:none;background:#121214}\n.mapbox .tabs{position:absolute;left:0;top:0;display:flex;gap:.3em;z-index:2}\n.tabs button{background:var(--pn2);border:1px solid var(--ln);color:var(--mu);border-radius:4px;padding:.15em .55em;font-size:.85em;cursor:pointer}.tabs button.on{color:var(--tx);border-color:var(--brass)}\n#map{display:block;height:100%;margin:0 auto;border-radius:6px;cursor:pointer}\n.mapbox .lg{position:absolute;right:0;bottom:-1.5em;font-size:.78em;color:var(--dim)}\n.db{position:absolute;left:3%;right:3%;bottom:3%;height:27%;background:rgba(10,10,11,.94);border:1px solid var(--ln2);border-radius:6px;padding:.7em 1em;display:flex;gap:.9em}\n.db .cht{width:2.3em;height:2.9em;border-radius:50% 50% 4px 4px;flex:none;background:#e8e6df;opacity:0;transition:opacity .3s,background .3s}\n.nm{color:var(--brass);font-size:.9em;min-height:1.3em}.tx{font-size:1.02em;line-height:1.65;color:var(--tx)}.tx small{display:block;color:var(--dim);font-size:.85em;margin-top:.2em}\n.tip{position:absolute;max-width:34%;background:var(--pn);border:1px solid var(--brass);border-radius:6px;padding:.7em .8em;display:none;z-index:20;font-size:.9em;line-height:1.6;pointer-events:none}\n.tip .t{font-weight:600}.tip .s{color:var(--mu)}.tip .e{color:var(--brass)}.tip .im{height:1.6em;background:var(--ln);margin:.35em 0;border-radius:3px}\n.modal{position:absolute;inset:0;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center;z-index:30}\n.modal .box{background:var(--pn);border:1px solid var(--brass);border-radius:8px;padding:1.2em 1.4em;width:46%}\n\n/* ── v4: 게임 안에 넣으면서 더한 것 ── */\n[hidden]{display:none!important}\n.tb .r1,.tb .r2{display:flex;align-items:center;gap:.8em;height:48px}\n.tb .r1{margin-right:560px}\n/* 한 해 단계: 집무실 그림을 어둡게 깔아 둠 */\n#office{position:absolute;inset:0;background:#121214 url(img/office_desk_view.webp) center/cover}\n#office:before{content:'';position:absolute;inset:0;background:rgba(8,8,9,.55)}\n#office .win,#office .desk,#office .ch{display:none}\n/* 첫 회의 안내: 지금 눌러야 할 곳을 놋쇠색으로 짚음 */\n.gd{border-color:var(--brass)}.gd a{float:right;cursor:pointer;color:var(--mu);text-decoration:underline;font-size:.85em}\n@keyframes gp{0%,100%{box-shadow:0 0 0 0 rgba(186,117,23,0)}50%{box-shadow:0 0 0 3px rgba(186,117,23,.6)}}\n.lp[data-g=\"0\"] .dc[data-r],.lp[data-g=\"3\"] .dc[data-r]{border-left:3px solid var(--brass)}\n.lp[data-g=\"1\"] .dc[data-o]:not(.lock):not(.done),.lp[data-g=\"2\"] [data-sign],.lp[data-g=\"3\"] [data-small]:not(.lock),.lp[data-g=\"4\"] [data-endmeet]{animation:gp 1.4s infinite}\n/* 결산: 끝난 공사 한 곳을 크게 띄우는 칸 */\n.fcard{position:absolute;right:0;top:2.2em;width:44%;background:rgba(13,13,14,.94);border:1px solid var(--brass);border-radius:6px;padding:.7em .9em;z-index:3;line-height:1.5}\n.fcard .fn{font-size:1.55em;font-weight:600}.fcard .fk{color:var(--pt);margin-bottom:.25em}.fcard .fv{font-size:1.35em}.fcard .fs{font-size:.9em;color:var(--mu);margin-top:.2em}\n.fcard .fc{text-align:right;margin-top:.35em;color:var(--mu)}\n.fcard a,.stp a{cursor:pointer;color:var(--tx);padding:0 .35em}.stp{color:var(--mu);font-size:.95em}\n/* v5 개발자 모드: 올해의 일 선택지 옆 숫자 효과 */\n.dvx{color:var(--brass);font-weight:400;font-size:.95em}\n/* 폰처럼 화면이 많이 줄어들 때 (게임의 #stage.small과 같이 바뀜) */\n:host(.small) .fr{font-size:22px}\n:host(.small) .tb{height:124px}\n:host(.small) .tb .r1,:host(.small) .tb .r2{height:62px}\n:host(.small) .tb .r1{margin-right:210px}\n:host(.small) .lp{top:124px;width:55%}\n:host(.small) .st{top:124px;left:55%}\n:host(.small) .tip{max-width:52%}\n:host(.small) .modal .box{width:72%}\n:host(.small) .fcard{width:70%}\n";
const GOV_DOM="<div class=\"fr\" id=\"fr\">\n <div class=\"tb\"><div class=\"r1\">\n  <button class=\"ib\" data-p=\"gov\" aria-label=\"국정\"><svg viewBox=\"0 0 24 24\"><path d=\"M5 21V4M5 4h11l-2 4 2 4H5\"/></svg></button>\n  <button class=\"ib\" data-p=\"dec\" aria-label=\"결재\"><svg viewBox=\"0 0 24 24\"><path d=\"M3 19c3 0 4-3 6-3s2 3 4 3 3-2 4-2\"/><path d=\"M14 4l5 5-8 8H6v-5z\"/></svg></button>\n  <button class=\"ib\" data-p=\"fac\" aria-label=\"세력\"><svg viewBox=\"0 0 24 24\"><circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6\"/><circle cx=\"17\" cy=\"9\" r=\"2.4\"/><path d=\"M16 14c3 0 5 2 5 5\"/></svg></button>\n  <button class=\"ib\" data-p=\"land\" aria-label=\"국토\"><svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18\"/></svg></button>\n  <span class=\"dt\" id=\"dt\"></span></div><div class=\"r2\"><span id=\"res\" style=\"display:flex;gap:.9em;align-items:center\"></span>\n  <span style=\"flex:1\"></span><span class=\"steps\" id=\"steps\"></span><button class=\"sb\" id=\"auto\">비서관에게 맡김</button>\n </div></div>\n <div class=\"lp\" id=\"lp\"></div>\n <div class=\"st\">\n  <div id=\"office\"><div class=\"win\"></div><div class=\"desk\"></div><div class=\"ch\" id=\"ch\"></div><div class=\"news\" id=\"news\"></div></div>\n  <div class=\"mapbox\" id=\"mapbox\"><div class=\"tabs\" id=\"ltabs\"></div><canvas id=\"map\"></canvas><div class=\"fcard\" id=\"fcard\" hidden></div><div class=\"lg\">점 = 기반시설 단계 · 흰 선 = 철길 · 그림 = 특성 개발 (굴뚝·배·물길·길·건물·깃발) · <span class=\"dn\">놋쇠색</span> = 올해 서명</div></div>\n  <div class=\"db\"><div class=\"cht\" id=\"cht\"></div><div><div class=\"nm\" id=\"nm\"></div><div class=\"tx\" id=\"tx\"></div></div></div>\n </div>\n <div class=\"tip\" id=\"tip\"></div>\n <div class=\"modal\" id=\"modal\"><div class=\"box\" id=\"mbox\"></div></div>\n</div>";
// 「지도자」 경제·지역 시스템 모델 (시제품용)
// 화면과 모의실험이 같은 파일을 씀. 화폐 단위는 냥(임시).
(function(G){
const REG=[
 {n:'북쪽 해안',p:18,inf:3,d:7,sup:55,sec:{heavy:.55,serv:.35,agri:.10},grp:'서민 (공장 노동자)'},
 {n:'북서 고원',p:6,inf:1, d:3,sup:50,sec:{agri:.55,serv:.25,mine:.20},grp:'서민·농민'},
 {n:'도성',    p:22,inf:3,d:8,sup:45,sec:{serv:.75,light:.20,agri:.05},grp:'학생·청년'},
 {n:'서쪽 국경',p:8,inf:1, d:3,sup:60,sec:{agri:.50,serv:.40,light:.10},grp:'군·퇴역'},
 {n:'남쪽 평야',p:16,inf:2,d:4,sup:50,sec:{agri:.75,serv:.20,light:.05},grp:'서민·농민'},
 {n:'중부 산지',p:12,inf:2,d:5,sup:45,sec:{mine:.55,serv:.25,agri:.20},grp:'서민 (광부)'},
 {n:'남동 항구',p:13,inf:3,d:7,sup:55,sec:{light:.50,serv:.40,fish:.10},grp:'상공인'},
 {n:'동쪽 바닷가',p:5,inf:1,d:1,sup:35,sec:{fish:.60,agri:.30,serv:.10},grp:'서민·농민 (어민)'}];
// 이웃 지역 (철도 효과 나눔)
const ADJ=[[1,2,5,7],[0,2,3],[0,1,3,4,5],[1,2,4],[2,3,5,6],[0,2,4,6,7],[4,5,7],[0,5,6]];
// 부문별 수출 비율과 수출 상대 (그 나라·약한 이웃·중립국·섬나라들)
const SEC={agri:{n:'곡물',x:.10,to:[.80,.10,.05,.05]},mine:{n:'석탄',x:.18,to:[.20,.60,.10,.10]},heavy:{n:'철강·기계',x:.20,to:[.50,.30,.10,.10]},
 light:{n:'옷감·생활용품',x:.30,to:[.15,.10,.20,.55]},fish:{n:'수산물·소금',x:.15,to:[.10,.10,.10,.70]},serv:{n:'서비스',x:.01,to:[.25,.25,.25,.25]}};
const DEST=['그 나라','약한 이웃','중립국','섬나라들'];
const INF=[
 {lv:1,n:'흙길과 우물',txt:'마을과 마을을 잇는 길은 비가 오면 끊기고, 물은 우물에서 길어 옵니다. 큰 고을 몇 곳 말고는 밤이 되면 불빛이 없습니다.',fx:'기본 단계'},
 {lv:2,n:'신작로와 전신',c:10,t:4,d:1,sup:6,soc:.006,aca:.003,txt:'큰 고을마다 자갈을 깐 신작로가 나고 전신이 닿았습니다. 도성의 소식이 하루 만에 들어옵니다.',fx:'발전도 +1 · 이 지역 특성 개발이 1달 짧아집니다'},
 {lv:3,n:'철길과 전깃불',c:16,t:6,d:1.5,sup:6,soc:.006,aca:.004,rail:1,txt:'철길이 지나가고 큰 고을에 전깃불이 들어왔습니다. 공장을 세울 바탕이 생겼습니다.',fx:'발전도 +1.5 · 공장 쪽 특성 개발이 열립니다 · 철길로 이어진 이웃 지역과 발전도 +0.3씩'},
 {lv:4,n:'수돗물과 학교',c:16,t:6,d:.5,sup:10,soc:.02,aca:.012,pop:.002,txt:'집집마다 수돗물이 나오고 고을마다 학교와 병원이 섰습니다. 아이들이 일터 대신 학교로 갑니다.',fx:'발전도 +0.5 · 사회·학술 발전도가 크게 빨라지고 인구가 조금 더 늘어납니다'},
 {lv:5,n:'포장도로와 발전소',c:22,t:8,d:1.5,sup:7,soc:.01,aca:.006,txt:'포장도로와 발전소, 큰 병원까지 갖췄습니다. 이곳 사람들은 더 이상 도성을 부러워하지 않습니다.',fx:'발전도 +1.5 · 사회·학술 발전도가 더 빨라집니다'}];
// 지역별 특성 개발 2개
const SP=[
 [{k:'제철소 증설',c:15,t:6,d:2,inf:3,ind:6,mil:.03,sup:-4,txt:'발전도 +2. 산업력이 크게 오르고 군사 발전도도 붙지만, 매연으로 이 지역 지지율이 조금 내려갑니다.'},
  {k:'조선소 확장',c:15,t:6,d:1.5,inf:2,exp:{heavy:1.3},mil:.02,sup:4,txt:'발전도 +1.5. 철강·기계 수출이 30% 늘어나고 군사 발전도가 붙습니다.'}],
 [{k:'고갯길 넓히기',c:13,t:5,d:1,inf:2,pow:.03,dest:2,sup:6,txt:'발전도 +1. 중립국과 교역이 늘어 국력이 매달 조금씩 오릅니다.'},
  {k:'수력 발전소',c:15,t:6,d:1.5,inf:1,ind:3,cheap:3,sup:4,txt:'발전도 +1.5. 다른 지역의 기반시설 3단계 공사비가 3 줄어듭니다.'}],
 [{k:'관청 정비',c:13,t:5,d:.5,inf:1,eff:.06,pow0:5,sup:0,txt:'세금을 걷는 힘이 6% 좋아지고 국력이 5 오릅니다.'},
  {k:'대학 늘리기',c:15,t:6,d:1,inf:4,aca:.10,stu:10,sup:8,txt:'학술 발전도가 크게 빨라집니다. 학생운동이 10 커집니다.'}],
 [{k:'국경 요새 보강',c:15,t:6,d:.5,inf:2,mil:.08,army:4,tense:1,sup:6,txt:'군사 발전도가 크게 빨라지고 군 영향력이 4 오릅니다. 강한 이웃에게 명분이 쌓입니다.'},
  {k:'국경 시장 열기',c:13,t:4,d:1,inf:2,dest:1,sup:10,txt:'발전도 +1. 약한 이웃과 교역이 늘어납니다.'}],
 [{k:'관개 수로',c:13,t:5,d:1.5,inf:1,exp:{agri:1.2},sup:10,txt:'발전도 +1.5. 곡물 수출이 20% 늘고 이 지역 지지율이 오릅니다.'},
  {k:'농기계 보급',c:15,t:5,d:2,inf:2,needSp:[0,0],sup:6,move:1,txt:'북쪽 해안 제철소가 있어야 합니다. 발전도 +2. 남는 일손이 다른 지역으로 빠져나갑니다.'}],
 [{k:'탄광 확장',c:15,t:6,d:2,inf:3,ind:5,sup:-12,strike:1,txt:'발전도 +2. 산업력이 오르지만 광부들의 불만이 쌓여 이 지역 지지율이 내려갑니다.'},
  {k:'광부 처우 개선',c:11,t:3,d:0,inf:1,sup:12,calm:1,txt:'이 지역 지지율이 크게 오르고 탄광 파업이 줄어듭니다.'}],
 [{k:'항만 넓히기',c:15,t:6,d:1,inf:2,exp:{light:1.3,fish:1.3},sup:4,txt:'발전도 +1. 옷감·생활용품과 수산물 수출이 30% 늘어납니다.'},
  {k:'수출 공단',c:17,t:6,d:2,inf:3,ind:3,exp:{light:1.2},sup:6,txt:'발전도 +2. 산업력이 오르고 수출이 더 늘어납니다.'}],
 [{k:'어항 정비',c:11,t:4,d:1,inf:1,sup:16,txt:'발전도 +1. 이 지역 지지율이 크게 오릅니다.'},
  {k:'수산물 가공 공장',c:13,t:5,d:2,inf:2,exp:{fish:1.3},sup:10,txt:'발전도 +2. 1차 산업에서 벗어나기 시작합니다.'}]];
const LAW={
 tax:{n:'세율',o:[{n:'낮음',v:.10,mood:3},{n:'보통',v:.13,mood:0},{n:'높음',v:.16,mood:-4}],d:1},
 wel:{n:'사회 지출',o:[{n:'적게',v:.01,soc:0,mood:-3,pov:-3},{n:'보통',v:.025,soc:.06,mood:0,pov:0},{n:'많이',v:.04,soc:.12,mood:3,pov:4}],d:1}};
const STAGE=[
 {n:'가난한 농업국',pc:0,soc:0,eff:-.08,pov:5,mood:-3,txt:'나라 사람 대부분이 땅과 바다에 기대어 삽니다. 비록 공장 굴뚝이 몇 군데 서 있지만, 세금을 낼 만큼 버는 사람은 아직 많지 않습니다.'},
 {n:'일어서는 공업국',pc:550,soc:25,eff:0,pov:0,mood:0,txt:'공장과 철길이 늘며 사람들이 도시로 몰려들고 있습니다. 비록 도시 변두리에 판잣집도 함께 늘고 있지만, 일자리를 찾는 일은 예전보다 쉬워졌습니다.'},
 {n:'자리 잡은 산업국',pc:760,soc:45,eff:.08,pov:-4,mood:4,txt:'공장과 학교, 병원이 나라 곳곳에 자리 잡았습니다. 비록 사람들이 바라는 것도 그만큼 많아졌지만, 나라 살림은 한결 든든해졌습니다.'}];
const C={POP0:1800,PC0:160,PCD:45,GROW:.016/12,DRIFT:.012,IMP:.12,TARIFF:.05,ADM:.053,DEBT0:.25,RATE0:.04,RATEK:.08,PT:.0005,UPK:.0004,SLOTS:2};
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function jo(w,a,b){const c=w.charCodeAt(w.length-1)-0xAC00;return w+((c>=0&&c%28)?a:b)}
function init(){const S={m:0,reg:REG.map(r=>({n:r.n,pop:C.POP0*r.p/100,d:r.d,sup:r.sup,inf:r.inf,sp:[0,0],pc12:[]})),
 nat:{soc:12,aca:8,mil:15},res:{'민심':50,'예산':25,'산업력':40,'군 영향력':35,'국력':30},law:{tax:1,wel:1},lawCd:0,bondCd:0,
 q:[],stu:20,tense:0,log:[],hist:[],flags:{},stage:0,shockA:1,shockX:1};
 calc(S);S.debt=S.gdp*C.DEBT0;calc(S);for(const r of S.reg)r.pc12=Array(12).fill(r.pc);S.gdp12=Array(12).fill(S.gdp);return S}
function infAt(S,i){return S.reg[i].inf}
function hasSp(S,i,j){return S.reg[i].sp[j]===1}
function expMul(S,i,sec){let m=1;SP[i].forEach((s,j)=>{if(hasSp(S,i,j)&&s.exp&&s.exp[sec])m*=s.exp[sec]});return m}
function calc(S){const st=STAGE[S.stage];
 const prod=(1+S.nat.aca/150)*(0.85+S.res['산업력']/270);
 let gdp=0,pop=0,ex=0,exTo=[0,0,0,0],exSec={};
 S.reg.forEach((r,i)=>{r.pc=(C.PC0+C.PCD*r.d)*prod*(r.n==='남쪽 평야'||r.n==='북서 고원'?S.shockA:1);r.gdp=r.pop*r.pc/1e4*1e4; // 단위: 억 (만 명 × 1인당)
  r.pov=clamp(100/(1+Math.pow(r.pc/330,2.2))*(1-S.nat.soc/250)+st.pov-LAW.wel.o[S.law.wel].pov,2,95);
  const sec=REG[i].sec;for(const k in sec){let x=r.gdp*sec[k]*SEC[k].x*expMul(S,i,k)*S.shockX;ex+=x;exSec[k]=(exSec[k]||0)+x;
   const to=SEC[k].to.slice();if(k!=='serv'){SP.forEach((sp,ii)=>sp.forEach((s,j)=>{if(s.dest!==undefined&&hasSp(S,ii,j)&&ii===i)to[s.dest]+=.25}))}
   const tt=to.reduce((a,b)=>a+b,0);to.forEach((v,d)=>exTo[d]+=x*v/tt)}
  gdp+=r.gdp;pop+=r.pop});
 // 국경 시장·고갯길: 전국 수출이 그 상대로 조금 더
 SP.forEach((sp,ii)=>sp.forEach((s,j)=>{if(s.dest!==undefined&&hasSp(S,ii,j)){const add=gdp*.006;ex+=add;exTo[s.dest]+=add}}));
 S.gdp=gdp;S.pop=pop;S.pc=gdp/pop;S.ex=ex;S.exTo=exTo;S.exSec=exSec;
 S.im=gdp*(C.IMP+.012*S.q.length);S.trade=S.ex-S.im;
 S.pov=S.reg.reduce((a,r)=>a+r.pov*r.pop,0)/pop;
 const eff=clamp(0.75+S.res['국력']/400+st.eff+(S.flags.eff||0),.5,1.1);
 S.taxRev=gdp*LAW.tax.o[S.law.tax].v*eff+S.im*C.TARIFF;
 S.rate=C.RATE0+C.RATEK*Math.max(0,(S.debt||0)/gdp);
 const built=S.reg.reduce((a,r)=>a+(r.inf-1)+r.sp[0]+r.sp[1],0);
 S.spend={adm:gdp*(C.ADM+.005*S.stage),wel:gdp*LAW.wel.o[S.law.wel].v,upk:gdp*C.UPK*built,int:(S.debt||0)*S.rate};
 S.spendT=S.spend.adm+S.spend.wel+S.spend.upk+S.spend.int;
 S.fiscal=S.taxRev-S.spendT; // 1년 기준
 S.support=S.reg.reduce((a,r)=>a+r.sup*r.pop,0)/pop;
 S.exGShare=S.ex?S.exTo[0]/S.ex:0}
function rates(S){const n=S.reg.length;let soc=.02+LAW.wel.o[S.law.wel].soc,aca=.04,mil=.04;
 S.reg.forEach((r,i)=>{const w=r.pop/S.pop*8;INF.forEach(s=>{if(s.lv>1&&r.inf>=s.lv){soc+=(s.soc||0)*w;aca+=(s.aca||0)*w}});
  SP[i].forEach((s,j)=>{if(hasSp(S,i,j)){aca+=s.aca||0;mil+=s.mil||0}})});
 mil+=S.res['군 영향력']/2000;return{soc,aca,mil}}
function nextInf(S,i){return INF[S.reg[i].inf]||null}
function canBuild(S,i,item,isSp,j){const r=S.reg[i];
 if(isSp?hasSp(S,i,j):!item)return isSp?'지음':'마지막 단계';
 if(S.q.some(q=>q.i===i&&(isSp?q.isSp&&q.j===j:!q.isSp)))return'공사 중';
 if(isSp&&item.inf&&r.inf<item.inf)return`기반시설 ${item.inf}단계 먼저`;
 if(item.needSp&&!hasSp(S,item.needSp[0],item.needSp[1]))return'북쪽 해안 제철소 먼저';
 if(S.q.length>=C.SLOTS)return'공사 자리 없음';
 if(S.res['예산']<cost(S,i,item,isSp))return'예산 부족';return''}
function cost(S,i,item,isSp){let c=item.c;if(!isSp&&item.lv===3&&hasSp(S,1,1)&&i!==1)c-=3;return c}
function bTime(S,i,item,isSp){return item.t-(isSp&&S.reg[i].inf>=2?1:0)}
function build(S,i,item,isSp,j){if(!isSp)item=nextInf(S,i);if(canBuild(S,i,item,isSp,j))return false;const c=cost(S,i,item,isSp);S.res['예산']-=c;
 const t=bTime(S,i,item,isSp);S.q.push({i,k:isSp?item.k:`기반시설 ${item.lv}단계`,isSp,j,lv:item.lv,t,t0:t});return true}
function finish(S,q){const r=S.reg[q.i];const it=q.isSp?SP[q.i][q.j]:INF[q.lv-1];
 if(q.isSp)r.sp[q.j]=1;else r.inf=q.lv;
 const pc0=r.pc,sup0=r.sup;r.d=Math.min(10,r.d+it.d);r.sup=clamp(r.sup+it.sup,0,100);r.bon=(r.bon||0)+it.sup*.9;
 if(it.ind)S.indT=(S.indT||0)+it.ind;if(it.army)S.res['군 영향력']=clamp(S.res['군 영향력']+it.army,0,100);
 if(it.pow0)S.res['국력']=clamp(S.res['국력']+it.pow0,0,100);if(it.eff)S.flags.eff=(S.flags.eff||0)+it.eff;
 if(it.stu)S.stu=clamp(S.stu+it.stu,0,100);if(it.tense)S.tense+=it.tense;
 if(it.rail)ADJ[q.i].forEach(a=>{if(S.reg[a].inf>=3){S.reg[a].d=Math.min(10,S.reg[a].d+.3);r.d=Math.min(10,r.d+.3)}});
 if(it.move){const out=r.pop*.04;r.pop-=out;S.reg[0].pop+=out*.5;S.reg[2].pop+=out*.5}
 (S.done=S.done||[]).push({i:q.i,isSp:q.isSp,j:q.j,lv:q.lv,k:q.k,sup:it.sup,pc0,sup0});
 S.log.unshift({m:S.m,t:q.isSp?`${r.n} ${q.k} 공사가 끝났습니다.`:`${jo(r.n,'이','가')} 기반시설 ${q.lv}단계 「${it.n}」에 이르렀습니다.`})}
function setLaw(S,k,v){if(S.lawCd>0||S.law[k]===v||S.res['국력']<5)return false;S.law[k]=v;S.res['국력']-=5;S.lawCd=6;return true}
function bond(S){if(S.bondCd>0)return false;S.debt+=S.gdp*.015;S.res['예산']=Math.min(100,S.res['예산']+15);S.bondCd=6;S.log.unshift({m:S.m,t:'국채를 발행했습니다. 곳간이 채워졌습니다.'});return true}
function repay(S){if(S.res['예산']<15||S.debt<=0)return false;S.res['예산']-=15;S.debt=Math.max(0,S.debt-S.gdp*.015);S.log.unshift({m:S.m,t:'빚 일부를 갚았습니다.'});return true}
function tick(S,rnd){rnd=rnd||Math.random;
 // 1. 충격(풍흉·수출 주문)
 S.shockA=clamp(S.shockA*.6+.4*(1+(rnd()-.5)*.16),.85,1.15);S.shockX=clamp(S.shockX*.7+.3*(1+(rnd()-.5)*.12),.88,1.12);
 // 2. 공사 진행
 for(const q of S.q)q.t--;for(const q of S.q.filter(q=>q.t<=0))finish(S,q);S.q=S.q.filter(q=>q.t>0);
 // 3. 발전도
 const R=rates(S);S.rate3=R;S.nat.soc=clamp(S.nat.soc+R.soc,0,100);S.nat.aca=clamp(S.nat.aca+R.aca,0,100);S.nat.mil=clamp(S.nat.mil+R.mil,0,100);
 S.reg.forEach((r,i)=>{r.d=Math.min(10,r.d+C.DRIFT*(1+(r.inf-1)*.25))});
 // 4. 인구 (지역 간 이동 포함)
 const avg=S.pc;S.reg.forEach((r,i)=>{let g=C.GROW+(r.inf>=4?.002/12:0)+.004/12*(r.pc/avg-1);r.pop*=1+g});
 // 5. 계산
 calc(S);
 // 6. 재정 → 예산 (1점 = 그해 GDP의 0.1%)
 const flowPts=S.fiscal/12/(S.gdp*C.PT);S.flowPts=flowPts;S.bud=(S.bud||0)+flowPts;
 let w=Math.trunc(S.bud);S.bud-=w;let B=S.res['예산']+w;
 if(B>100){S.debt=Math.max(0,S.debt-(B-100)*S.gdp*C.PT);B=100;if(!S.flags.full){S.flags.full=1;S.log.unshift({m:S.m,t:'곳간이 가득 찼다. 남는 돈은 빚을 갚는 데 쓰이고 있다.'})}}else S.flags.full=0;
 if(B<0){S.debt+=(-B)*S.gdp*C.PT;B=0;S.flags.short=1}else S.flags.short=0;
 S.res['예산']=B;
 if(S.fiscal<0)S.debt+=0; // 적자는 예산이 줄어드는 것으로 반영됨
 // 7. 자원이 목표로 천천히 다가감
 const st=STAGE[S.stage],lw=LAW.tax.o[S.law.tax].mood+LAW.wel.o[S.law.wel].mood;
 const moodT=clamp(58-(S.pov-30)*.6+lw+st.mood,5,95);S.res['민심']=clamp(S.res['민심']+(moodT-S.res['민심'])*.05,0,100);S.moodT=moodT;
 const indT=clamp(30+(S.indT||0)+S.reg.reduce((a,r,i)=>a+r.gdp*((REG[i].sec.heavy||0)+(REG[i].sec.light||0)*.7+(REG[i].sec.mine||0)*.6),0)/S.gdp*60,0,100);
 S.res['산업력']=clamp(S.res['산업력']+(indT-S.res['산업력'])*.04,0,100);S.indTgt=indT;
 SP.forEach((sp,i)=>sp.forEach((s,j)=>{if(s.pow&&hasSp(S,i,j))S.res['국력']=clamp(S.res['국력']+s.pow,0,100)}));
 S.res['국력']=clamp(S.res['국력']+.05,0,100);
 // 8. 지역 지지율: 살림이 나아지면 오르고, 가난하면 내려감
 S.reg.forEach((r,i)=>{r.pc12.push(r.pc);const old=r.pc12.shift();const gr=(r.pc/old-1)*100;
  const raw=44+(r.bon||0)+gr*1.2-(r.pov-30)*.35+(S.res['민심']-50)*.3+(S.support<50?-3:0)-Math.min(15,S.m/12*1.5)+(r.inf-1)*1.5;if(r.base==null)r.base=r.sup-raw-9;const tgt=clamp(raw+r.base,0,100);
  r.sup=clamp(r.sup+(tgt-r.sup)*.04,0,100);r.supT=tgt});
 S.gdp12.push(S.gdp);S.gdpOld=S.gdp12.shift();S.growth=(S.gdp/S.gdpOld-1)*100;
 // 9. 사회 단계
 let ns=0;STAGE.forEach((s,k)=>{if(S.pc>=s.pc&&S.nat.soc>=s.soc)ns=k});
 if(ns!==S.stage){S.log.unshift({m:S.m,t:`나라가 「${STAGE[ns].n}」 단계로 ${ns>S.stage?'올라섰습니다':'내려앉았습니다'}.`});S.stage=ns}
 if(S.lawCd>0)S.lawCd--;if(S.bondCd>0)S.bondCd--;
 calc(S);S.m++;
 S.hist.push({m:S.m,gdp:S.gdp,pc:S.pc,pov:S.pov,debt:S.debt/S.gdp*100,trade:S.trade/S.gdp*100,sup:S.support,bud:S.res['예산'],pop:S.pop});
 if(S.log.length>40)S.log.length=40}
function cards(S){const o=[{n:STAGE[S.stage].n,t:STAGE[S.stage].txt,e:stageEff(S.stage),kind:'stage'}];
 if(S.exGShare>.4)o.push({n:'한 나라에 기댄 수출',t:'수출의 많은 몫을 그 나라가 사 가고 있습니다. 비록 한곳에 너무 기대고 있다는 걱정이 있지만, 사 가는 나라가 있는 동안 공장과 들판은 계속 돌아갑니다.',e:`수출의 ${Math.round(S.exGShare*100)}%가 그 나라로 · 그 나라 사정에 흔들림`});
 if(S.debt/S.gdp>.6)o.push({n:'불어나는 빚',t:'빚이 나라 살림의 절반을 넘었습니다. 비록 아직은 이자를 제때 내고 있지만, 빌려주는 쪽의 얼굴이 점점 굳어 가고 있습니다.',e:`이자율 ${(S.rate*100).toFixed(1)}%`,bad:1});
 if(S.flags.short)o.push({n:'빈 곳간',t:'곳간이 바닥을 드러냈습니다. 비록 서류 위 숫자는 아직 그럴듯하지만, 월급날마다 돈을 빌려 오고 있습니다.',e:'모자란 돈은 그대로 빚이 됩니다',bad:1});
 if(S.pov>45)o.push({n:'끼니를 걱정하는 집',t:'나라 사람 둘 중 한 명꼴로 끼니를 걱정합니다. 비록 굶어 죽는 사람은 드물지만, 시장 골목의 표정이 어둡습니다.',e:'민심이 낮은 쪽으로 기웁니다',bad:1});
 return o}
function stageEff(k){const s=STAGE[k];const a=[];if(s.eff)a.push(`세금 걷는 힘 ${s.eff>0?'+':''}${Math.round(s.eff*100)}%`);if(s.pov)a.push(`빈곤율 ${s.pov>0?'+':''}${s.pov}`);if(s.mood)a.push(`민심 기준 ${s.mood>0?'+':''}${s.mood}`);return a.join(' · ')||'특별한 효과 없음'}
function jo2(w,a,b){return jo(w,a,b)}
const MINS=['내무','재무','농림','국방','비서관'];
function cands(S){const o=[];S.reg.forEach((r,i)=>{const n=INF[r.inf];if(n&&!canBuild2(S,i,n,false))o.push({i,isSp:false,j:0,it:n});SP[i].forEach((it,j)=>{if(!canBuild2(S,i,it,true,j))o.push({i,isSp:true,j,it})})});return o}
function canBuild2(S,i,item,isSp,j){const w=canBuild(S,i,item,isSp,j);return w==='예산 부족'||w==='공사 자리 없음'?'':w}
function propose(S,who,rnd){rnd=rnd||Math.random;let o=cands(S).filter(c=>!(S.props||[]).some(p=>p.i===c.i&&p.isSp===c.isSp&&p.j===c.j)&&!S.q.some(q=>q.i===c.i&&(c.isSp?q.isSp&&q.j===c.j:!q.isSp)));if(!o.length)return null;
 const P=i=>S.reg[i].pop/S.pop*100,sc={
  '내무':c=>!c.isSp?P(c.i)*(6-S.reg[c.i].inf):0,
  '재무':c=>[0,6,2].includes(c.i)||c.it.exp||c.it.eff?P(c.i)+(c.it.exp?10:0)+(c.it.eff?12:0):0,
  '농림':c=>[4,7,1].includes(c.i)?P(c.i)+10+(c.isSp?6:0):0,
  '국방':c=>c.it.mil||c.it.army||c.i===3?10+(c.it.mil||0)*200:0,
  '비서관':c=>P(c.i)*Math.max(1,56-S.reg[c.i].sup)*(c.it.sup>0?1:0)}[who];
 o=o.map(c=>({...c,s:sc(c)*(0.8+rnd()*.4)})).filter(c=>c.s>0&&cost(S,c.i,c.it,c.isSp)<=S.res['예산']+(S.flowPts||1)*2).sort((a,b)=>b.s-a.s);const c=o[0];if(!c)return null;
 const r=S.reg[c.i],nm=c.isSp?c.it.k:`기반시설 ${c.it.lv}단계 「${c.it.n}」`,cost0=cost(S,c.i,c.it,c.isSp);
 const why={
  '내무':`${jo(r.n,'은','는')} 아직 기반시설 ${r.inf}단계입니다. ${jo(c.isSp?c.it.k:c.it.n,'을','를')} 들이면 사는 모습이 달라질 겁니다.`,
  '재무':`${r.n}에 ${jo(c.isSp?c.it.k:c.it.n,'을','를')} 하시면 곳간이 두꺼워집니다. 들어간 돈은 세금으로 돌아옵니다.`,
  '농림':`${r.n} 사람들이 해마다 같은 걱정을 합니다. ${jo(c.isSp?c.it.k:c.it.n,'이면','면')} 그 걱정 하나는 덜 수 있습니다.`,
  '국방':c.it.ind?`${r.n}에서 쇠가 더 나와야 대포도 늘어납니다. ${jo(c.it.k,'을','를')} 허락해 주십시오.`:`${r.n} 쪽 일입니다. ${jo(c.isSp?c.it.k:c.it.n,'이','가')} 있으면 국경이 한결 든든해집니다.`,
  '비서관':`각하, ${r.n} 지지율이 ${Math.round(r.sup)}밖에 안 돼요. 나라 사람 ${Math.round(P(c.i))}%가 사는 곳인데요. ${c.isSp?c.it.k:c.it.n} 하나면 표가 돌아와요.`}[who];
 return{who,i:c.i,isSp:c.isSp,j:c.j,name:nm,cost:cost0,t:bTime(S,c.i,c.it,c.isSp),sup:c.it.sup,why,m:S.m,exp:S.m+6}}
G.ECON={REG,ADJ,SEC,DEST,INF,SP,LAW,STAGE,C,init,calc,tick,build,canBuild,cost,bTime,nextInf,propose,MINS,jo,setLaw,bond,repay,cards,rates,infAt,hasSp,clamp,UNIT:'냥'};
})(typeof window!=='undefined'?window:globalThis);
if(typeof module!=='undefined')module.exports=globalThis.ECON;
(function(){
// v4: 게임 화면의 #gov 칸 안에 따로 떨어진 칸(섀도 DOM)을 만들어 그림. 게임 쪽 CSS와 서로 섞이지 않음
const HOST=document.getElementById('gov'),ROOT=HOST.attachShadow({mode:'open'});ROOT.innerHTML='<style>'+GOV_CSS+'</style>'+GOV_DOM;
const STANDALONE=!!window.GOV_STANDALONE; // gov_test.html(모의실험용)에서는 게임 없이 혼자 돎
let B=null,done=null,finalMode=false,manual=false,zc=1,zp=null,guide=null,yearTitles=[];
let devQ=[]; // v5 개발자 모드: 다음 해 올해의 일로 먼저 띄울 사건 번호
// v7: 지금까지 나온 대본 장 (게임이 국정 화면을 열 때 알려 줌). 시험판(gov_test.html)은 99 = 모두 나온 것으로 봄
let storyCh=99;
// v7: 의회 (의석 그래프 · 「무소속 의원 포섭」 · 의회 사건). 대본 1장에서 국회가 사라지고 10장에 "국회는 이미 없었지요"라서 꺼 둠. 대본에서 다시 열리면 true
const PARL=false;
// v4: 비서관 입김 기준 (지시서 3-3의 손잡이). 이 값 이상이면 「비서관의 결재」가 붙고, 해마다 도성 밖 −1.5, 맡기면 큰 공사 1건만
// 시제품은 30. v4에서 광부 처우 개선을 +12로 낮추고 올해의 일을 늘린 뒤 "비서관에게 맡김" 승률이 11%로 떨어져서 40으로 올림 (모의실험 400판: 35%)
const SEC_LINE=40;
const E=window.ECON,MAP={"v":1,"w":72,"h":44,"nations":[{"name":"바다","color":"#1f242c","sea":1,"home":0},{"name":"더미 땅","color":"#3c3c40","sea":0,"home":0},{"name":"우리나라","color":"#d8d4c8","sea":0,"home":1},{"name":"그 나라","color":"#a07a3c","sea":0,"home":0},{"name":"강한 이웃","color":"#7d5a52","sea":0,"home":0},{"name":"약한 이웃","color":"#8a9a84","sea":0,"home":0},{"name":"중립국","color":"#6f7f96","sea":0,"home":0}],"regions":["해송도","설운도","기내","진석도","보곡도","무덕도","은월도","백염도"],"cells":"000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000003333300000000000000000000000000000000000000000000000000000000000000000033333330000011100000000000000000000000003333333333333333330003333000000033333330000111110000000000000000000000033333333333333333333333333330000033333330000111110000000000000000000000033333333333333333333333333333000003333330001111111000000000000000000003333333333333333333333333333333000000333000001111111000000000000000000333333333333333333333333333333333300000000000001111111000000000000000000333333333333333333333333333333333333000000000001111111000000000044444444433333333333333333333333333333333333300000000000111111000000004444444444333333333333333333333333333333333333330000000000111111000000044444444444443333333333333333333333333333333333330000000000111110000000044444444444443333336633333333333333333333333333300000000000011110000000444444444444443333666666333366633333333333333330000000000000001110000000444444444444444366666666666666666333333333333000000000000000000044000004444444444444444666666666666660000000000000000000000000000000000000444444444444444444446666666666600000000000000000000000000000000000000004444444444444444444446666666666600000000000000000000000000000000000000044444444444444444444446666666666666666600000000000000000000000000000000444444444444444444444446666666666666666666222000000000000000000000000000444444444444444444444456666666666666666662222222000000000000000000000000004444444444444444444455566666666666666662222222220000000000000000000000004444444444444444445555555555555666666622222222222220000000000000000000000444444444444444444455555555555666666622222222222222200000000000000000000444444444444444444455555555555666666622222222222222220000000000000000000044444444444444444455555555555666662222222222222222222000000000000000000004444444444444444455555555555556622222222222222222222200000000000000000004444444444444444555555555555556222222222222222222222200000000000000000004444444444444444555555555555552222222222222222222222200000000000000000004444444444444444555555555555552222222222222222222222000000000000001100044444444444444444444555555555522222222222222222222222000000000001111111144444444444444444444455555555522222222222222222222220000000000011111111110004444444444444444444444555222200222222222222222200000010000111111111111000400400044444444444444442200000222222222222222000000111100111111111111000000000044444444444444444000000002222222222200000001111110011111111111000000000000004444444444440000000000002220020000000001111110011111111110000000000000000444400000000000000000000000000000000001111110001111111100000000000000000000000000000000000000000000000000000000111100000001110000000000000000000000000000000000000000000000000000000000011000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","reg":"................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................................000....................................................................1000000.................................................................110000000..............................................................1111000000077...........................................................111200000007777.........................................................1122200000077777......................................................1111222200005777777....................................................111112222550555577777..................................................3111112225555555555777.................................................33311122225555555555777.................................................3331122222255555555566.................................................33333222422555555555666.................................................3333344444444556556666.................................................3333..4444444446666666.................................................33.....444444444666666...........................................................44444446666................................................................444..6........................................................................................................................................................................................................................................................................................................................................................................................"},U=E.UNIT;E.C.SLOTS=2;
const W=72,H=44,X0=34,X1=66,Y0=19,Y1=40;
const CELLS=MAP.cells.split('').map(q=>parseInt(q,36)),RG=MAP.reg.split('').map(q=>q==='.'?-1:+q);
const $=id=>ROOT.getElementById(id),fr=$('fr'),lp=$('lp'),tip=$('tip');
const f0=n=>Math.round(n).toLocaleString('ko-KR'),f1=n=>(Math.round(n*10)/10).toLocaleString('ko-KR',{minimumFractionDigits:1,maximumFractionDigits:1}),sg=(n,d=1)=>(n>0?'+':'')+(d?f1(n):f0(n)),eok=v=>v/1e4;
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const MIN={'국방':'#6b7a4a','내무':'#2e3a5c','재무':'#c9a43a','농림':'#a8823f','비서관':'#d9d6cc'};
const SPK=i=>['재무','내무','내무','국방','농림','재무','재무','농림'][i];
const who=w=>w==='비서관'?'비서관':w+' 장관';
const BIG=2,SMALLN=2;
let S=E.init(),phase='meet',tab='dec',sel=-1,optSel=null,layer='sup',signed=[],smallUsed=[],cardsUsed={},yearEv=[],evIdx=0,storyDone=false,lastYear=null,flash=[],focus=0,pulse=0,over=false,snap=null,wish=[],seenEv=new Set();
let F={stu:24,seats:{lead:82,old:64,mil:38,ind:16,stu:0},sec:5,tense:0};
let feed=[];S.props=[];S.reg.forEach(r=>{r.neg=0});
// ── 개발마다 붙는 손해 (공사가 끝날 때 함께 일어남)
const INFSIDE={2:{txt:'손해 없음'},3:{nb:-2,txt:'철길이 비켜 가는 이웃 지역(3단계 미만)이 서운해합니다. 지지율 −2'},4:{stu:4,txt:'배운 사람이 늘어 학생운동이 커지기 쉬워집니다. 학생운동 +4'},5:{all:-1,txt:'다른 지역들이 "왜 저기만" 하며 서운해합니다. 다른 모든 지역 −1'}};
const SPSIDE={'제철소 증설':{mood:-1,txt:'매연이 퍼집니다. 이 지역 지지율이 내려가고 민심 −1'},'조선소 확장':{sup:[[7,-3]],txt:'동쪽 바닷가 배 목수들이 일을 빼앗겼다고 합니다. 동쪽 바닷가 −3'},
 '고갯길 넓히기':{sup:[[3,-3]],txt:'교역로를 빼앗긴 서쪽 국경 상인들이 서운해합니다. 서쪽 국경 −3'},'수력 발전소':{sup:[[1,-6]],txt:'댐에 마을 몇이 잠깁니다. 북서 고원 −6'},
 '관청 정비':{sup:[[4,-2],[7,-2],[1,-2]],txt:'지방에서 "도성만 챙긴다"는 말이 돕니다. 남쪽 평야·동쪽 바닷가·북서 고원 −2'},'대학 늘리기':{txt:'학생운동 +10'},
 '국경 요새 보강':{mood:-1,tense:1,txt:'강한 이웃이 이를 구실로 삼아 국경 긴장이 오릅니다. 민심 −1'},'국경 시장 열기':{army:-3,txt:'군이 "적과 장사를 한다"며 못마땅해합니다. 군 영향력 −3'},
 '관개 수로':{sup:[[5,-3]],txt:'물길을 돌려 중부 산지 마을들이 물이 모자랍니다. 중부 산지 −3 · 그 나라에 더 기댐'},'농기계 보급':{sup:[[4,-5]],txt:'남는 일손이 일자리를 잃습니다. 남쪽 평야 −5'},
 '탄광 확장':{stu:2,txt:'광부들의 불만이 큽니다. 이 지역 지지율이 크게 내려갑니다'},'광부 처우 개선':{ind:-3,sup:[[0,-2]],txt:'석탄 값이 오릅니다. 산업력 −3 · 북쪽 해안 −2'},
 '항만 넓히기':{sup:[[7,-3]],txt:'큰 배가 어장을 지나다닙니다. 동쪽 바닷가 −3'},'수출 공단':{sup:[[4,-3]],txt:'공단 터로 논밭이 줄어듭니다. 남쪽 평야 −3'},
 '어항 정비':{sup:[[6,-2]],txt:'남동 항구 수산물 값이 내려갑니다. 남동 항구 −2'},'수산물 가공 공장':{sup:[[6,-2]],txt:'남동 항구 가공업자들이 경쟁자가 생겼다고 합니다. 남동 항구 −2'}};
const sideOf0=o=>o.isSp?(SPSIDE[o.it.k]||{txt:'손해 없음'}):(INFSIDE[o.it.lv]||{txt:'손해 없음'});
// v7: 대본에 '그 나라'가 나오기 전(6장 전)에는 손해 글에서 그 말을 뺌
const sideOf=o=>{const s=sideOf0(o);return storyCh<6&&s.txt.includes(' · 그 나라에 더 기댐')?Object.assign({},s,{txt:s.txt.replace(' · 그 나라에 더 기댐','')}):s};
function applySide(T,o,real){const s=sideOf(o),R=T.reg;
 (s.sup||[]).forEach(([i,d])=>{R[i].sup=clamp(R[i].sup+d);R[i].bon=(R[i].bon||0)+d*.7});
 if(s.nb)E.ADJ[o.i].forEach(j=>{if(R[j].inf<3){R[j].sup=clamp(R[j].sup+s.nb);R[j].bon=(R[j].bon||0)+s.nb*.7}});
 if(s.all)R.forEach((r,j)=>{if(j!==o.i){r.sup=clamp(r.sup+s.all);r.bon=(r.bon||0)+s.all*.7}});
 if(real){if(s.mood)T.res['민심']=clamp(T.res['민심']+s.mood);if(s.army)T.res['군 영향력']=clamp(T.res['군 영향력']+s.army);if(s.ind)T.res['산업력']=clamp(T.res['산업력']+s.ind);if(s.stu)F.stu=clamp(F.stu+s.stu);if(s.tense)F.tense+=s.tense}}
// ── 작은 지원 (예산 3, 한 해 두 번)
const SMALL=['공장 노동자 위문','고원 마을 순회 진료','도성 시장 방문','국경 수비대 위문','농촌 순회','광산 마을 방문','항구 상인 간담회','어촌 방문'];
const SMALLT=['공장 담벼락 아래서 노동자들과 점심을 먹습니다.','의사 몇을 데리고 고갯마을을 돕니다.','시장 골목을 걸으며 상인들의 이야기를 듣습니다.','초소마다 들러 병사들의 손을 잡습니다.','모내기 철 논두렁을 함께 걷습니다.','갱도 입구에서 광부 가족들을 만납니다.','항구 상인들과 차를 마시며 수출 이야기를 듣습니다.','어촌 부두에서 어민들과 그물을 손질합니다.'];
// ── 지역이 지금 바라는 것 (들어주면 지지율이 더 오름)
function pickWishes(){const pickN=new Set(S.reg.map((r,i)=>[r.sup+Math.random()*14,i]).sort((a,b)=>a[0]-b[0]).slice(0,4).map(x=>x[1]));wish=S.reg.map((r,i)=>{if(!pickN.has(i))return null;const o=opts(i).filter(x=>!(x.isSp&&r.sp[x.j]));const un=o.filter(x=>{const w=E.canBuild(S,x.i,x.it,x.isSp,x.j);return!w||w==='예산 부족'||w==='공사 자리 없음'});const c=(un.length?un:o).filter(x=>!(x.isSp&&SPSIDE[x.it.k]&&(SPSIDE[x.it.k].sup||[]).some(s=>s[0]===i)));const p=c.length?c:(un.length?un:o);return p.length?p[(S.m/12+i)%p.length]:null})}
const isWish=o=>{const w=wish[o.i];return w&&w.isSp===o.isSp&&w.j===o.j&&(o.isSp||w.it.lv===o.it.lv)};
// ── 툴팁
const esc=s=>String(s==null?'':s).replace(/\|/g,'／').replace(/"/g,'&quot;');
const T=(t,s,e,b)=>`data-t="${esc(t)}|${esc(s)}|${esc(e)}|${esc(b)}"`;
function showTip(el){if(!el){tip.style.display='none';return}
 const [t,s,ef,b]=el.dataset.t.split('|');tip.innerHTML=`<div class="t">${t}</div>${s?`<div class="s">${s}</div>`:''}${ef?`<div class="e">${ef}</div>`:''}${b?`<div class="im"></div>${b}`:''}`;tip.style.display='block';
 // v4: 게임 화면은 통째로 줄여서 보이므로, 화면 좌표를 원래 크기(1280×720) 좌표로 바꿈
 const f=fr.getBoundingClientRect(),r=el.getBoundingClientRect(),k=f.width/fr.offsetWidth||1,FW=fr.offsetWidth,FH=fr.offsetHeight;let x=(r.right-f.left)/k+8;if(x+tip.offsetWidth>FW-6)x=Math.max(6,(r.left-f.left)/k-tip.offsetWidth-8);tip.style.left=x+'px';tip.style.top=Math.max(4,Math.min((r.top-f.top)/k,FH-tip.offsetHeight-4))+'px'}
let tapTip=0;
fr.addEventListener('mousemove',e=>{if(!tapTip)showTip(e.target.closest('[data-t]'))});
// v4: 폰처럼 손가락으로 누르는 화면에서는 누를 때 설명을 잠깐 보여 줌
fr.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;clearTimeout(tapTip);const el=e.target.closest('[data-t]');showTip(el);tapTip=el?setTimeout(()=>{tip.style.display='none';tapTip=0},3200):0});
fr.addEventListener('mouseleave',()=>tip.style.display='none');
// ── 대화창·소식
function say(w,line,sub){const c=$('cht'),ch=$('ch');c.style.opacity=w?1:0;c.style.background=MIN[w]||'#e8e6df';ch.style.background=MIN[w]||'#e8e6df';ch.style.opacity=w&&phase==='year'?1:0;$('nm').textContent=w?who(w):'　';$('tx').innerHTML=line+(sub?`<small>${sub}</small>`:'')}
function log(t){feed.unshift({y:Math.floor(S.m/12)+1,t});if(B&&B.log)B.log(t)}
// ── 시국 카드 (방치·불만·비서관 입김 포함)
function allCards(){const c=E.cards(S).filter(x=>storyCh>=6||x.n!=='한 나라에 기댄 수출'),s=stg();c.push({n:'학생운동 · '+s[2],t:s[4],e:s[3],bad:F.stu>30,ch:'학'});
 S.reg.forEach(r=>{if(r.sup<30)c.push({n:`끓어오르는 ${r.n}`,t:`${r.n} 사람들이 나라에서 버림받았다고 느낍니다. 비록 아직 큰 소동은 없지만, 장터마다 지도자를 욕하는 소리가 들립니다.`,e:'해마다 민심 −2 · 학생운동 +3',bad:1,ch:'끓'})});
 const ne=S.reg.filter(r=>r.neg>=2);if(ne.length)c.push({n:'잊힌 고을들',t:`${ne.map(r=>r.n).join(', ')}에는 두 해 넘게 아무 손길도 닿지 않았습니다. 비록 지금은 조용하지만, 기대는 해마다 더 빨리 식고 있습니다.`,e:'손대지 않은 해가 이어질수록 더 크게 떨어짐',bad:1,ch:'잊'});
 if(F.sec>=SEC_LINE)c.push({n:'비서관의 결재',t:'결재 서류 절반에 비서관의 도장이 먼저 찍혀 있습니다. 비록 일은 빨리 처리되지만, 장관들은 이제 비서관 방부터 들릅니다.',e:`비서관 입김 ${f0(F.sec)} · 해마다 도성 밖 모든 지역 −1.5 · 비서관이 맡으면 큰 공사 1건만`,bad:1,ch:'비'});
 return c}
// ── 위쪽
function rTop(){const y=Math.floor(S.m/12)+1,sp=S.support,yl=4-Math.floor(S.m/12);
 $('dt').innerHTML=`${y}년차<small>${phase==='year'?'한 해':'봄'}</small>`;
 let h=`<span class="goal ${sp<51?'lo':''}" ${T('예상 지지율',`${yl>0?`선거까지 ${yl}년`:'선거'} · 목표 51%`,`지금 ${f1(sp)}%`,'지역 지지율을 인구 비중으로 모은 값입니다. 손대지 않은 지역은 해가 갈수록 더 빨리 식습니다.')}>예상 <b style="color:${sp<51?'var(--brass)':'var(--good)'}">${f0(sp)}%</b><span class="gb"><i style="width:${Math.min(100,sp)}%"></i><b style="left:51%"></b></span></span>`;
 const RT={'민심':'사람들의 마음입니다. 가난할수록, 학생운동이 클수록, 불만이 끓는 지역이 많을수록 내려갑니다.','예산':'공사와 지원에 쓸 돈입니다. 1년 동안 세금에서 쓰고 남은 돈이 연초에 들어옵니다.','산업력':'공장과 광산의 힘입니다.','국력':'나라가 일을 밀어붙이는 힘입니다. 세력 카드에 씁니다.','군 영향력':'군이 나랏일에 얼마나 목소리를 내는지입니다.'};
 for(const k of ['민심','예산','산업력','국력','군 영향력'].filter(numOn))h+=`<span class="rs" ${T(k,'','',RT[k])}>${k==='군 영향력'?'군':k}<i class="${S.res[k]<10?'lo':''}">${f0(S.res[k])}</i></span>`;
 $('res').innerHTML=h;
 const st=[['report','결산'],['meet','회의'],['year','한 해']],ix=st.findIndex(s=>s[0]===phase);
 $('steps').innerHTML=st.map((s,i)=>`<span class="${i===ix?'on':i<ix?'ok':''}"><i></i>${s[1]}</span>`).join(' · ');
 ROOT.querySelectorAll('.ib').forEach(b=>{b.classList.toggle('on',b.dataset.p===tab);const d=b.querySelector('.dot');if(d)d.remove();if(b.dataset.p==='dec'&&tab!=='dec'&&!over)b.insertAdjacentHTML('beforeend','<span class="dot"></span>')})}
ROOT.querySelectorAll('.ib').forEach(b=>b.onclick=()=>{tab=b.dataset.p;tip.style.display='none';render()});
$('auto').dataset.t=esc('비서관에게 맡김')+'|'+esc('지금 단계를 비서관이 대신 처리합니다')+'|'+esc('회의를 맡기면 비서관이 자기 쪽(도성·학생·청년) 위주로 고르고, 비서관 입김이 세집니다')+'|';
// ── 학생운동·의회
const ST=[[0,10,'진정','효과 없음','교정이 조용합니다. 비록 강의실 뒤편에서 몇몇이 수군거리지만, 정문 앞에 서는 학생은 없습니다.'],[11,30,'소요 중','학생 사건이 조금 잦아짐','몇몇 학교에서 연판장이 돌고 있습니다. 비록 아직은 교정 안의 일이지만, 정문 앞에 서는 날이 늘고 있습니다.'],[31,50,'커지는 목소리','해마다 민심 −6','학생들의 목소리가 교정 밖으로 나오고 있습니다. 비록 시민들은 아직 지켜보기만 하지만, 몇몇 신문이 학생들의 이름을 입에 올리기 시작했습니다.'],[51,99,'거리로 나선 학생들 (임시)','해마다 모든 지역 지지율 −3','학생들이 광장으로 나왔습니다. 비록 시민 대부분은 아직 집에 있지만, 줄은 매일 조금씩 길어지고 있습니다.'],[100,100,'대규모 시위','해마다 모든 지역 지지율 −9','광장이 사람으로 가득 찼습니다. 비록 군과 경찰이 길을 막고 있지만, 이제 누구도 이들을 집으로 돌려보낼 수 없습니다.']];
const stg=()=>ST.find(s=>Math.round(F.stu)>=s[0]&&Math.round(F.stu)<=s[1]);
const SEAT=[['lead','지도자를 따르는 의원','#e8e6df','취임과 함께 모인 사람들입니다. 비록 오래 함께한 사이는 아니지만, 지금은 지도자의 이름으로 의석을 지키고 있습니다.'],['old','의원 나리들','#a9a69c','예전부터 의회를 지켜 온 사람들입니다. 비록 지도자 편은 아니지만, 다리 하나, 예산 한 줄이면 손을 들어 주기도 합니다.'],['mil','군 출신 의원','#77746b','군복을 벗고 의원이 된 사람들입니다. 비록 수는 많지 않지만, 표결 날이면 같은 쪽에 함께 손을 듭니다.'],['ind','무소속','#BA7517','정해진 편이 없는 사람들입니다. 비록 의석은 적지만, 과반이 아슬아슬한 날에는 이들의 한 표가 가장 비쌉니다.'],['stu','학생 편 의원','#4a4a4e','광장의 목소리에 이름을 건 의원들입니다.']];
function arcs(){const A=SEAT.filter(a=>F.seats[a[0]]>0),tot=A.reduce((s,a)=>s+F.seats[a[0]],0);let a0=Math.PI,out='';const p=(g,rd)=>`${(100+rd*Math.cos(g)).toFixed(1)} ${(100-rd*Math.sin(g)).toFixed(1)}`;
 A.forEach(a=>{const n=F.seats[a[0]],a1=a0-Math.PI*n/tot;out+=`<path ${T(`${a[1]} (${n}석)`,'','',a[3])} d="M${p(a0,90)} A90 90 0 0 1 ${p(a1,90)} L${p(a1,45)} A45 45 0 0 0 ${p(a0,45)}Z" fill="${a[2]}"/>`;a0=a1});return out+`<line x1="100" y1="6" x2="100" y2="100" stroke="#141416" stroke-width="1.5" stroke-dasharray="3 2"/>`}
// ── 선택지·미리보기
function opts(i){const o=[];const n=E.nextInf(S,i);if(n)o.push({i,it:n,isSp:false,j:0,name:`기반시설 ${n.lv}단계 「${n.n}」`});E.SP[i].forEach((it,j)=>o.push({i,it,isSp:true,j,name:it.k}));return o}
function optState(o){const r=S.reg[o.i],done=o.isSp&&r.sp[o.j],sg2=signed.some(s=>s.i===o.i&&s.isSp===o.isSp&&s.j===o.j);let why=done?'지어짐':sg2?'서명함':E.canBuild(S,o.i,o.it,o.isSp,o.j);if(why==='공사 자리 없음')why=`큰 공사는 한 해 ${BIG}건까지`;if(!why&&signed.some(s=>s.i===o.i))why='이 지역은 올해 이미 서명';return why}
function preview(o){const T2=structuredClone(S),r=T2.reg[o.i],it=o.it;r.d=Math.min(10,r.d+it.d);r.sup=clamp(r.sup+it.sup+(isWish(o)?4:0));if(!o.isSp)r.inf=it.lv;else r.sp[o.j]=1;applySide(T2,o,false);E.calc(T2);
 return{sup0:S.reg[o.i].sup,sup1:r.sup,pc0:S.reg[o.i].pc,pc1:r.pc,nat0:S.support,nat1:T2.support,cost:E.cost(S,o.i,it,o.isSp)}}
// ── 패널: 국정
function pGov(){const b=snap||{},sp=S.support,dl=(k,v)=>{if(b[k]==null)return'<span class="dl"></span>';const d=v-b[k];return`<span class="dl ${d>.4?'up':d<-.4?'dn':''}">${Math.abs(d)<.5?'':(d>0?'+':'')+f0(d)}</span>`};
 const g=S.growth||0,dg=S.debt/S.gdp*100;
 let h=`<p class="pt">국정</p><div style="display:flex;gap:.7em;align-items:center"><div style="width:2.4em;height:2.9em;background:#e8e6df;border-radius:50% 50% 4px 4px"></div><div><div>${B&&B.fill?B.fill('[이름]'):'[이름]'}</div><div class="rq" style="text-align:left">지도자 · 다음 선거 4년차 끝</div></div></div>
 <p class="h">시국</p>${allCards().map(c=>`<span class="ic ${c.bad?'n':c.kind==='stage'?'s':''}" ${T('시국 · '+c.n,'',c.e,c.t)}>${c.ch||c.n[0]}</span>`).join('')}
 <p class="h"><span>나라 살림</span><span>지난 결산 이후</span></p>
 <div class="row">예상 지지율<span class="dots"></span><span class="${sp<51?'dn':'up'}">${f0(sp)}%</span>${dl('sup',sp)}</div>`;
 for(const k of ['민심','예산','산업력','군 영향력','국력'].filter(numOn))h+=`<div class="row">${k}<span class="dots"></span>${f0(S.res[k])}${dl(k,S.res[k])}</div>`;
 h+=`${numOn('GDP')?`<div class="row" ${T('GDP',`${f1(eok(S.gdp))}억 ${U}`,`지난 1년 ${sg(g)}%`,`1인당 소득 ${f0(S.pc)}${U} · 인구 ${f0(S.pop)}만`)}>GDP<span class="dots"></span>${f1(eok(S.gdp))}억<span class="dl ${g>=0?'up':'dn'}">${g>=0?'▲':'▼'}${f1(Math.abs(g))}</span></div>
 <div class="row" ${T('부채',`GDP의 ${f0(dg)}%`,`이자율 ${f1(S.rate*100)}%`,'재무 장관이 알아서 꾸립니다.')}>부채<span class="dots"></span>${f0(dg)}%<span class="dl"></span></div>`:''}
 ${PARL?`<p class="h">의회 · 과반 101석</p><svg viewBox="0 0 200 104" width="62%" role="img"><title>의회</title>${arcs()}</svg>`:''}`;
 return h}
// ── 올해의 일: 효과는 말로만 보여 주고 숫자는 결산에서
const EVS=window.GOV_EVENTS||[];
function fxText(f){const a=[];if(f.bud)a.push(`예산 ${sg(f.bud,0)}`);if(f.mood)a.push(`민심 ${sg(f.mood,0)}`);if(f.army)a.push(`군 ${sg(f.army,0)}`);if(f.pow)a.push(`국력 ${sg(f.pow,0)}`);if(f.ind)a.push(`산업력 ${sg(f.ind,0)}`);if(f.stu)a.push(`학생운동 ${sg(f.stu,0)}`);if(f.seat)a.push('무소속 4석 → 지도자 편');if(f.allsup)a.push(`모든 지역 ${sg(f.allsup,0)}`);if(f.low)a.push(`가장 낮은 지역 ${sg(f.low,0)}`);if(f.debt)a.push('빚 일부 상환');if(f.sec)a.push(`비서관 입김 ${sg(f.sec,0)}`);if(f.negl&&neglIdx()>=0)a.push(`${S.reg[neglIdx()].n} ${sg(f.negl,0)}`);(f.sup||[]).forEach(([i,d])=>a.push(`${S.reg[i].n} ${sg(d,0)}`));return a.join(' · ')||'변화 없음'}
function applyFx(f){const R=S.res;if(f.bud)R['예산']=clamp(R['예산']+f.bud);if(f.mood)R['민심']=clamp(R['민심']+f.mood);if(f.army)R['군 영향력']=clamp(R['군 영향력']+f.army);if(f.pow)R['국력']=clamp(R['국력']+f.pow);if(f.ind)R['산업력']=clamp(R['산업력']+f.ind);if(f.stu)F.stu=clamp(F.stu+f.stu);
 if(f.seat&&F.seats.ind>=4){F.seats.ind-=4;F.seats.lead+=4}if(f.debt)S.debt=Math.max(0,S.debt-S.gdp*.01);if(f.sec)F.sec=clamp(F.sec+f.sec);
 const bump=(i,d)=>{S.reg[i].sup=clamp(S.reg[i].sup+d);S.reg[i].bon=(S.reg[i].bon||0)+d*.5;if(d>0)S.reg[i].touch=1};
 (f.sup||[]).forEach(([i,d])=>bump(i,d));if(f.negl){const i=neglIdx();if(i>=0)bump(i,f.negl)}if(f.allsup)S.reg.forEach((r,i)=>bump(i,f.allsup));if(f.low){const i=S.reg.map((r,i)=>[r.sup,i]).sort((a,b)=>a[0]-b[0])[0][1];bump(i,f.low)}E.calc(S)}
const STORY=['취임 첫해의 이야기가 이 자리에 들어갑니다. 장관들과의 첫 회의, 첫 신문, 첫 결정.','둘째 해의 이야기 자리입니다. 대본의 장면들이 순서대로 이어집니다.','셋째 해의 이야기 자리입니다. 갈림길이 다가옵니다.','넷째 해의 이야기 자리입니다. 위기, 그리고 선거전.'];
function drawEvents(){const pool=EVS.filter(e=>evOk(e)&&!seenEv.has(e)),rest=EVS.filter(e=>evOk(e)&&seenEv.has(e));const p=(pool.length>=2?pool:pool.concat(rest)).slice().sort(()=>Math.random()-.5);yearEv=p.slice(0,2);if(devQ.length){const q=devQ.splice(0,2).map(i=>EVS[i]).filter(Boolean);yearEv=q.concat(yearEv.filter(e=>!q.includes(e))).slice(0,2)}yearEv.forEach(e=>seenEv.add(e))}
// ── 패널: 결재
function pDec(){const y=Math.floor(S.m/12)+1;
 if(phase==='meet'){let h=`<p class="pt">결재 · ${y}년차 국정 회의</p><div class="rq" style="text-align:left">예산 ${f0(S.res['예산'])} · 큰 공사 ${signed.length}/${BIG} · 작은 지원 ${smallUsed.length}/${SMALLN} · 오른쪽 지도에서 지역을 고르세요</div>${guideBox()}`;
  if(sel<0){h+=`<p class="h"><span>지역</span><span>★ 바라는 것 · 지지율</span></p>`+S.reg.map((r,i)=>({r,i})).sort((a,b)=>a.r.sup-b.r.sup).map(({r,i})=>`<div class="dc" data-r="${i}" ${T(r.n,`인구 ${f0(r.pop/S.pop*100)}% · 기반시설 ${r.inf}단계 · 주된 세력 ${E.REG[i].grp}`,wish[i]?`바라는 것: ${wish[i].name}`:'',r.neg>=1?`${r.neg}년째 손길이 닿지 않았습니다.`:'')}><span>${r.n}${r.neg>=2?' <span class="dn" style="font-size:.85em">잊힘</span>':''}</span><span class="rq ${r.sup<51?'dn':''}">${wish[i]?'★ ':''}지지율 ${f0(r.sup)} · 인구 ${f0(r.pop/S.pop*100)}%</span></div>`).join('')}
  else{const r=S.reg[sel];h+=`<p class="h"><span>${r.n} · 인구 ${f0(r.pop/S.pop*100)}% · 지지율 ${f0(r.sup)}</span><a data-back style="cursor:pointer;color:var(--mu)">← 지역 목록</a></p>`;
   if(wish[sel])h+=`<div class="paper" style="margin-bottom:.3em">★ ${r.n} 사람들은 「${wish[sel].name}」을 바랍니다. 들어주면 지지율이 4 더 오릅니다.</div>`;
   opts(sel).forEach((o,k)=>{const why=optState(o),pv=!why?preview(o):null,on=optSel&&optSel.i===o.i&&optSel.isSp===o.isSp&&optSel.j===o.j,lk=why&&why!=='지어짐'&&why!=='서명함',sd=sideOf(o);
    h+=`<div class="dc ${on?'on':''} ${lk?'lock':why?'done':''}" data-o="${k}" ${T(o.name,o.isSp?`필요: 기반시설 ${o.it.inf}단계 이상`:'기반시설',sd.txt==='손해 없음'?'손해 없음':`손해: ${sd.txt}`,o.it.txt)}><span><span class="k">${k+1}</span>${isWish(o)?'★ ':''}${o.name}</span><span class="rq">${why||`예산 ${E.cost(S,o.i,o.it,o.isSp)}`}</span></div>${pv?`<div class="pv">지지율 <span class="${pv.sup1>=pv.sup0?'up':'dn'}">${f0(pv.sup0)} → ${f0(pv.sup1)}</span> · 전국 ${f1(pv.nat0)} → <span class="${pv.nat1>=pv.nat0?'up':'dn'}">${f1(pv.nat1)}%</span><br>${sd.txt==='손해 없음'?'<span style="color:var(--dim)">손해 없음</span>':`<span class="dn">손해</span> ${sd.txt}`}</div>`:''}`});
   if(optSel&&optSel.i===sel){const pv=preview(optSel);h+=`<button class="big" data-sign>서명 · 예산 ${f0(S.res['예산'])} → ${f0(S.res['예산']-pv.cost)}</button>`}
   const su=smallUsed.includes(sel),can=!su&&smallUsed.length<SMALLN&&S.res['예산']>=3;
   h+=`<p class="h"><span>작은 지원</span><span>한 해 ${SMALLN}번 · 바로 효과</span></p><div class="dc ${can?'':'lock'}" data-small="${sel}" ${T(SMALL[sel],'예산 3 · 바로','이 지역 지지율 +4',SMALLT[sel])}><span>${SMALL[sel]}</span><span class="rq">${su?'올해 함':smallUsed.length>=SMALLN?'올해 다 씀':S.res['예산']<3?'예산 부족':'예산 3 · 지지율 +4'}</span></div>`}
  h+=`<p class="h"><span>올해 한 것</span><span>큰 공사 ${signed.length}/${BIG} · 작은 지원 ${smallUsed.length}/${SMALLN}</span></p>${signed.map(x=>`<span class="chip">${S.reg[x.i].n} · ${x.name}</span>`).join('')}${smallUsed.map(i=>`<span class="chip">${SMALL[i]}</span>`).join('')}${!signed.length&&!smallUsed.length?'<div class="rq" style="text-align:left">아직 없음</div>':''}
  <button class="big ${signed.length+smallUsed.length?'':'q'}" data-endmeet>회의를 마치고 한 해를 시작한다 →</button>`;return h}
 if(phase==='year'){let h=`<p class="pt">결재 · ${y}년차 한 해</p>${yearNote()}`;
  if(!storyDone)return h+`<button class="big" data-story>이야기를 본다 →</button>`;
  const ev=yearEv[evIdx];if(ev){h+=`<p class="h"><span>올해의 일 ${evIdx+1}/${yearEv.length}</span><span>${who(ev.w)}</span></p><div class="paper">${evText(ev)}</div>`+ev.o.map((o,j)=>`<div class="dc" data-ev="${j}"><span><span class="k">${j+1}</span>${o[0]}</span><span class="rq">${o[1]}${devPeek()?`<br><b class="dvx">${fxText(o[2])}</b>`:''}</span></div>`).join('')+`<div class="rq" style="text-align:left;margin-top:.4em">정확한 결과는 내년 결산에 나옵니다.</div>`}
  else h+=`<button class="big" data-endyear>한 해를 보낸다 →</button>`;return h}
 const L=lastYear;let h=`<p class="pt">결재 · ${y}년차 연초 결산</p><div class="rq" style="text-align:left">지난해의 결과입니다. 오른쪽 지도에서 한 곳씩 짚어 드립니다.</div><p class="h"><span>공사</span>${stepCtl()}</p>`;
 h+=L.done.length?L.done.map((d,k)=>{const r=S.reg[d.i],b=L.before.reg[d.i],nm=d.isSp?d.k:`기반시설 ${d.lv}단계 「${E.INF[d.lv-1].n}」`;return`<div class="paper" style="${flash[focus]===d.i?'border-color:var(--good)':''}"><b>${r.n} · ${nm}</b>${d.wish?' <span class="up">★ 바라던 것</span>':''}<br>지지율 ${f0(b.sup)} → <span class="${r.sup>=b.sup?'up':'dn'}">${f0(r.sup)}</span> · 소득 ${f0(b.pc)} → <span class="up">${f0(r.pc)}${U}</span>${d.side&&d.side!=='손해 없음'?`<br><span class="dn">손해</span> ${d.side}`:''}${effLine(d)}</div>`}).join(''):'<div class="paper">지난해에는 끝난 공사가 없었습니다.</div>';
 if(L.ev.length)h+=`<p class="h">올해의 일 결과</p><div class="paper">${L.ev.map(e=>`${e.n} → ${e.fx}`).join('<br>')}</div>`;
 const net=L.tax-L.spend,ds=L.dsup.map((d,i)=>({d,i})).sort((a,b)=>b.d-a.d);
 h+=`<p class="h">곳간</p><div class="paper">세금 ${f1(eok(L.tax))}억 · 나간 돈 ${f1(eok(L.spend))}억 · 남은 돈 <span class="${net>=0?'up':'dn'}">${sg(eok(net))}억</span> → 예산 <b>${f0(S.res['예산'])}</b></div>
 <p class="h">지지율</p><div class="paper">전국 ${f1(L.before.sup)} → <b class="${S.support>=L.before.sup?'up':'dn'}">${f1(S.support)}%</b><br>${ds.filter(x=>x.d>=1).slice(0,2).map(x=>`${S.reg[x.i].n} <span class="up">${sg(x.d,0)}</span>`).join(' · ')}${ds.filter(x=>x.d<=-1).slice(-2).reverse().map(x=>` · ${S.reg[x.i].n} <span class="dn">${sg(x.d,0)}</span>`).join('')}
 ${L.neglect.length?`<br><span style="color:#8a826e">손길이 닿지 않은 곳: ${L.neglect.map(n=>`${S.reg[n[0]].n}(${n[1]}년째)`).join(', ')}. 해가 갈수록 더 빨리 식습니다.</span>`:''}</div>`;
 return h+(over?'':`<button class="big" data-meet>${y}년차 국정 회의를 연다 →</button>`)}
// ── 패널: 세력 (한 해 한 번 쓰는 카드)
const FCARD=[['ind','무소속 의원 포섭','예산 2 · 국력 1','무소속 4석이 지도자 편으로','무소속 의원 몇을 집무실로 부릅니다. 비록 이들의 한 표는 싸지 않지만, 과반이 아슬아슬한 날에는 그 값을 합니다.',()=>F.seats.ind>=4&&S.res['예산']>=2&&S.res['국력']>=1,()=>{S.res['예산']-=2;S.res['국력']-=1;F.seats.ind-=4;F.seats.lead+=4;say('비서관','의원님들, 커피는 공짜예요. 그다음부터는 공짜가 아니고요.')}],
 ['stu','학생 대표 면담','국력 2','학생운동 −10 · 도성 +2','학생 대표 몇을 집무실로 부릅니다. 비록 무엇을 약속할지는 정하지 않았지만, 문이 열려 있다는 것만으로도 말이 달라집니다.',()=>S.res['국력']>=2&&F.stu<100,()=>{S.res['국력']-=2;F.stu=clamp(F.stu-10);S.reg[2].sup=clamp(S.reg[2].sup+2);say('비서관','다섯 명만 들어오라고 했어요. 각하, 표정 관리 부탁드려요.')}],
 ['mil','군 부대 위문','예산 2','군 영향력 +3 · 서쪽 국경 +2','국경 부대를 찾아 병사들과 밥을 먹습니다. 비록 군의 목소리가 조금 커지겠지만, 국경 사람들은 든든해합니다.',()=>S.res['예산']>=2,()=>{S.res['예산']-=2;S.res['군 영향력']=clamp(S.res['군 영향력']+3);S.reg[3].sup=clamp(S.reg[3].sup+2);S.reg[3].touch=1;sayM('국방','mil',{},'병사들이 오래 이야기할 겁니다, 각하.')}]];
function pFac(){const s=stg(),v=Math.round(F.stu);
 return`<p class="pt">세력</p><p class="h"><span>학생운동 · ${v} · <span class="${v>30?'dn':''}">${s[2]}</span></span></p>
 <div class="sbar" ${T('학생운동 · '+s[2],'0–10 진정 · 11–30 소요 중 · 31–50 커지는 목소리 · 51–99 (임시) · 100 대규모 시위',s[3],s[4])}><i style="width:${F.stu}%;${v>30?'background:var(--brass)':''}"></i>${[10,30,50].map(t=>`<span class="tick" style="left:${t}%"></span><span class="tl" style="left:${t}%">${t}</span>`).join('')}<span class="tl" style="left:97%">100</span></div>
 <p class="h"><span>비서관 입김</span><span>${f0(F.sec)}</span></p><div class="sbar" style="margin-bottom:.6em" ${T('비서관 입김','','회의를 비서관에게 맡길수록 커집니다','비서관이 나랏일에 얼마나 깊이 들어와 있는지입니다. '+SEC_LINE+'을 넘으면 시국에 「비서관의 결재」가 붙습니다.')}><i style="width:${F.sec}%;${F.sec>=SEC_LINE?'background:var(--brass)':''}"></i></div>
 <p class="h"><span>세력 카드</span><span>한 해 한 번씩</span></p>`+FCARD.filter(c=>PARL||c[0]!=='ind').map(c=>{const used=cardsUsed[c[0]],ok=!used&&!over&&phase!=='report'&&c[5]();return`<div class="dc ${ok?'':'lock'}" data-fc="${c[0]}" ${T(c[1],c[2],c[3],c[4])}><span>${c[1]}</span><span class="rq">${used?'올해 씀':phase==='report'?'회의 때부터':c[2]}</span></div>`}).join('')+
 `${PARL?`<p class="h">의회 · 과반 101석</p><svg viewBox="0 0 200 104" width="56%" role="img"><title>의회</title>${arcs()}</svg>`:''}
 <p class="h"><span>지역별 지지율</span><span>전국 ${f0(S.support)}%</span></p>`+S.reg.map((r,i)=>`<div class="br" ${T(r.n+' 지지율',`인구 ${f0(r.pop/S.pop*100)}% · 주된 세력: ${E.REG[i].grp}`,r.neg?`${r.neg}년째 손길 없음`:'','')}><span>${r.n}</span><div class="bar"><i style="width:${r.sup}%;${r.sup<51?'background:var(--brass)':''}"></i><span class="mk" style="left:51%"></span></div><span class="r">${f0(r.sup)}</span></div>`).join('')}
// ── 패널: 국토 (지역마다 지금 바라는 것)
function pLand(){return`<p class="pt">국토</p><div class="rq" style="text-align:left">지역마다 지금 바라는 것이 있습니다. 들어주면 지지율이 더 오릅니다. 손대지 않은 해가 이어지면 기대가 점점 빨리 식습니다.</div>
 <p class="h"><span>지역</span><span>기반시설 · 지지율 · 인구</span></p>`+S.reg.map((r,i)=>`<div class="dc ${i===sel?'on':''}" data-r="${i}" ${T(r.n,E.REG[i].grp,`1인당 소득 ${f0(r.pc)}${U}`,wish[i]?`바라는 것: ${wish[i].name}`:'')}><span>${r.n}${r.neg>=1?` <span class="dn" style="font-size:.85em">${r.neg}년 손길 없음</span>`:''}</span><span class="rq">${'●'.repeat(r.inf)}${'○'.repeat(5-r.inf)} · ${f0(r.sup)} · ${f0(r.pop/S.pop*100)}%</span></div>${wish[i]?`<div class="pv" style="margin-left:.6em">★ ${wish[i].name}</div>`:''}`).join('')}
// ── 지도
const NC=['#1a1f26','#2a2a2e','#000','#4e3f28','#4b3833','#4b5548','#414b59'];
const LAYER={sup:['지역 지지율',r=>(r.sup-30)/40,r=>f0(r.sup)],inf:['기반시설',r=>(r.inf-1)/4,r=>r.inf+'단계']};
const lc=v=>{v=Math.max(0,Math.min(1,v));const a=[70,52,30],b=[232,222,196];return`rgb(${a.map((x,i)=>Math.round(x+(b[i]-x)*v))})`};
const CEN=[...Array(8)].map((_,i)=>{let sx=0,sy=0,m=0;for(let k=0;k<W*H;k++)if(RG[k]===i){sx+=k%W;sy+=(k/W)|0;m++}return[sx/m-X0+.5,sy/m-Y0+.5]});
const CELLSOF=[...Array(8)].map((_,i)=>{const a=[];for(let k=0;k<W*H;k++)if(RG[k]===i)a.push([k%W,(k/W)|0]);return a});
let cs=12;
function drawMap(){const cv=$('map'),box=$('mapbox');if(box.style.display==='none')return;const w=X1-X0+1,h=Y1-Y0+1;cs=Math.min(box.clientWidth/w,box.clientHeight/h);const cw=w*cs,ch=h*cs;cv.width=cw*2;cv.height=ch*2;cv.style.width=cw+'px';cv.style.height=ch+'px';const cx=cv.getContext('2d');cx.setTransform(2,0,0,2,0,0);zoomTo(cx,cw,ch);
 cx.fillStyle=NC[0];cx.fillRect(0,0,cw,ch);const L=LAYER[layer];
 for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const k=y*W+x,n=CELLS[k];if(!n)continue;cx.fillStyle=n===2?lc(L[1](S.reg[RG[k]])):NC[n];cx.fillRect((x-X0)*cs,(y-Y0)*cs,cs+.5,cs+.5)}
 // 불빛: 기반시설 3단계부터 마을 불빛이 켜짐
 S.reg.forEach((r,i)=>{if(r.inf<3)return;const n=(r.inf-2)*4,c=CELLSOF[i];for(let k=0;k<n;k++){const p=c[(k*37+i*11)%c.length];cx.fillStyle=`rgba(255,214,140,${.35+.12*r.inf})`;cx.beginPath();cx.arc((p[0]-X0+.5)*cs,(p[1]-Y0+.5)*cs,cs*.13,0,7);cx.fill()}});
 const ln=(a,b,c,d,col,lw,ds)=>{cx.strokeStyle=col;cx.lineWidth=lw;cx.setLineDash(ds||[]);cx.beginPath();cx.moveTo(a,b);cx.lineTo(c,d);cx.stroke();cx.setLineDash([])};
 for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const k=y*W+x;for(const [m,hz] of [[k+1,0],[k+W,1]]){const a=CELLS[k],b=CELLS[m];let col=null,lw=1;
  if(a===2&&b===2&&RG[k]!==RG[m])col='rgba(14,14,16,.6)';else if((a===2)!==(b===2)){col=(a===0||b===0)?'#7e8790':((a===4||b===4)?'#BA7517':'#0e0e10');lw=(a===4||b===4)?2.5:1.6}
  if(!col)continue;const px=(x-X0)*cs,py=(y-Y0)*cs;hz?ln(px,py+cs,px+cs,py+cs,col,lw):ln(px+cs,py,px+cs,py+cs,col,lw)}}
 const outline=(i,col,lw)=>{for(const [x,y] of CELLSOF[i]){const k=y*W+x,px=(x-X0)*cs,py=(y-Y0)*cs;if(RG[k-1]!==i)ln(px,py,px,py+cs,col,lw);if(RG[k+1]!==i)ln(px+cs,py,px+cs,py+cs,col,lw);if(RG[k-W]!==i)ln(px,py,px+cs,py,col,lw);if(RG[k+W]!==i)ln(px,py+cs,px+cs,py+cs,col,lw)}};
 if(phase==='report'&&flash.length){flash.forEach((i,k)=>outline(i,k===focus?`rgba(143,174,134,${.55+.45*Math.sin(pulse)})`:'rgba(143,174,134,.35)',k===focus?3.5:2))}
 if(sel>=0)outline(sel,'#fff6dd',2.2);
 const P=i=>[CEN[i][0]*cs,CEN[i][1]*cs];
 for(let i=0;i<8;i++)for(const j of E.ADJ[i])if(j>i&&S.reg[i].inf>=3&&S.reg[j].inf>=3)ln(...P(i),...P(j),'#e8e6df',2.4);
 const pv=optSel&&phase==='meet'?preview(optSel):null;if(pv&&!optSel.isSp&&optSel.it.lv===3)for(const j of E.ADJ[optSel.i])if(S.reg[j].inf>=3)ln(...P(optSel.i),...P(j),'#BA7517',2.4,[6,3]);
 signed.forEach(s=>{if(!s.isSp&&s.lv===3)for(const j of E.ADJ[s.i])if(S.reg[j].inf>=3)ln(...P(s.i),...P(j),'#8a6a3a',2,[3,3])});
 for(let i=0;i<8;i++)drawSp(cx,i,S.reg[i]);
 cx.textAlign='center';cx.textBaseline='middle';
 const num=(t,x,y,col)=>{cx.font=`${Math.max(11,cs*.95)}px serif`;cx.lineWidth=3;cx.strokeStyle='rgba(12,12,14,.85)';cx.strokeText(t,x,y);cx.fillStyle=col;cx.fillText(t,x,y)};
 for(let i=0;i<8;i++){const [x,y]=P(i),r=S.reg[i];cx.font=`${Math.max(9,cs*.68)}px 'Noto Serif KR',serif`;cx.lineWidth=3;cx.strokeStyle='rgba(12,12,14,.85)';cx.strokeText((phase==='meet'&&wish[i]?'★':'')+r.n,x,y-cs*.55);cx.fillStyle='#f3ecdc';cx.fillText((phase==='meet'&&wish[i]?'★':'')+r.n,x,y-cs*.55);
  const nx=signed.find(s=>s.i===i&&!s.isSp)||(optSel&&optSel.i===i&&!optSel.isSp)?r.inf+1:0;
  for(let l=0;l<5;l++){cx.beginPath();cx.arc(x-cs*1.1+l*cs*.55,y+cs*.3,cs*.17,0,7);cx.fillStyle=l<r.inf?'#e8c98a':l<nx?'#BA7517':'rgba(20,20,22,.75)';cx.fill()}
  const sp=signed.filter(s=>s.i===i&&s.isSp).map(()=>'+');
  sp.forEach((c,k)=>{const bx=x-cs*.6+k*cs*1.1,by=y+cs*1.05;cx.fillStyle=c==='+'?'#BA7517':'#3a352a';cx.fillRect(bx-cs*.45,by-cs*.42,cs*.9,cs*.84);cx.fillStyle='#e9dfc6';cx.font=`${Math.max(8,cs*.55)}px serif`;cx.fillText(c,bx,by)});
  if(layer==='sup'){cx.font=`${Math.max(9,cs*.62)}px serif`;cx.lineWidth=3;cx.strokeStyle='rgba(12,12,14,.85)';cx.strokeText(f0(r.sup),x+cs*2.1,y+cs*.3);cx.fillStyle=r.sup<35?'#d08a3a':'#e8c98a';cx.fillText(f0(r.sup),x+cs*2.1,y+cs*.3)}
  if(pv&&optSel.i===i){const d=pv.sup1-pv.sup0;num(sg(d,0),x+cs*2.3,y-cs*1.4,d>=0?'#8fae86':'#BA7517')}
  if(phase==='report'&&lastYear&&Math.abs(lastYear.dsup[i])>=1){const d=lastYear.dsup[i];num(sg(d,0),x+cs*2.3,y-cs*1.4,d>=0?'#8fae86':'#BA7517')}}
 const lb=(t,x,y,c)=>{cx.font=`${Math.max(8,cs*.55)}px serif`;cx.lineWidth=3;cx.strokeStyle='rgba(10,10,12,.85)';cx.strokeText(t,x,y);cx.fillStyle=c;cx.fillText(t,x,y)};
 lb('중립국',(40-X0)*cs,(21-Y0)*cs,'#aab4c2');lb('약한 이웃',(36.5-X0)*cs,(30-Y0)*cs,'#b2bfae');lb('강한 이웃',(36.5-X0)*cs,(38.5-Y0)*cs,'#c9a99e');if(storyCh>=6)lb('만 건너 그 나라',(57-X0)*cs,(20.2-Y0)*cs,'#c9a46a');
 $('ltabs').innerHTML=Object.keys(LAYER).map(k=>`<button data-l="${k}" class="${k===layer?'on':''}">${LAYER[k][0]}</button>`).join('')}
$('ltabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){layer=b.dataset.l;drawMap()}});
$('map').addEventListener('click',e=>{if(zc>1.02)return;const r=e.target.getBoundingClientRect(),k=r.width/e.target.offsetWidth||1,x=Math.floor((e.clientX-r.left)/k/cs)+X0,y=Math.floor((e.clientY-r.top)/k/cs)+Y0,g=RG[y*W+x];if(g<0||g==null)return;sel=g;optSel=null;if(phase==='meet')tab='dec';render()});
setInterval(()=>{if(HOST.hidden&&!STANDALONE)return;if(phase==='report'&&flash.length&&$('mapbox').style.display!=='none'){pulse+=.5;if(!manual&&Math.floor(pulse/7)%Math.max(1,flash.length)!==focus){focus=Math.floor(pulse/7)%flash.length;if(tab==='dec')lp.innerHTML=pDec();rFocus()}drawMap()}},120);
// ── 한 해 돌리기
function runYear(){const before={sup:S.support,reg:S.reg.map(r=>({sup:r.sup,pc:r.pc})),gdp:S.gdp,bud:S.res['예산']};let tax=0,spend=0;S.done=[];
 for(let m=0;m<12;m++){tax+=S.taxRev/12;spend+=S.spendT/12;E.tick(S);
  F.stu=clamp(F.stu+.25-(S.res['민심']-50)*.015+(S.reg[2].inf>=4?.15:0));const v=Math.round(F.stu);if(v>=31&&v<=50)S.res['민심']=clamp(S.res['민심']-.5);if(v>=51)S.reg.forEach(r=>r.sup=clamp(r.sup-(v>=100?.75:.25)));
  (S.done||[]).splice(0).forEach(d=>{const o={i:d.i,isSp:d.isSp,j:d.j,it:d.isSp?E.SP[d.i][d.j]:E.INF[d.lv-1]};const s=signed.find(x=>x.i===d.i&&x.isSp===d.isSp&&x.j===d.j);applySide(S,o,true);
   if(s&&s.wish){S.reg[d.i].sup=clamp(S.reg[d.i].sup+4);S.reg[d.i].bon=(S.reg[d.i].bon||0)+2.5}(S._done=S._done||[]).push({...d,wish:s&&s.wish,side:sideOf(o).txt})})}
 // 방치: 손길이 닿지 않은 해가 이어질수록 더 크게 식음
 const neglect=[];S.reg.forEach((r,i)=>{const t=r.touch||signed.some(s=>s.i===i)||smallUsed.includes(i);if(t)r.neg=0;else{r.neg++;const d=1.2*r.neg;r.sup=clamp(r.sup-d);r.bon=(r.bon||0)-d*.8;neglect.push([i,r.neg])}r.touch=0});
 if(F.sec>=SEC_LINE)S.reg.forEach((r,i)=>{if(i!==2){r.sup=clamp(r.sup-1.5);r.bon=(r.bon||0)-1}});
 // 불만이 끓는 지역은 나라 전체로 번짐
 S.reg.forEach(r=>{if(r.sup<30){S.res['민심']=clamp(S.res['민심']-2);F.stu=clamp(F.stu+3)}});
 E.calc(S);const done=S._done||[];S._done=[];
 lastYear={before,tax,spend,done,neglect,ev:lastYear&&lastYear.pendingEv||[],dsup:S.reg.map((r,i)=>r.sup-before.reg[i].sup)};flash=done.map(d=>d.i);focus=0;pulse=0;signed=[];smallUsed=[];cardsUsed={};sel=-1;optSel=null}
function takeSnap(){snap={sup:S.support};for(const k in S.res)snap[k]=S.res[k]}
// ── 행동
function sign(s){const pv=preview(s);if(!E.build(S,s.i,s.it,s.isSp,s.j))return false;signed.push({...s,lv:s.it.lv,cost:pv.cost,wish:isWish(s)});log(`${S.reg[s.i].n} · ${s.name}에 서명했다.`);sayM(s.isSp?SPK(s.i):'내무','sign',{r:S.reg[s.i].n,nm:s.name},`${S.reg[s.i].n}에 ${E.jo(s.name,'을','를')} 시작하겠습니다. 결과는 내년 연초에 보고드리겠습니다.`,`예산 −${pv.cost}${isWish(s)?' · ★ 바라던 것':''}`);optSel=null;E.calc(S);return true}
function small(i){if(smallUsed.includes(i)||smallUsed.length>=SMALLN||S.res['예산']<3)return false;S.res['예산']-=3;smallUsed.push(i);S.reg[i].sup=clamp(S.reg[i].sup+4);S.reg[i].bon=(S.reg[i].bon||0)+1.5;E.calc(S);log(SMALL[i]+'.');say('비서관',`${SMALLT[i]} 사진 잘 나올 거예요.`,`${S.reg[i].n} 지지율 +4`);return true}
let pendingEv=[];
function endMeet(){phase='year';storyDone=false;evIdx=0;yearEv=[];if(STANDALONE)drawEvents();sel=-1;optSel=null;tab='dec';pendingEv=[];
 const n=signed.length+smallUsed.length;log(n?`국정 회의가 끝났다. 큰 공사 ${signed.length}건, 작은 지원 ${smallUsed.length}건.`:'국정 회의가 끝났다. 올해는 아무것도 하지 않았다.');
 say('비서관',n?'장관들이 서류를 들고 나갔어요. 이제 한 해가 시작돼요.':'올해는 아무것도 안 하시는 거예요? 표는 가만히 있으면 안 와요, 각하. 오히려 도망가요.');hook('meet')}
function showStory(){storyDone=true}
function pickEv(j){const e2=yearEv[evIdx],o2=e2.o[j];applyFx(o2[2]);pendingEv.push({n:o2[0],fx:fxText(o2[2])});log(`${o2[0]} — ${e2.t.slice(0,20)}…`);say(e2.w,o2[3],o2[1]);evIdx++}
function endYear(){takeSnap();lastYear=Object.assign(lastYear||{},{pendingEv});runYear();phase='report';tab='dec';const L=lastYear;
 log(L.done.length?`지난해 공사 ${L.done.length}건이 끝났다.`:'지난해에는 끝난 공사가 없었다.');
 sayM(L.done.length?SPK(L.done[0].i):'재무',L.done.length?'rep':'rep0',{},L.done.length?`각하, 지난해 서명하신 공사가 끝났습니다. 지도에서 한 곳씩 보여 드리겠습니다.`:'지난해에는 끝난 공사가 없었습니다.',`전국 예상 ${f1(L.before.sup)} → ${f1(S.support)}%${L.neglect.length?` · 손길 없는 곳 ${L.neglect.length}곳`:''}`);
 manual=false;if(S.m>=48||finalMode){over=true;setTimeout(election,900)}else hook('report')}
function goMeet(){phase='meet';flash=[];tab='dec';pickWishes();say('비서관',S.support<51?`예상이 ${f0(S.support)}%예요. 이대로면 져요. ★ 표시가 지역이 바라는 거예요.`:`예상 ${f0(S.support)}%예요. 손 놓으면 금방 떨어져요.`);hook('goMeet')}
function useCard(id){const c=FCARD.find(x=>x[0]===id);if(!c||cardsUsed[id]||phase==='report'||!c[5]())return;c[6]();cardsUsed[id]=1;log(c[1]+'.');E.calc(S)}
lp.addEventListener('click',e=>{if(over)return;const t=e.target;if(extraClick(t))return;
 const r=t.closest('[data-r]');if(r){sel=+r.dataset.r;optSel=null;if(phase==='meet')tab='dec';render();return}
 if(t.closest('[data-back]')){sel=-1;optSel=null;render();return}
 const o=t.closest('[data-o]');if(o&&!o.classList.contains('lock')&&!o.classList.contains('done')){optSel=opts(sel)[+o.dataset.o];const pv=preview(optSel);sayM(optSel.isSp?SPK(sel):'내무','pv',{r:S.reg[sel].n,nm:optSel.name,a:f0(pv.sup0),b:f0(pv.sup1)},`${S.reg[sel].n}에 ${E.jo(optSel.name,'을','를')} 하시면 지지율이 ${f0(pv.sup0)}에서 ${f0(pv.sup1)}쯤 될 겁니다.`,sideOf(optSel).txt==='손해 없음'?'손해 없음':'손해: '+sideOf(optSel).txt);render();return}
 if(t.closest('[data-sign]')){sign(optSel);render();return}
 const sm=t.closest('[data-small]');if(sm&&!sm.classList.contains('lock')){small(+sm.dataset.small);render();return}
 const fc=t.closest('[data-fc]');if(fc&&!fc.classList.contains('lock')){useCard(fc.dataset.fc);render();return}
 if(t.closest('[data-endmeet]')){endMeet();render();return}
 if(t.closest('[data-story]')){showStory();render();return}
 const ev=t.closest('[data-ev]');if(ev){pickEv(+ev.dataset.ev);render();return}
 if(t.closest('[data-endyear]')){endYear();render();return}
 if(t.closest('[data-meet]')){goMeet();render();return}});
// ── 비서관에게 맡김: 편하지만 비서관 쪽(도성·학생·청년) 위주로 고르고 입김이 셈
$('auto').onclick=()=>{if(over)return;
 if(phase==='report')goMeet();
 else if(phase==='meet'){let n=0;const pref=i=>i===2?4:i===0||i===6?1.5:.6;
  while(signed.length<(F.sec>=SEC_LINE?1:BIG)){let best=null;S.reg.forEach((r,i)=>{if(signed.some(s=>s.i===i))return;opts(i).forEach(o=>{if(optState(o))return;const pv=preview(o),v=(pv.nat1-pv.nat0+.3)*pref(i)/pv.cost;if(!best||v>best.v)best={o,v}})});if(!best||!sign(best.o))break;n++}
  small(2);F.sec=clamp(F.sec+10);sel=-1;endMeet();say('비서관',n?`제가 ${n}건 골랐어요. 도성 쪽을 조금 챙겼고요. 마음에 안 드시면… 이미 서명했어요. 농담이에요.`:'곳간이 비었어요. 올해는 쉬어 가시죠.','비서관 입김 +10')}
 else if(phase==='year'){if(!storyDone)showStory();else if(evIdx<yearEv.length)pickEv(0);else endYear()}
 render()};
// ── 선거
function election(){let tot=Math.round(S.support);if(tot===50)tot=Math.random()<.5?49:51;const win=tot>=51;
 $('mbox').innerHTML=`<p class="pt">선거 결과</p><div class="rq" style="text-align:left;margin-bottom:.6em">지역 지지율을 인구 비중으로 모은 값입니다.</div>${S.reg.map(r=>`<div class="br" style="grid-template-columns:5.5em 1fr 5em"><span>${r.n}</span><div class="bar"><i style="width:${r.sup}%;${r.sup<51?'background:var(--brass)':''}"></i></div><span class="r">${f0(r.sup)} · ${f0(r.pop/S.pop*100)}%</span></div>`).join('')}
 <div style="font-size:1.3em;margin:.7em 0">전국 지지율 ${tot}% · ${win?'정권을 지켰습니다.':'정권이 비서관에게 넘어갑니다.'}</div>${F.sec>=SEC_LINE?`<div class="rq dn" style="text-align:left">비서관 입김 ${f0(F.sec)} · 장관들은 이미 비서관 방부터 들르고 있습니다.</div>`:''}<button class="big" data-elec>다음 →</button>`;
 $('modal').style.display='flex';$('mbox').querySelector('[data-elec]').onclick=()=>{$('modal').style.display='none';hook('elec',{win,tot})}}
// ── 그리기
function rNews(){$('news').innerHTML=`<div class="p"><b>${Math.floor(S.m/12)+1}년차 보고</b>${feed.slice(0,4).map(f=>`<div>${f.t}</div>`).join('')}</div>`}
function render(){HOST.classList.toggle('small',isSmall());lp.dataset.g=guide==null||phase!=='meet'?'':guideStepNow();rTop();const st=lp.scrollTop;lp.innerHTML=tab==='gov'?pGov():tab==='dec'?pDec():tab==='fac'?pFac():pLand();lp.scrollTop=st;
 const showMap=phase!=='year'||tab==='land';$('mapbox').style.display=showMap?'block':'none';$('office').style.display=showMap?'none':'block';rNews();rFocus();drawMap()}
window.addEventListener('resize',drawMap);
function intro(){takeSnap();pickWishes();log('집무실 책상 위에 첫 국정 회의 안건이 놓여 있다.');
say('비서관','각하, 1년에 한 번 국정 회의가 열려요. 큰 공사 두 건, 작은 지원 두 번까지 할 수 있어요. ★ 표시가 지역이 바라는 거예요.','손대지 않은 지역은 해마다 더 빨리 식어요. 4년 뒤 선거에서 51%를 넘기셔야 해요.')}
window.__S=()=>S;window.__F=()=>F;window.__api={opts,optState,preview,sign,small,endMeet,showStory,pickEv,endYear,goMeet,useCard,wish:()=>wish,isWish,yearEv:()=>yearEv,evIdx:()=>evIdx,signed:()=>signed,smallUsed:()=>smallUsed,phase:()=>phase,render};
// ════ v4: 게임과 잇는 부분 (여기부터 끝까지는 시제품에 없던 코드) ════
function isSmall(){const s=document.getElementById('stage');return!!(s&&s.classList.contains('small'))}
// 단계가 바뀔 때 게임에 알림: report·goMeet = 저장할 때, meet = 회의가 끝나 대본으로 돌아갈 때, elec = 선거 결과
function hook(k,d){
 if(k==='report'||k==='goMeet'){if(B&&B.mood)B.mood(k==='report'?'report':'meet');if(B&&B.save)B.save();return}
 if(!done)return;
 if(k==='meet'||k==='elec'){const r=done;done=null;guide=null;tip.style.display='none';if(!STANDALONE)HOST.hidden=true;r(d||{})}}

// ── 올해의 일 (data/gov_events.js) ──
function inR(v,r){return v>=r[0]&&v<=r[1]}
function evOk(e){if(!introduced(e.w))return false;const c=e.c;if(!c)return true;
 if(c.ch&&storyCh<c.ch)return false;
 if(c.parl&&!PARL)return false;
 if(c.stu&&!inR(Math.round(F.stu),c.stu))return false;
 if(c.bud&&!inR(S.res['예산'],c.bud))return false;
 if(c.sec&&!inR(F.sec,c.sec))return false;
 if(c.secLine&&F.sec<SEC_LINE)return false;
 if(c.lowSup!=null&&!S.reg.some(r=>r.sup<c.lowSup))return false;
 if(c.negl!=null&&!S.reg.some(r=>r.neg>=c.negl))return false;
 return true}
// 가장 오래 손길이 안 닿은 지역 (올해 손댄 곳은 빼고, 같으면 지지율이 낮은 곳). 없으면 -1
function neglIdx(){let b=-1;S.reg.forEach((r,i)=>{if(r.neg<1||signed.some(s=>s.i===i)||smallUsed.includes(i))return;if(b<0||r.neg>S.reg[b].neg||(r.neg===S.reg[b].neg&&r.sup<S.reg[b].sup))b=i});return b}
function evText(e){const i=neglIdx();return e.t.replace(/\{고을\}/g,i>=0?S.reg[i].n:'먼 고을')}
// ── v7: 대본 순서 맞추기 ──
// 인물이 대본에 처음 나오는 장 (js/config.js의 gov.introCh). 그 장 전에는 그 장관의 말을 비서관이 대신 전하고, 그 장관의 올해의 일은 나오지 않음
function introduced(w){const t=((window.CONFIG||{}).gov||{}).introCh||{};return!(t[w]>storyCh)}
// 대본이 나라 숫자를 보여 주는 장(4장) 전에는 예산만 보임 (지지율은 위쪽 '예상'으로 따로 보임)
function numOn(k){return k==='예산'||storyCh>=((((window.CONFIG||{}).stats)||{}).fromChapter||4)}
const DEPT={'내무':'내무부','재무':'재무부','농림':'농림부','국방':'국방부'};
// [초안 · Claude] 소개 전 장관 대신 비서관이 하는 말 (승회 님 글로 바꾸면 됨)
const ALT={
 pv:(v,w)=>`${v.r}에 ${E.jo(v.nm,'을','를')} 하시면 지지율이 ${v.a}에서 ${v.b}쯤 된대요. ${DEPT[w]||'담당 부처'} 쪽 계산이에요.`,
 sign:(v,w)=>`${v.r} ${v.nm}, ${DEPT[w]||'담당 부처'}에 넘길게요. 결과는 내년 봄에 알려 드릴게요.`,
 rep:()=>'각하, 지난해 서명하신 공사가 끝났어요. 지도에서 한 곳씩 보여 드릴게요.',
 rep0:()=>'지난해에는 끝난 공사가 없었어요.',
 mil:()=>'병사들이 오래 이야기할 거예요, 각하.'};
function sayM(w,kind,v,line,sub){if(introduced(w))return say(w,line,sub);return say('비서관',ALT[kind]?ALT[kind](v,w):line,sub)}
// 한 해 단계 위쪽: 올해 지나간 장의 제목
function yearNote(){return yearTitles.length?`<div class="paper">${Math.floor(S.m/12)+1}년차에 있었던 일 · ${yearTitles.map(t=>`「${t}」`).join(' ')}</div>`:''}

// ── 결산: 끝난 공사를 한 곳씩 (저절로 넘어가다가, 이전·다음을 누르면 그때부터는 손으로) ──
// 「관청 정비」처럼 지지율 대신 곳간에 효과가 있는 개발은 그 효과를 숫자로 보여 줌 (지시서 P1-3)
function effLine(d){if(!d.isSp)return'';const it=E.SP[d.i][d.j];if(!it||!it.eff)return'';
 const per=Math.round(E.LAW.tax.o[S.law.tax].v*it.eff/E.C.PT);
 return`<br><span class="up">효과</span> 세금 걷는 힘 +${Math.round(it.eff*100)}% · 곳간에 해마다 약 ${per} 더${it.pow0?` · 국력 +${it.pow0}`:''}`}
function stepCtl(){const n=lastYear&&lastYear.done?lastYear.done.length:0;if(n<2)return'';return`<span class="stp"><a data-prev>◀ 이전</a> ${focus+1}/${n} <a data-next>다음 ▶</a></span>`}
function stepFocus(dx){const n=lastYear&&lastYear.done?lastYear.done.length:0;if(!n)return;manual=true;focus=(focus+dx+n)%n;render()}
function rFocus(){const el=$('fcard');if(!el)return;const L=lastYear;
 if(phase!=='report'||!L||!L.done||!L.done.length||$('mapbox').style.display==='none'){el.hidden=true;return}
 const k=Math.min(focus,L.done.length-1),d=L.done[k],r=S.reg[d.i],b=L.before.reg[d.i],nm=d.isSp?d.k:`기반시설 ${d.lv}단계 「${E.INF[d.lv-1].n}」`;
 el.hidden=false;
 // 지역이 지도 오른쪽 반에 있으면 칸을 왼쪽에 띄워서 지역을 가리지 않게
 const onRight=CEN[d.i][0]>(X1-X0+1)/2;el.style.left=onRight?'0':'auto';el.style.right=onRight?'auto':'0';
 el.innerHTML=`<div class="fn">${r.n}</div><div class="fk">${nm}${d.wish?' <span class="up">★ 바라던 것</span>':''}</div><div class="fv">지지율 ${f0(b.sup)} → <b class="${r.sup>=b.sup?'up':'dn'}">${f0(r.sup)}</b></div><div class="fs">소득 ${f0(b.pc)} → ${f0(r.pc)}${U}${d.side&&d.side!=='손해 없음'?`<br><span class="dn">손해</span> ${d.side}`:''}${effLine(d)}</div>${L.done.length>1?`<div class="fc"><a data-prev>◀</a> ${k+1}/${L.done.length} <a data-next>▶</a></div>`:''}`}
$('fcard').addEventListener('click',e=>{if(e.target.closest('[data-prev]'))stepFocus(-1);else if(e.target.closest('[data-next]'))stepFocus(1)});
// 결산 때 지도를 그 지역 쪽으로 당겨서 크게 보여 줌
function zoomTo(cx,cw,ch){const on=phase==='report'&&flash.length&&lastYear&&lastYear.done&&lastYear.done.length;if(!on){zc=1;zp=null;return}
 const i=flash[Math.min(focus,flash.length-1)],px=CEN[i][0]*cs,py=CEN[i][1]*cs;
 if(!zp)zp=[px,py];zp[0]+=(px-zp[0])*.3;zp[1]+=(py-zp[1])*.3;zc+=(1.7-zc)*.3;if(Math.abs(1.7-zc)<.01)zc=1.7;
 let tx=cw/2-zp[0]*zc,ty=ch/2-zp[1]*zc;tx=Math.min(0,Math.max(cw-cw*zc,tx));ty=Math.min(0,Math.max(ch-ch*zc,ty));
 cx.setTransform(2*zc,0,0,2*zc,2*tx,2*ty)}

// ── 지도: 특성 개발마다 그림 (굴뚝·배·물길·길·건물·깃발·천막·톱니·집). 지역 번호 순, 개발 2개씩 ──
const GLY=[['chim','ship'],['road','water'],['hall','hall'],['flag','tent'],['water','gear'],['chim','house'],['ship','chim'],['ship','chim']];
function spCell(i,j){const c=CELLSOF[i],m=CEN[i];
 const rel=p=>[p[0]-X0+.5-m[0],p[1]-Y0+.5-m[1]];
 // 지역 이름(가운데 위)·기반시설 점(가운데)·지지율 숫자(오른쪽) 자리는 비워 둠
 const busy=([rx,ry])=>(Math.abs(ry+.55)<.75&&Math.abs(rx)<2.4)||(Math.abs(ry-.3)<.55&&Math.abs(rx)<1.7)||(rx>1.2&&rx<3.2&&ry>-.9&&ry<1.2);
 const cand=c.filter(p=>{const q=rel(p),d=Math.hypot(...q);return d>=1.4&&d<=3.4&&!busy(q)}).sort((a,b)=>Math.atan2(rel(a)[1],rel(a)[0])-Math.atan2(rel(b)[1],rel(b)[0]));
 const L=cand.length?cand:c,p=L[Math.floor(L.length*(j?0.12:0.62))%L.length];return[(p[0]-X0+.5)*cs,(p[1]-Y0+.5)*cs]}
function glyph(cx,t,x,y,u){cx.save();cx.translate(x,y);const dk='rgba(12,12,14,.9)',lt='#e9dfc6',lw=Math.max(1,u*.09);cx.lineWidth=lw;cx.strokeStyle=dk;cx.fillStyle=lt;
 const P=f=>{cx.beginPath();f();cx.fill();cx.stroke()},Ln=f=>{cx.beginPath();f();cx.stroke()};
 if(t==='chim'){P(()=>cx.rect(-u*.15,-u*.3,u*.3,u*.7));cx.fillStyle='rgba(210,210,205,.6)';[[.05,-.48,.15],[.2,-.68,.19],[.42,-.84,.23]].forEach(([a,b,c])=>{cx.beginPath();cx.arc(a*u,b*u,c*u,0,7);cx.fill()})}
 else if(t==='ship'){P(()=>{cx.moveTo(-u*.5,0);cx.lineTo(u*.5,0);cx.lineTo(u*.32,u*.28);cx.lineTo(-u*.32,u*.28);cx.closePath()});P(()=>{cx.moveTo(0,-u*.04);cx.lineTo(0,-u*.6);cx.lineTo(u*.36,-u*.1);cx.closePath()})}
 else if(t==='water'){const wv=k=>()=>{for(let s=0;s<=8;s++){const xx=-u*.5+s*u/8,yy=-u*.3+k*u*.3+Math.sin(s*Math.PI/2)*u*.07;s?cx.lineTo(xx,yy):cx.moveTo(xx,yy)}};
  for(let k=0;k<3;k++){cx.strokeStyle=dk;cx.lineWidth=Math.max(2.6,u*.24);Ln(wv(k));cx.strokeStyle='#9fc0d4';cx.lineWidth=Math.max(1.3,u*.12);Ln(wv(k))}}
 else if(t==='road'){const rd=()=>{cx.moveTo(-u*.5,u*.35);cx.quadraticCurveTo(0,-u*.55,u*.5,u*.2)};cx.strokeStyle=dk;cx.lineWidth=Math.max(2.6,u*.22);Ln(rd);cx.strokeStyle=lt;cx.lineWidth=Math.max(1.3,u*.11);cx.setLineDash([u*.18,u*.12]);Ln(rd);cx.setLineDash([])}
 else if(t==='hall'){P(()=>{cx.moveTo(-u*.5,-u*.14);cx.lineTo(0,-u*.5);cx.lineTo(u*.5,-u*.14);cx.closePath()});P(()=>cx.rect(-u*.42,-u*.12,u*.84,u*.5));[-.22,0,.22].forEach(a=>Ln(()=>{cx.moveTo(a*u,-u*.06);cx.lineTo(a*u,u*.32)}))}
 else if(t==='flag'){cx.strokeStyle=lt;cx.lineWidth=Math.max(1.3,u*.1);Ln(()=>{cx.moveTo(-u*.25,u*.45);cx.lineTo(-u*.25,-u*.5)});cx.strokeStyle=dk;cx.lineWidth=lw;cx.fillStyle='#BA7517';P(()=>{cx.moveTo(-u*.25,-u*.5);cx.lineTo(u*.42,-u*.31);cx.lineTo(-u*.25,-u*.12);cx.closePath()})}
 else if(t==='tent'){P(()=>{cx.moveTo(-u*.5,u*.35);cx.lineTo(0,-u*.45);cx.lineTo(u*.5,u*.35);cx.closePath()});Ln(()=>{cx.moveTo(0,-u*.45);cx.lineTo(0,u*.35)})}
 else if(t==='gear'){cx.strokeStyle=lt;cx.lineWidth=Math.max(1.3,u*.13);for(let k=0;k<8;k++){const a=k*Math.PI/4;Ln(()=>{cx.moveTo(Math.cos(a)*u*.28,Math.sin(a)*u*.28);cx.lineTo(Math.cos(a)*u*.46,Math.sin(a)*u*.46)})}cx.strokeStyle=dk;cx.lineWidth=lw;P(()=>cx.arc(0,0,u*.3,0,7));cx.fillStyle=dk;cx.beginPath();cx.arc(0,0,u*.11,0,7);cx.fill()}
 else if(t==='house'){P(()=>{cx.moveTo(-u*.4,-u*.05);cx.lineTo(0,-u*.45);cx.lineTo(u*.4,-u*.05);cx.lineTo(u*.4,u*.4);cx.lineTo(-u*.4,u*.4);cx.closePath()})}
 cx.restore()}
function drawSp(cx,i,r){GLY[i].forEach((t,j)=>{if(!r.sp[j])return;const [x,y]=spCell(i,j);glyph(cx,t,x,y,cs*1.35)})}

// ── 첫 국정 회의 안내 (지시서 P1-2): 지금 할 일을 왼쪽 위에 적고, 누를 곳을 놋쇠색으로 짚음 ──
// [초안 · Claude] 안내 글 (승회 님 글로 바꾸면 됨)
const GUIDE=[
 '왼쪽 목록이나 오른쪽 지도에서 지역을 하나 고르세요. 사람이 많고 지지율이 낮은 곳일수록 표가 많아요.',
 '할 일을 하나 누르세요. 지지율이 얼마나 오를지와 손해가 어디로 갈지 미리 보여요.',
 '손해를 꼭 읽어 보세요. 이미 위태로운 지역으로 손해가 가면 안 돼요. 괜찮으면 아래 「서명」을 누르세요.',
 '큰 공사는 내년 봄에 끝나요. 지역을 고르면 아래에 「작은 지원」이 있어요. 바로 지지율 +4예요. 손길이 오래 안 닿은 곳에 쓰세요.',
 '다 하셨으면 맨 아래 「회의를 마치고 한 해를 시작한다」를 누르세요. 결과는 내년 봄 결산에서 보여 드려요.'];
function guideStepNow(){if(!signed.length)return sel<0?0:optSel?2:1;return smallUsed.length?4:3}
function guideBox(){if(guide==null)return'';const g=guideStepNow();return`<div class="paper gd"><b>처음 회의 안내 · ${g+1}/5</b><a data-guideoff>안내 끄기</a><br>${GUIDE[g]}</div>`}
function extraClick(t){if(t.closest('[data-guideoff]')){guide=null;render();return true}
 if(t.closest('[data-prev]')){stepFocus(-1);return true}if(t.closest('[data-next]')){stepFocus(1);return true}return false}

// ── 저장과 이어하기: 국정 상태 전체를 글자로 바꿔 게임 저장에 넣음 ──
function exportState(){return JSON.parse(JSON.stringify({S,F,phase,signed,smallUsed,cardsUsed,yearEv:yearEv.map(e=>EVS.indexOf(e)),evIdx,storyDone,lastYear,
 wish:wish.map(w=>w?{i:w.i,isSp:w.isSp,j:w.j}:null),seen:[...seenEv].map(e=>EVS.indexOf(e)),feed,snap,over,pendingEv,guide,flash,focus}))}
function importState(o){o=JSON.parse(JSON.stringify(o));S=o.S;F=o.F;phase=o.phase||'meet';signed=o.signed||[];smallUsed=o.smallUsed||[];cardsUsed=o.cardsUsed||{};
 yearEv=(o.yearEv||[]).map(i=>EVS[i]).filter(Boolean);evIdx=o.evIdx||0;storyDone=!!o.storyDone;lastYear=o.lastYear||null;
 seenEv=new Set((o.seen||[]).map(i=>EVS[i]).filter(Boolean));feed=o.feed||[];snap=o.snap||null;over=!!o.over;pendingEv=o.pendingEv||[];
 guide=o.guide==null?null:o.guide;flash=o.flash||[];focus=o.focus||0;pulse=0;manual=false;zc=1;zp=null;sel=-1;optSel=null;tab='dec';
 wish=(o.wish||[]).map(w=>w&&opts(w.i).find(x=>x.isSp===w.isSp&&x.j===w.j)||null)}
// 처음 상태 (F의 시작 값은 위의 let F와 같게)
function reset(m0){S=E.init();S.m=m0||0;S.props=[];S.reg.forEach(r=>{r.neg=0});F={stu:24,seats:{lead:82,old:64,mil:38,ind:16,stu:0},sec:5,tense:0};feed=[];
 phase='meet';tab='dec';sel=-1;optSel=null;signed=[];smallUsed=[];cardsUsed={};yearEv=[];evIdx=0;storyDone=false;lastYear=null;flash=[];focus=0;pulse=0;
 over=false;snap=null;wish=[];seenEv=new Set();pendingEv=[];guide=null;manual=false;zc=1;zp=null;intro()}
// 게임 수치(대본의 선택으로 바뀐 것)를 국정에 넣음. 게임 쪽 이름 '군'은 국정의 '군 영향력'
function applyStats(s){if(!s||s['민심']==null)return;S.res['민심']=s['민심'];S.res['예산']=s['예산'];S.res['산업력']=s['산업력'];S.res['국력']=s['국력'];if(s['군']!=null)S.res['군 영향력']=s['군'];E.calc(S)}
window.__api.auto=()=>$('auto').onclick();
window.Gov={
 attach(b){B=b},
 // m0: 시작 달 (0 = 1년차 봄). skipMeet: 그해 회의는 지난 것으로 보고 한 해 단계에서 시작 (장 고르기용)
 // v7: 올해의 일은 여기서 뽑지 않고, 그해 끝 국정 화면을 열 때(run) 그때까지 나온 대본 장을 보고 뽑음
 fresh(m0,skipMeet){reset(m0);if(skipMeet){phase='year';storyDone=false;evIdx=0;yearEv=[];pendingEv=[]}else if(!m0)guide=0;return exportState()},
 // opt.mode: start 첫 회의 · year 올해의 일 → 결산 → 회의 · final 올해의 일 → 결산 → 선거. 회의가 끝나거나 선거 결과를 누르면 끝남
 // opt.chapter: 지금까지 나온 대본 장 (v7: 장관 소개 · 숫자 공개 · '그 나라' 같은 것을 이것으로 맞춤)
 run(state,opt){opt=opt||{};importState(state);finalMode=opt.mode==='final';yearTitles=opt.titles||[];if(opt.chapter)storyCh=opt.chapter;
  if(phase==='year'){storyDone=true;if(!yearEv.length){evIdx=0;drawEvents()}}
  if(B&&B.stats)applyStats(B.stats());HOST.hidden=false;render();if(B&&B.mood)B.mood(phase==='meet'?'meet':'report');
  return new Promise(r=>{done=r})},
 stop(){done=null;HOST.hidden=true;tip.style.display='none';$('modal').style.display='none'},
 isActive(){return!!done},
 state:exportState,
 res(){return Object.assign({},S.res,{'지지율':S.support})},
};
// ── v5 개발자 모드: 게임(js/engine.js)의 개발자 창이 부름 ──
function devPeek(){return!!(B&&B.devPeek&&B.devPeek())}
// 올해의 일이 나오는 조건을 말로
function condText(c){if(!c)return'';const a=[];
 if(c.stu)a.push(`학생운동 ${c.stu[0]}~${c.stu[1]}`);if(c.bud)a.push(`예산 ${c.bud[0]} 이상`);if(c.sec)a.push(`비서관 입김 ${c.sec[0]}~${c.sec[1]}`);
 if(c.ch)a.push(`대본 ${c.ch}장 뒤`);if(c.parl)a.push('의회가 있을 때');if(c.secLine)a.push(`비서관 입김 ${SEC_LINE} 이상`);if(c.lowSup!=null)a.push(`지지율 ${c.lowSup} 미만 지역이 있을 때`);if(c.negl!=null)a.push(`${c.negl}년 넘게 손길이 안 닿은 지역이 있을 때`);
 return a.join(' · ')}
window.Gov.dev={
 // 숫자 고치기. state: 게임에 저장된 국정 상태 (국정 화면이 떠 있으면 지금 화면의 상태를 바로 고침)
 set(state,ch){if(!done){importState(state);if(B&&B.stats)applyStats(B.stats())}
  if(ch.res)for(const k in ch.res)S.res[k]=clamp(ch.res[k]);
  if(ch.reg)for(const i in ch.reg)S.reg[i].sup=clamp(ch.reg[i]);
  if(ch.stu!=null)F.stu=clamp(ch.stu);if(ch.sec!=null)F.sec=clamp(ch.sec);
  E.calc(S);if(done)render();return exportState()},
 // 바로 4년차 끝 선거: 달을 36으로 놓고 4년차 올해의 일부터
 toFinal(state){importState(state);if(B&&B.stats)applyStats(B.stats());if(S.m<36)S.m=36;phase='year';yearEv=[];evIdx=0;storyDone=true;over=false;pendingEv=[];return exportState()},
 // 올해의 일 30개 (지금 상태로 본 조건과 숫자 효과)
 events(state){if(!done&&state)importState(state);
  return EVS.map((e,i)=>({i,w:who(e.w),t:evText(e),c:[introduced(e.w)?'':`${who(e.w)}이 아직 대본에 안 나옴`,condText(e.c)].filter(Boolean).join(' · '),ok:evOk(e),seen:seenEv.has(e),o:e.o.map(o=>[o[0],o[1],fxText(o[2]),o[3]])}))},
 // 사건 넣기: 국정 화면에서 올해의 일을 고르는 중이면 지금 사건을 바꾸고, 아니면 다음에 뽑을 때 먼저 나오게
 queue(i){if(done&&phase==='year'&&storyDone&&evIdx<yearEv.length){yearEv[evIdx]=EVS[i];render();return'now'}if(!devQ.includes(i))devQ.push(i);return'next'},
 render(){if(done)render()},
};
// 시험판(gov_test.html)에서는 바로 첫 회의를 띄움 (위의 선언이 다 끝난 뒤에)
if(STANDALONE){intro();render()}
})();
