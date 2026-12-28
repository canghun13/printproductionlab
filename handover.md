# Print Production Lab — Handover

Last updated: 2026-12-28 (Claude)
Status: Production live at https://printproductionlab.com
Documentation language: Korean · Site language: English

이 파일은 **지금 상태와 규칙만** 짧게 유지한다. 2026-07-24 ~ 2026-11-24 Codex 작업 기록과 주간 리뷰는 분석 수치가 들어 있어 저장소에서 뺐다. 필요하면 `git show a1b07a5:docs/handover-history.md`, `git show a1b07a5:research/<파일명>`으로 읽는다.

---

## 1. 사이트 개요

- 상업 인쇄·프리프레스·제본·와이드포맷용 계산기와 참고 자료 사이트. 수익 목표는 AdSense(+향후 제휴). 
- 정적 HTML + CSS + Vanilla JS. 프레임워크·빌드·DB 없음.
- 호스팅: GitHub Pages(main 브랜치 루트, Jekyll 기본 빌드), DNS/SSL: Cloudflare, 도메인 `printproductionlab.com`(CNAME).
- GA4: `G-QMCP8M0CW6` — 모든 공개 페이지에 포함.
- main에 push하면 "pages build and deployment" 워크플로가 1~2분 안에 배포.

## 2. 구성 (2026-12-28 기준, 공개 HTML 116개)

| 구분 | 수 | 위치 |
|---|---|---|
| 계산 도구 | 73 | `tools/*.html` |
| 하위 허브 | 6 | Post-Press, Reprographics, Web Tension, Smart Label, Data Merge, Print & Cut (`tools/`) |
| 가이드 | 20 | `guides/` |
| 레퍼런스 | 9 | `reference/` |
| 허브 | 3 | `tools/`, `guides/`, `reference/` 의 `index.html` |
| 기타 | 5 | home, about, contact, privacy, 404 |

- sitemap.xml: 115 URL(404 제외), 2026-12-22부터 `lastmod` 포함. 모든 페이지 self-canonical, `index,follow`(404만 noindex).
- 계산 로직: `assets/js/calculators/`
  - `calculators.js` — `run()` 계열 12개(Imposition·Paper Weight·GSM·Spine·Cover·Creep·Page Order·DPI·Wide·Cost·Items·Yield)
  - `expansion.js` — `run2()` 계열 24개(단일 공식 도구). 2026-12-22 재작성, 도구별 단위·검증 포함.
  - `workflow-tools.js` — `runTool()` 13개(Web Tension by Material·Winder Motor·Label Run Time·Paper Thickness/Stack·Paper Weight·Ream·M-Weight·Roll Length·Coil·Book Weight·Wide-Format Print Time·Page Print Time·Web Tension Unit). 미국식 lb 평량·인치 지원. `expansion.js`의 옛 같은 기능과 `run('paper')`은 페이지에서 쓰지 않고 QA용으로만 남아 있음.
  - `imposition.js`, `runtime-rate.js` — 해당 페이지 전용 확장
  - `postpress.js`, `reprographics.js`, `web-handling.js`, `smart-label.js`, `data-merge-*.js`, `print-cut-*.js` — 클러스터 전용
- 공통 JS `assets/js/main.js`: 모바일 메뉴, Reset 버튼 자동 생성, Copy result.
- CSS: 모든 페이지가 `base.css`(예전 7개 파일을 순서대로 합친 것) → 본문/클러스터 전용 CSS → `layout-refinement.css` 순으로 로드. 공통 규칙은 `layout-refinement.css` 끝에 추가하고 전 페이지의 `?v=` 값을 함께 올린다.

## 3. 공개하지 않는 파일

`_config.yml`의 `exclude`로 아래는 사이트에 배포되지 않는다(2026-12-22 실사이트 404 확인).
`README.md`, `handover.md`, `tools/*.mjs` (향후를 위해 `docs/`, `research/`, `tools/*.md`도 제외 유지)
→ 새 내부 문서도 이 경로에 두거나 exclude에 추가할 것. **GSC·GA4 수치는 공개 경로에 두지 말 것.**

## 4. 작업 규칙 (Codex 시절 규칙 중 유지하는 것)

- 저장소와 이 파일이 기준. 작업 시작 시 `git pull`, 끝나면 이 파일 갱신 → commit → push.
- 정확성: 공식을 공개하고, 단위를 명시하고, 근거 없는 상수(용지 두께·손지율·속도 등)를 만들지 않는다. 기본값은 페이지의 예제와 같게 둔다.
- 표 제목은 CSS가 대문자로 바꾼다. `µm`는 `MM`으로 보이므로 표 제목에는 `micron`으로 쓴다(`workflow-tools-qa.mjs`가 검사).
- 각 계산기 페이지: 계산 방법, 입력 설명, 검증된 예제, 한계, 관련 링크, Last reviewed 날짜.
- 페이지 예제의 숫자는 계산기 결과와 반드시 일치해야 한다 → `tools/expansion-results-qa.mjs`에 케이스 추가.
- 도메인·canonical 호스트는 `printproductionlab.com`, GA4 ID 변경 금지.
- 홈 하단 디렉터리 배지 6개(KittyLaunch 등)는 소유자 관리 항목이므로 건드리지 않는다.
- 페이지를 늘리기 위한 얇은 페이지는 만들지 않는다. 같은 문장 템플릿을 여러 페이지에 복제하지 않는다(`content-depth-qa.mjs`가 5페이지 이상 반복 문장을 실패 처리).
- 페이지는 HTML을 직접 고친다. 옛 생성 스크립트 23개는 2026-12-22에 삭제했다.
- **이 저장소는 공개다.** GSC·GA4·Bing 수치를 어떤 파일에도 커밋하지 않는다. 주간 작업 기록에는 결정과 변경 내용만 남기고 수치는 채팅에서만 다룬다.

## 5. QA

저장소 루트에서 실행. Node 22 기준, 추가 설치 불필요.

```bash
for t in qa navigation-qa encoding-qa content-depth-qa expansion-results-qa verify-calculations verify-expanded \
  legacy-scaffold-qa reset-contract-qa copy-result-qa layout-qa booklet-creep-qa booklet-page-order-qa \
  book-spine-width-qa imposition-qa paper-mass-qa reference-discovery-qa data-merge-qa print-cut-qa \
  roll-diameter-qa print-run-time-qa runtime-rate-qa smart-label-qa web-handling-qa reprographics-qa workflow-tools-qa; do
  node tools/$t.mjs > /dev/null 2>&1 && echo "PASS $t" || echo "FAIL $t"; done
```

- 브라우저 검사는 설치된 Chrome으로 실행한다. `PPL_QA_MODULES`는 `playwright-core`가 든 node_modules 폴더, `PPL_QA_BROWSER`는 Chrome 경로, `PPL_QA_FONT`는 아무 ttf 파일.
  - `site-browser-qa.mjs`(신규, 약 1분): 116페이지×6폭 가로넘침·JS 오류 + 공식 계산기 65개 실행. `--verbose`로 실제 결과를 출력해 눈으로도 확인할 것.
  - `footer-browser-qa.mjs`(약 5분): 73개 도구 전부 계산·복사·Reset·재계산. 옛 CSS 기준 화면과 1px 이상 차이가 나면 실패.
  - 자동화 크롬은 390px 창에서 폴더 업로드가 멈춘다(빈 페이지에서도 동일). `data-merge-browser-qa.mjs`는 그 단계만 1280px에서 실행한다.
- 예전 QA 중 "특정 과거 커밋 이후 다른 파일이 바뀌지 않았다"를 현재 파일로 비교하던 검사는, 이후 어떤 변경도 막기 때문에 과거 배포 커밋끼리 비교하도록 바꾸거나 asset `?v=` 값을 무시하도록 정리했다.

## 6. 2026-12-22 작업 기록 (Claude 인수 첫날)

커밋: `d592ccf`, `ba66432`, `1f4fc9f`, 그리고 이 문서 커밋. 모두 Pages 배포 성공, 실사이트 확인 완료.

1. **계산 오류 6개 수정** (`expansion.js`) — 각 페이지에 적힌 예제와 결과가 달랐음
   - N-Up: 항목 높이 입력이 없어 폭을 두 방향에 사용 → 높이 입력 추가 (450×320, 90×50 → 15에서 30-up)
   - Coil Binding / Book Weight: 쪽수를 장(leaf)으로 바꾸지 않음 → ÷2 (21.5→11.5 mm, 794→397 g)
   - Roll Length: 면적÷(폭×두께) → 면적÷폭 (두께 입력 제거)
   - Remaining Roll: 전체÷(사용량×폭) → 전체−사용량, 남은 면적 표시
   - Cost per Piece: 수량 입력이 없어 비용 합계만 표시 → 판매 수량 입력 추가
   - 공용 디스패처 결과 전부에 단위와 계산 과정 표시. 의미 없는 기본값(100/10/10)을 페이지 예제 값으로 교체.
   - Sheet Yield의 쓰이지 않던 "Example value" 입력 제거, Wide-Format은 시야 거리로 시력 기준 PPI(3438÷거리in) 표시.
   - GSM 변환 상수 1406.5 → 453.59237/(500×0.00064516)=1406.12로 정확화(결과 차이 0.03%).
   - Brochure tri-fold 기본 tuck 0.125 → 0.0625 in(페이지 예제 3.6875/3.6875/3.625와 일치), Lamination 결과에 필요한 필름 폭 표시.
   - 새 QA `tools/expansion-results-qa.mjs`: 페이지 예제 기반 정상 입력 25개 + 오류 입력 5개.
2. **내부 문서 공개 차단** — Jekyll이 handover·research·GSC 보고서를 HTML로 공개하고 있었음 → `_config.yml` exclude. 404 페이지의 상대경로 CSS를 절대경로로(하위 경로에서 스타일 깨짐).
3. **템플릿 본문 교체** — 문장 단위로 61개 페이지가 37~79% 반복 문장("Write the guide Print imposition unit beside every number" 등 비문 포함)
   - 가이드 13개, 레퍼런스 9개 전면 재작성(표: 용지 규격, GSM 계수, 블리드 크기, 시야 거리, 단위, 제본 방식별 쪽수 규칙). 수치는 코드로 계산해 표에 넣음.
   - 계산기 39개 본문을 도구별 계산 방법·입력·예제·한계·관련 링크로 교체. 이전에는 거의 모든 도구가 Imposition/Press Sheets로 연결되었음.
   - 잘못된 예제 수정: Items per Sheet(30이 아니라 56), Paper Thickness의 압축/비압축 모순.
   - 결과: 반복 문장 30% 초과 페이지 61 → 0. `content-depth-qa.mjs`를 템플릿 제목·단어 수 검사에서 예제·검토일·반복 문장 검사로 교체.
4. sitemap `lastmod` 추가(내용이 바뀐 페이지만 2026-12-22), 본문 표 스타일(모바일 가로 스크롤) 추가, 가이드·레퍼런스 메타 설명과 Article JSON-LD에 description·dateModified 추가.
5. README 작성, 이 문서 재구성, 옛 기록은 저장소에서 제외(1장 참고). 홈 카드의 자동 생성 이름(Dpi, Gsm, Bleed Safe Area) 표기 수정.

6. 브라우저 전체 검사 후 추가 수정: Printed Scale Verification이 정확히 -0.5%를 "outside ±0.5%"로 판정하던 부동소수점 오류, Print Job Cost 기본값 0(결과 0.00)과 Book Cover 기본 책등을 페이지 예제 값으로 교체, 옛 기대값을 쓰던 브라우저 검사 3개 갱신.

7. 남은 정리: 공통 CSS 7개를 `base.css`로 병합(109페이지×4폭 전후 화면 비교, 차이 없음), 옛 생성 스크립트 23개 삭제, 수치가 든 기록(docs·research·GSC 보고서)을 저장소에서 제거, Data Merge 브라우저 검사 수정. 라벨이 두 줄일 때 입력칸이 어긋나던 것(Coil Binding) 수정, `site-browser-qa.mjs`에 같은 줄 입력칸 정렬 검사 추가.

## 6-1. 2026-12-22 주간 작업 (수치는 채팅 보고에만 있음)

**판단**: Google 제외 페이지는 전부 본문 교체(12/22) 이전에 크롤링된 상태라 본문을 또 고치지 않고 재크롤링을 기다린다. Bing 검색어가 실제 수요를 가장 잘 보여주므로 신규·보강은 Bing 긴 검색어 묶음에서 골랐다. 우선순위는 구매·업무 의도가 있는 검색어(도면 축척, 용지 무게, 롤, 와이드포맷, 장력) > 단순 산수 질문.

- **신규 4개**(기존 파일과 역할이 겹치지 않음을 확인)
  - `drawing-paper-size-scale` — 용지 크기를 바꿀 때 도면 축척(A1→A3, 24×36→11×17). 기존 Plan Print Scaling은 축척→축척.
  - `wide-format-print-time` — m²/h·sq ft/h·선속도 기준 배너/라벨 출력 시간. 기존 Print Run Time은 시트 인쇄 매/시.
  - `page-print-time` — ppm·장당 초 기준 문서 출력 시간. Print Run Time에 몰리는 "N장을 분당 M장" 질문을 분리.
  - `web-tension-unit-converter` — PLI·N/m·kgf/cm + 폭을 넣어 총장력 환산. 일반 단위 변환기에는 폭 입력이 없음.
- **재작성**: M-Weight·Ream·Paper Weight(lb 평량·인치 추가), Roll Length(외경·지관·두께로 계산), Coil Binding(코일 규격과 표 제공), Book Weight(판형·표지·부수), Plan Print Scaling(1/4"=1'-0" 형식 입력, 미터·미국 축척 배율표).
- **보강**: Print Run Time, Booklet Creep, Gripper, Roll Diameter, Remaining Roll, Web Tension Force, 관련 가이드 2개.
- 경쟁 회피: 큰 일반 계산기 사이트가 이기는 검색어(roll length, unit converter 단독)는 신규로 만들지 않고, 인쇄 업무 조건이 붙은 긴 검색어만 노린다.
- 공통 CSS: 선택상자와 입력칸 높이 통일, 태블릿에서 8열 이상 표만 표 안에서 스크롤(작은 표에 적용하면 오른쪽이 빈다).

## 6-2. 2026-12-28 주간 작업

**판단**: Google 제외 페이지는 이번에도 전부 12/22 이전 크롤링이라 본문을 더 고치지 않았다. "발견됨 – 미색인" 페이지는 한 번도 크롤링되지 않았고 **모두 홈에서 링크되지 않은 상태**였다 → 홈에 Drawings, Web Tension, Post-Press 카드와 가이드 링크를 추가해 전부 홈에서 바로 연결.

- **신규 3개**
  - `web-tension-by-material` — 재질·두께·폭으로 시작 장력. 기존 Web Tension Force는 이미 아는 단위 장력을 총장력으로 바꾸는 도구. 수치 출처: TAPPI 2010 발표자료(필름·호일·종이), Dover Flexo 제품 안내서(판지). 출처에 없는 재질·범위는 계산하지 않고 오류로 안내한다.
  - `winder-motor-tension-calculator` — 모터 전류·토크·kW ↔ 장력(기어비·효율·속도). 기존 Winding Torque는 장력×반지름만.
  - `label-press-run-time` — 라벨 수량·폭 방향 개수·롤 교체 포함 시간. 기존 Wide-Format Print Time은 면적/길이 기준.
- **재작성**: Paper Thickness → 두께·매수·더미 높이 중 하나를 비우면 계산(별도 "매수 계산" 페이지는 만들지 않음).
- **보강**: Plan Print Scaling(드문 축척 22쌍, 모형 축척), Spoilage(수량별 표, 공정별 역산, 제목), SGTIN-96(체크디지트, 헤더 표, 31 등 다른 헤더 오류 안내), Coil(코일별 매수 표), Image Scaling, Cutting Lift.
- 수정: Roll Length 표 제목의 µm이 MM으로 보이던 오류.

## 7. 남은 일 / 다음 작업

- 미색인 목록에서 **마지막 크롤링이 2026-12-22 이후인 페이지**를 먼저 본다. 새 본문을 보고도 제외된 페이지만 추가 보강. "발견됨" 페이지가 홈 링크 추가 후 크롤링되는지 확인.
- 신규 페이지(12/22 4개, 12/28 3개)의 Bing 검색어 확인. `page-print-time`은 노출이 시작됐고 Print Run Time과 나뉘는 중이므로 그대로 둔다.
- 다음 후보: 장력 묶음 확장(브레이크/클러치 토크, 로드셀 용량), 노출은 있으나 클릭이 없는 Paper Weight의 제목. 데이터가 계속 나올 때만 진행.
- 기능이 비슷한 도구(Items per Sheet / N-Up / Imposition)는 URL을 유지한다. 합치려면 meta refresh가 필요하므로 Google 데이터가 쌓인 뒤 결정.
- GA4의 직접 유입 증가는 봇으로 보이는 지역에 몰려 있다. 성과 판단은 검색 유입으로만 한다.

## 8. 결정 사항 (2026-12-22, 관리 주체: Claude)

Codex에 되묻지 않는다. 코드와 기록으로 알 수 없는 것은 Claude가 정하고 여기에 남긴다.

1. 옛 생성 스크립트는 삭제했다(git 이력에는 있음).
2. 계산기 기본값은 페이지 예제 값과 같게 둔다.
3. handover와 QA 스크립트는 사이트에 배포하지 않는다.
4. 주간 리뷰의 판단 점수(94/100 등)는 기준표가 없으므로 폐기한다. 우선순위는 계산 오류 > 색인·기술 문제 > 노출 있는 페이지 개선 > 신규 페이지 순.
5. 홈 하단 배지는 등록 사이트의 백링크 조건일 수 있으므로 그대로 둔다.
6. ads.txt는 AdSense 게시자 ID가 생기면 추가한다. 그 전에는 만들지 않는다.
