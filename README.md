# 대한민국 모든 주류

> 한국의 소주, 맥주, 막걸리, 증류주 115종을 이름과 도수로 찾아보는 술 도감입니다.

자주 마시는 술이 궁금해진 것이 시작이었습니다. 우리나라에 술이 몇 종류나 있는지, 술의 역사와 상식을 알면 술자리가 더 재미있지 않을까 하는 생각으로 만들었습니다. 개인 사정으로 코딩할 시간이 많지 않아 하루 3시간씩 나누어 작업했고, 그래서 처음 이름은 "3시간 코딩 대한민국 모든 주류"였습니다.

- **사이트**: https://korea-alcohol-drinks.vercel.app
- **첫 제작**: 2024-06-24 ~ 2024-08-05
- **전면 개편**: 2026-12

## 화면

| 메인 | 도감 |
| --- | --- |
| ![메인 화면](docs/screenshots/main.jpg) | ![도감 목록 화면](docs/screenshots/list.jpg) |

| 상세 | 이야기 |
| --- | --- |
| ![상품 상세 화면](docs/screenshots/detail.jpg) | ![증류주 역사 화면](docs/screenshots/story.jpg) |

<img src="docs/screenshots/mobile.jpg" alt="휴대폰 도감 화면" width="280">

## 주요 기능

### 술 정보
- **도감**: 종류와 도수로 거르고, 수상작만 보거나 도수 낮은 순으로 볼 수 있습니다. 스크롤하면 다음 상품이 이어서 나옵니다.
- **검색**: 술 이름이나 제조사로 찾고, 결과를 누르면 상세 페이지로 이동합니다.
- **상세 페이지**: 도수, 용량, 지역, 설명과 수상·인증 기록을 보여줍니다.
- **이야기**: 소주, 맥주, 막걸리, 증류주의 역사와 감압식·상압식 증류의 맛 차이를 소개합니다.
- **제조사, 상식**: 술을 만드는 회사와 자주 묻는 질문을 정리했습니다.

### 회원
- **로그인**: 이메일, 카카오, 구글 계정을 사용할 수 있습니다.
- **좋아요**: 마음에 드는 술을 저장하고 내 정보에서 모아 봅니다. 이메일 회원은 메일 인증 후 사용할 수 있습니다.
- **상품평**: 100자 이내로 쓰고, 내가 쓴 글만 고치거나 지울 수 있습니다.
- **회원 탈퇴**: 본인 확인 후 계정, 닉네임, 좋아요, 상품평을 모두 지웁니다.

### 그 밖에
- **문의하기**: 틀린 정보나 추가할 술을 메일로 보냅니다.
- **검색 노출과 링크 미리보기**: 페이지마다 제목, 소개, 미리보기 이미지를 담은 HTML과 사이트맵을 빌드할 때 만듭니다.
- **반응형, 접근성**: 휴대폰 화면을 지원하고 화면 낭독기용 이름을 넣었습니다.

## 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| 화면 | React 18, React Router 7, styled-components, React Icons |
| 상태 관리 | Context API |
| 로그인, 데이터베이스 | Firebase Authentication, Cloud Firestore |
| 서버 | Vercel Functions (카카오 로그인) |
| 이미지, 메일 | Cloudinary, EmailJS |
| 배포 | Vercel (`main` 브랜치에 올리면 자동 배포) |

## 폴더 구조

```text
api/kakao.js          카카오 로그인 서버 기능
firestore.rules       데이터베이스 접근 규칙
vercel.json           보안 헤더, 옛 주소 이동
scripts/
  seo/                페이지별 HTML과 사이트맵 생성
  upload-data/        상품 정보를 Firestore에 올리는 도구
  check-bundle.js     배포 파일에 비밀 값이 있는지 검사
src/
  Section/            메인, 문의하기
  Brand/              도감 목록, 상세, 상품평
  Story/ Company/ Guide/   이야기, 제조사, 상식
  auth/               로그인, 회원가입, 내 정보, 탈퇴
  Layout/             상단, 하단, 공통 화면 부품
  hooks/ utils/ seo/ styles/   공통 기능
```

## 실행 방법

Node.js 24가 필요합니다.

```bash
npm install
npm start
```

프로젝트 폴더에 `.env` 파일을 만들고 아래 값을 넣습니다. `.env`와 `serviceAccountKey.json`은 저장소에 올리지 않습니다.

| 이름 | 용도 |
| --- | --- |
| `REACT_APP_FIREBASE_API_KEY` | Firebase 웹 앱 설정 |
| `REACT_APP_FIREBASE_AUTH_DOMAIN` | 〃 |
| `REACT_APP_FIREBASE_PROJECT_ID` | 〃 |
| `REACT_APP_FIREBASE_STORAGE_BUCKET` | 〃 |
| `REACT_APP_FIREBASE_MESSAGING_SENDER_ID` | 〃 |
| `REACT_APP_FIREBASE_APP_ID` | 〃 |
| `REACT_APP_FIREBASE_MEASUREMENT_ID` | 〃 |
| `REACT_APP_EMAILJS_SERVICE_ID` | 문의 메일 |
| `REACT_APP_EMAILJS_TEMPLATE_ID` | 〃 |
| `REACT_APP_EMAILJS_USER_ID` | 〃 |
| `REACT_APP_KAKAO_REST_API_KEY` | 카카오 로그인. 없으면 카카오 버튼을 숨김 |
| `KAKAO_CLIENT_SECRET` | 카카오 로그인 서버용 **비밀 값** |
| `FIREBASE_CLIENT_EMAIL` | 〃 |
| `FIREBASE_PRIVATE_KEY` | 〃 |

`REACT_APP_`으로 시작하는 값은 방문자의 브라우저에 공개됩니다. 비밀 값에는 이 이름을 붙이지 않습니다. `npm start`로는 `api/` 폴더의 서버 기능이 실행되지 않아 카카오 로그인은 배포된 사이트에서 확인합니다.

### 자주 쓰는 명령

| 명령 | 하는 일 |
| --- | --- |
| `npm run build` | 배포용 파일과 검색용 페이지 생성, 비밀 값 검사 |
| `npm run upload-json -- brandsoju` | `public/db`의 상품 정보를 Firestore에 올림 (관리자 키 필요) |
| `npx firebase-tools deploy --only firestore:rules --project <프로젝트 ID>` | 데이터베이스 규칙 적용 |

## 보안과 비용

- 상품 정보는 관리자 도구로만 바꿀 수 있고, 회원 정보는 본인만 읽고 쓸 수 있습니다.
- 좋아요 수는 내 좋아요 기록과 함께 1씩만 바뀌도록 데이터베이스 규칙으로 막았습니다.
- 카카오에서는 회원번호만 확인합니다. 이름, 이메일, 사진은 받지 않습니다.
- 허용한 주소의 스크립트만 실행하도록 보안 헤더(CSP)를 설정했습니다.
- 상품 정보는 하루 동안 브라우저에 보관하고 상품평은 한 번에 10개씩 읽어 Firebase 무료 사용량을 아낍니다.

## 문제 해결

| 문제 | 해결 |
| --- | --- |
| 종류가 다른데 번호가 같은 상품의 좋아요가 함께 바뀜 | 종류와 번호를 묶어 상품을 구분 |
| 종류별로 비슷한 컴포넌트를 5개 만들어 관리가 어려움 | 공통 컴포넌트 하나로 통합 |
| 좋아요 수를 직접 바꿔 조작할 수 있음 | 회원별 기록과 숫자를 한 번에 저장하고 규칙에서 함께 검사 |
| 가입 직후 상품평이 등록되지 않음 | 닉네임이 담긴 로그인 정보를 바로 새로 받음 |
| 새 상품평이 첫 페이지와 마지막 페이지에 두 번 보임 | 다음 페이지에서 읽은 글은 앞 페이지에서 제외 |
| 링크를 공유하면 모든 페이지의 미리보기가 같음 | 빌드할 때 페이지마다 HTML을 따로 생성 |

## 배운 점

- Firebase 로그인과 Firestore를 연결해 상품평을 쓰고, 읽고, 고치고, 지우는 기능을 만들었습니다.
- Context API로 로그인과 좋아요 상태를 여러 화면에서 함께 사용했습니다.
- IntersectionObserver로 무한 스크롤을 구현했습니다.
- EmailJS로 외부 API를 사용해 메일을 보냈습니다.
- CSS 라이브러리 없이 Figma로 디자인하고 직접 스타일을 작성했습니다.

## 아쉬웠던 점과 앞으로 할 일

- 다른 일과 병행하느라 하루 3시간만 쓸 수 있어 첫 버전에는 반응형 화면과 검색 결과 이동 기능을 넣지 못했습니다. 두 기능은 2024년 11월에 추가했습니다.
- 사용자 의견을 모아 술 정보와 사용성을 계속 고칠 계획입니다. [피드백 기록 보기](https://precious-earwig-cd5.notion.site/836f6b25faa84466947939e0bbafa37e?pvs=4)

## 변경 기록

- **2026-12**: 전체 화면 개편, 상품 추가와 수상 정보 표시, 증류주 이야기 추가, 카카오 로그인과 회원 탈퇴, 보안 규칙 강화, 검색 노출과 링크 미리보기
- **2024-11**: 반응형 화면, 웹 접근성, 대체 이미지, 이메일·닉네임 중복 확인, 로그인 오류 안내
- **2024-08**: 첫 배포

---

전통주를 제외한 주류는 관련 법령에 따라 인터넷 쇼핑몰에서 판매할 수 없습니다. 제품 사진과 상표의 권리는 각 제조사에 있습니다.
