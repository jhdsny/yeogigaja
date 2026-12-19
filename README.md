# 여기 가자! 데이트 (공유형 사이트)

Instagram DM '여기 가자!' 방에 서로 보내둔 데이트 장소 릴스를 모아둔 사이트예요.
두 사람이 같은 링크로 들어와 찜(가고싶어)/다녀옴 체크를 공유합니다.

장소 사진(릴스 썸네일)은 저장소에 넣지 않고 Vercel Blob 공개 스토어
(`yeogi-gaja-photos-public`)에 올려두었으며, `data/places.json`의 `image` 필드가
공개 Blob URL(`https://rndj8dscjxkiz4va.public.blob.vercel-storage.com/thumbs/<id>.jpg`)을
참조합니다. 새 사진을 추가할 때는 같은 스토어의 `thumbs/` 경로에 업로드하고
`image`에 그 URL을 넣으면 됩니다.

- **오늘 뭐하지**: 하고 싶은 것 / 실내·실외 / 지역 / 예산 네 가지 질문에 답하면 조건에 맞는 곳 5장을 추천 이유와 함께 뽑아줍니다. 다시 뽑기, 조건 바꾸기, 다녀온 곳 빼기 가능.
- **전체 둘러보기**: 서울 지도(MapLibre GL + OpenFreeMap 벡터 타일, API 키 불필요) 핀 + 카테고리/지역/실내외/가격대/검색/찜 필터 목록.

## 구조

```
site/
├── public/            # 정적 프론트엔드 (바닐라 JS)
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── api/               # Vercel 서버리스 함수
│   ├── auth.js        # 비밀번호 게이트 (SITE_PASSWORD)
│   ├── places.js      # 장소 데이터 제공 (인증 필요 시 보호됨)
│   └── marks.js       # 찜/다녀옴 공유 상태 읽기·쓰기
├── lib/
│   ├── auth.js        # 쿠키 토큰 검증
│   └── store.js       # 저장 백엔드 선택 (Upstash → Blob → 로컬 파일)
├── data/
│   └── places.json    # 장소 데이터 (코드와 분리, 동기화 시 이 파일만 갱신)
├── server.js          # 로컬 개발 서버 (의존성 없음)
├── vercel.json
└── package.json
```

장소 데이터는 `data/places.json` 한 파일에 들어 있습니다. DM에 새 릴스가 올라오면
이 파일만 갱신해서 재배포하면 됩니다. 각 항목의 `id`는 Instagram 게시물 shortcode이며,
찜/다녀옴 상태의 키로 사용됩니다. 데이터 파일은 공개 정적 파일이 아니라
`/api/places`를 통해 제공되므로, 비밀번호 게이트를 켜면 데이터도 함께 보호됩니다.

## 환경변수

| 변수 | 필수 | 설명 |
|---|---|---|
| `SITE_PASSWORD` | 권장 | 설정하면 비밀번호를 입력해야만 내용(장소 데이터 포함)이 보입니다. 코드에 하드코딩하지 마세요. |
| `UPSTASH_REDIS_REST_URL` | 둘 중 하나 | Upstash Redis REST URL. 찜/다녀옴 저장용 (1순위). |
| `UPSTASH_REDIS_REST_TOKEN` | 둘 중 하나 | Upstash Redis REST 토큰. |
| `BLOB_READ_WRITE_TOKEN` | 둘 중 하나 | Vercel Blob 토큰. Upstash가 없을 때 사용 (2순위). |

저장 백엔드는 **Upstash → Vercel Blob → 로컬 파일** 순으로 자동 선택됩니다.
로컬 파일 폴백(`.data/marks.json`)은 개발용입니다. Vercel에서 환경변수가 없으면
`/tmp`에 쓰이는데, 이는 인스턴스가 바뀌면 사라지는 임시 저장이라 운영에서는
반드시 Upstash나 Blob 중 하나를 연결하세요.

## Vercel 배포

1. 이 폴더(`site/`)를 Vercel 프로젝트로 배포합니다 (프레임워크: Other, 루트 디렉터리: `site`).
2. **저장소 연결 (둘 중 하나)**
   - Upstash: Vercel 대시보드 → 프로젝트 → Storage(또는 Marketplace) → **Upstash Redis** 생성 후 프로젝트에 연결하면 `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`이 자동 주입됩니다.
   - Vercel Blob: Vercel 대시보드 → 프로젝트 → Storage → **Blob** 스토어 생성 후 프로젝트에 연결하면 `BLOB_READ_WRITE_TOKEN`이 자동 주입됩니다.
3. **비밀번호 설정**: 프로젝트 → Settings → Environment Variables에 `SITE_PASSWORD`를 추가합니다.
4. 환경변수를 바꾼 뒤에는 재배포해야 반영됩니다.

## 로컬 테스트

```bash
cd site
node server.js            # http://localhost:3000
SITE_PASSWORD=test node server.js   # 비밀번호 게이트 테스트
```

로컬에서는 환경변수가 없으면 찜/다녀옴이 `.data/marks.json`에 저장됩니다.
`@vercel/blob` 패키지는 Blob 백엔드를 쓸 때만 필요하므로, 로컬 파일/Upstash만
쓸 때는 `npm install` 없이도 동작합니다.

## 주의

- 지도 핀 좌표는 지역 중심 대략값이라 실제 위치와 다를 수 있습니다. 좌표가 없는
  항목은 지도에 뜨지 않고 목록에만 나옵니다.
- 찜/다녀옴 저장은 전체 상태를 읽고 다시 쓰는 방식이라, 두 사람이 정확히 같은
  순간에 누르면 한쪽 변경이 덮일 수 있습니다 (실사용에서는 거의 문제 없음).
- 비밀번호 게이트는 간단한 공유용 잠금입니다. 링크와 비밀번호를 아는 사람은
  누구나 찜/다녀옴을 바꿀 수 있으니 둘만 아는 비밀번호를 쓰세요.
