# Print Production Lab — Handover

Last updated: 2026-12-22 (Claude)
Status: Production live at https://printproductionlab.com
Documentation language: Korean · Site language: English

이 파일은 **지금 상태와 규칙만** 짧게 유지한다. 2026-07-24 ~ 2026-11-24 Codex 작업 기록 전체는 `docs/handover-history.md`에 그대로 보관했다(수정하지 않음).

---

## 1. 사이트 개요

- 상업 인쇄·프리프레스·제본·와이드포맷용 계산기와 참고 자료 사이트. 수익 목표는 AdSense(+향후 제휴). 
- 정적 HTML + CSS + Vanilla JS. 프레임워크·빌드·DB 없음.
- 호스팅: GitHub Pages(main 브랜치 루트, Jekyll 기본 빌드), DNS/SSL: Cloudflare, 도메인 `printproductionlab.com`(CNAME).
- GA4: `G-QMCP8M0CW6` — 모든 공개 페이지에 포함.
- main에 push하면 "pages build and deployment" 워크플로가 1~2분 안에 배포.

## 2. 구성 (2026-12-22 기준, 공개 HTML 109개)

| 구분 | 수 | 위치 |
|---|---|---|
| 계산 도구 | 66 | `tools/*.html` |
| 하위 허브 | 6 | Post-Press, Reprographics, Web Tension, Smart Label, Data Merge, Print & Cut (`tools/`) |
| 가이드 | 20 | `guides/` |
| 레퍼런스 | 9 | `reference/` |
| 허브 | 3 | `tools/`, `guides/`, `reference/` 의 `index.html` |
| 기타 | 5 | home, about, contact, privacy, 404 |

- sitemap.xml: 108 URL(404 제외), 2026-12-22부터 `lastmod` 포함. 모든 페이지 self-canonical, `index,follow`(404만 noindex).
- 계산 로직: `assets/js/calculators/`
  - `calculators.js` — `run()` 계열 12개(Imposition·Paper Weight·GSM·Spine·Cover·Creep·Page Order·DPI·Wide·Cost·Items·Yield)
  - `expansion.js` — `run2()` 계열 24개(단일 공식 도구). 2026-12-22 재작성, 도구별 단위·검증 포함.
  - `imposition.js`, `runtime-rate.js` — 해당 페이지 전용 확장
  - `postpress.js`, `reprographics.js`, `web-handling.js`, `smart-label.js`, `data-merge-*.js`, `print-cut-*.js` — 클러스터 전용
- 공통 JS `assets/js/main.js`: 모바일 메뉴, Reset 버튼 자동 생성, Copy result.
- CSS: 페이지마다 9~11개 스타일시트가 겹쳐 로드됨(hotfix 누적). 새 규칙은 `layout-refinement.css` 끝에 추가하고 전 페이지의 `?v=` 값을 함께 올린다.

## 3. 공개하지 않는 파일

`_config.yml`의 `exclude`로 아래는 사이트에 배포되지 않는다(2026-12-22 실사이트 404 확인).
`README.md`, `handover.md`, `docs/`, `research/`, `tools/*.mjs`, `tools/*.md`
→ 새 내부 문서도 이 경로에 두거나 exclude에 추가할 것. **GSC·GA4 수치는 공개 경로에 두지 말 것.**

## 4. 작업 규칙 (Codex 시절 규칙 중 유지하는 것)

- 저장소와 이 파일이 기준. 작업 시작 시 `git pull`, 끝나면 이 파일 갱신 → commit → push.
- 정확성: 공식을 공개하고, 단위를 명시하고, 근거 없는 상수(용지 두께·손지율·속도 등)를 만들지 않는다. 기본값은 페이지의 예제와 같게 둔다.
- 각 계산기 페이지: 계산 방법, 입력 설명, 검증된 예제, 한계, 관련 링크, Last reviewed 날짜.
- 페이지 예제의 숫자는 계산기 결과와 반드시 일치해야 한다 → `tools/expansion-results-qa.mjs`에 케이스 추가.
- 도메인·canonical 호스트는 `printproductionlab.com`, GA4 ID 변경 금지.
- 홈 하단 디렉터리 배지 6개(KittyLaunch 등)는 소유자 관리 항목이므로 건드리지 않는다.
- 페이지를 늘리기 위한 얇은 페이지는 만들지 않는다. 같은 문장 템플릿을 여러 페이지에 복제하지 않는다(`content-depth-qa.mjs`가 5페이지 이상 반복 문장을 실패 처리).
- `tools/build-content.mjs`, `rebuild-content.mjs` 등 옛 생성 스크립트는 **실행 금지**. 2026-12-22에 직접 작성한 본문을 템플릿으로 덮어쓴다.

## 5. QA

저장소 루트에서 실행. Node 22 기준, 추가 설치 불필요.

```bash
for t in qa navigation-qa encoding-qa content-depth-qa expansion-results-qa verify-calculations verify-expanded \
  legacy-scaffold-qa reset-contract-qa copy-result-qa layout-qa booklet-creep-qa booklet-page-order-qa \
  book-spine-width-qa imposition-qa paper-mass-qa reference-discovery-qa data-merge-qa print-cut-qa \
  roll-diameter-qa print-run-time-qa runtime-rate-qa smart-label-qa web-handling-qa reprographics-qa; do
  node tools/$t.mjs > /dev/null 2>&1 && echo "PASS $t" || echo "FAIL $t"; done
```

- 브라우저 검사는 설치된 Chrome으로 실행한다. `PPL_QA_MODULES`는 `playwright-core`가 든 node_modules 폴더, `PPL_QA_BROWSER`는 Chrome 경로, `PPL_QA_FONT`는 아무 ttf 파일.
  - `site-browser-qa.mjs`(신규, 약 1분): 109페이지×6폭 가로넘침·JS 오류 + 공식 계산기 58개 실행. `--verbose`로 실제 결과를 출력해 눈으로도 확인할 것.
  - `footer-browser-qa.mjs`(약 5분): 66개 도구 전부 계산·복사·Reset·재계산.
  - `data-merge-browser-qa.mjs`는 Claude 작업 환경에서 폴더 업로드 단계만 시간 초과로 멈춘다(11/24 코드도 동일). 폴더 선택은 별도 Chrome 실행에서, 나머지 단계는 그 단계를 뺀 실행에서 정상 확인.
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
5. README 작성, 이 문서 재구성, 옛 기록은 `docs/handover-history.md`로 이동. 홈 카드의 자동 생성 이름(Dpi, Gsm, Bleed Safe Area) 표기 수정.

6. 브라우저 전체 검사 후 추가 수정: Printed Scale Verification이 정확히 -0.5%를 "outside ±0.5%"로 판정하던 부동소수점 오류, Print Job Cost 기본값 0(결과 0.00)과 Book Cover 기본 책등을 페이지 예제 값으로 교체, 옛 기대값을 쓰던 브라우저 검사 3개 갱신.

## 7. 남은 일 / 다음 작업

- **GSC 확인(가장 먼저)**: 11월 중순 노출 급감(642→4/주) 원인 미확정. Search Console에서 Pages 보고서, 대표 URL 5개 URL 검사, sitemap 재제출. 이번 본문 교체 후 "발견됨–색인 안 됨" 28개가 줄어드는지 2~4주 관찰.
- 이번에 손대지 않은 bespoke 클러스터(Reprographics, Web Tension, Smart Label, Data Merge, Print & Cut, Imposition, Spine, Runtime)는 반복률이 낮아 유지. 계산 정확성은 기존 QA 통과 상태.
- 기능 중복 도구(Items per Sheet / N-Up / Imposition, Paper Weight / Ream / M-Weight 등)는 URL 유지하고 서로 연결만 정리함. 합칠 경우 GitHub Pages는 서버 리디렉트가 없어 meta refresh가 필요하므로 GSC 데이터를 본 뒤 결정.
- CSS 17개 파일 정리(겹쳐 로드되는 hotfix 통합)는 회귀 위험 대비 이득이 작아 보류. 화면 문제가 생기면 그때 범위를 정해 진행.
- `data-merge-browser-qa.mjs` 폴더 업로드 단계의 시간 초과 원인 미확정(검사 스크립트 쪽 문제, 도구 기능은 정상).
- 저장소가 공개라 handover·docs·research의 GSC/GA4 수치는 GitHub에서 읽을 수 있다.

## 8. 결정 사항 (2026-12-22, 관리 주체: Claude)

Codex에 되묻지 않는다. 코드와 기록으로 알 수 없는 것은 Claude가 정하고 여기에 남긴다.

1. 옛 생성 스크립트(`build-content.mjs`, `rebuild-content.mjs` 등)는 쓰지 않는다. 일부 QA가 파일을 읽으므로 삭제하지 않고 실행만 금지한다.
2. 계산기 기본값은 페이지 예제 값과 같게 둔다.
3. handover, docs, research, QA 스크립트는 사이트에 배포하지 않는다.
4. 주간 리뷰의 판단 점수(94/100 등)는 기준표가 없으므로 폐기한다. 우선순위는 계산 오류 > 색인·기술 문제 > 노출 있는 페이지 개선 > 신규 페이지 순.
5. 홈 하단 배지는 등록 사이트의 백링크 조건일 수 있으므로 그대로 둔다.
6. ads.txt는 AdSense 게시자 ID가 생기면 추가한다. 그 전에는 만들지 않는다.
