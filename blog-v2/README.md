# Hyo Labs Blog V2

Astro 기반 블로그 전환 프로젝트입니다. 기존 Gatsby 루트 프로젝트는 유지하고, `blog-v2`에서 `../content/blog`의 Markdown 글을 Astro Content Collection으로 읽어 정적 사이트를 생성합니다.

## 로컬 실행

Node.js는 `blog-v2/.nvmrc` 기준 버전을 사용합니다.

```bash
cd blog-v2
nvm use
npm ci
npm run dev
```

개발 서버 기본 주소는 `http://localhost:4321/`입니다.

## 로컬 빌드 확인

배포 전에는 타입/콘텐츠 스키마 검사와 정적 빌드를 함께 확인합니다.

```bash
cd blog-v2
npm run check
npm run build
npm run preview
```

- `npm run check`: Astro 타입, 컴포넌트, 콘텐츠 컬렉션 스키마를 검사합니다.
- `npm run build`: `dist/`를 생성하고 Pagefind 검색 인덱스를 함께 만듭니다.
- `npm run preview`: 생성된 `dist/` 결과를 로컬에서 확인합니다.

## GitHub Pages 반영 방법

이 저장소는 전환 이전에 Gatsby 프로젝트가 GitHub Pages를 통해 호스팅되고 있었기 때문에, Astro 전환 후에는 `.github/workflows/main.yml`도 함께 바뀌어야 합니다.

현재 워크플로는 다음 흐름으로 동작합니다.

1. `main` 브랜치에 push되면 GitHub Actions가 실행됩니다.
2. `blog-v2/.nvmrc`의 Node.js 버전을 설치합니다.
3. `blog-v2/package-lock.json` 기준으로 `npm ci`를 실행합니다.
4. `npm run check`로 Astro 프로젝트를 검증합니다.
5. `npm run build`로 `blog-v2/dist`를 생성합니다.
6. `blog-v2/dist`를 `gh-pages` 브랜치에 배포합니다.

GitHub 저장소 Settings에서 Pages 소스가 `gh-pages` 브랜치로 설정되어 있어야 합니다. 커스텀 도메인은 `jaehyojjang.dev`이며, `blog-v2/public/CNAME`과 워크플로의 `cname` 설정으로 배포 산출물에 반영됩니다.

## 전환 체크리스트

- 기존 Gatsby 루트 파일은 즉시 삭제하지 말고, Astro Pages 배포가 정상 동작하는 것을 확인한 뒤 정리합니다.
- URL 호환성은 `blog-v2/src/lib/posts.ts`의 `toPostSlug()`와 Astro 라우트 결과를 기준으로 확인합니다.
- 글 메타데이터는 기존 `title`, `date`, `description`, `section`, `category`, `tags`, `thumbnailImg`를 유지합니다.
- 오래된 기술 글은 `updatedDate` 또는 `verifiedDate`를 추가하면 경고 기준을 최신화할 수 있습니다.
- 태그 표기가 흔들리는 경우 콘텐츠를 바로 대량 수정하지 않아도 대표 태그 매핑에서 먼저 병합할 수 있습니다.
