RAW 색감 현상소 — 설치 없이 브라우저에서 쓰는 RAW 색감 앱
================================================================

이 폴더 전체를 웹에 올리면(무료) 노트북·스마트폰 어디서나 주소로 열 수 있고,
'홈 화면에 추가'/'앱 설치'로 일반 앱처럼 쓸 수 있습니다. 한 번 열면 인터넷 없이도 동작합니다.
※ index.html을 더블클릭해서 여는 방식(file://)은 브라우저 보안 때문에 RAW 해독이 동작하지 않습니다.

[무료로 올리는 방법 — GitHub Pages, 약 5분]
1. github.com 가입 후 오른쪽 위 + → New repository
   - 이름: raw-color-lab (아무거나), Public 선택 → Create repository
2. 새 저장소 화면에서 "uploading an existing file" 클릭
   → 압축을 푼 폴더 안의 파일과 폴더(icons, libraw 포함)를 전부 끌어다 놓기 → Commit changes
3. 저장소 Settings → Pages → Source: "Deploy from a branch", Branch: main / (root) → Save
4. 1~2분 뒤 https://<아이디>.github.io/raw-color-lab/ 로 접속
5. 앱으로 설치
   - 아이폰: 사파리로 열기 → 공유 버튼 → 홈 화면에 추가
   - 안드로이드/PC 크롬·엣지: 주소창의 설치 아이콘 또는 앱 화면 위쪽 '앱 설치' 버튼

[주요 기능]
- 사진 여러 장 열기 · 아래 목록에서 바꾸기 · 보정값 복사/붙여넣기 · 다른 사진에 한꺼번에 적용 · 모두 저장(폰은 공유, PC는 ZIP)
- 간단 / 전체 화면 · 색감 강도 · 자동 보정 · 자르기(인스타 4:5 등)·수평·90° 회전 · 하늘 살리기
- 저장한 JPEG에 찍은 날짜·카메라·렌즈·위치 정보(EXIF) 유지 (위치는 뺄 수 있음) · 촬영 정보 테두리

[저장 위치]
프리셋과 LUT는 그 기기의 브라우저 저장소(IndexedDB)에 저장됩니다.
다른 기기로 옮길 때는 '백업 · 내보내기 → 백업 저장(.json)' 후 다른 기기에서 '백업 불러오기'.

[포함된 오픈소스]
- LibRaw (LGPL 2.1 / CDDL 1.0), libraw-wasm (ISC) — RAW 해독: libraw/
- jpeg-js 인코더 (BSD-3-Clause, Adobe/Andreas Ritter) — jpeg-enc.js
- nikon-flexible-color-picture-control (MIT, TOMIKAWA Sotaro) — np3.mjs
