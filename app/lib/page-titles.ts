// 검색결과에 나오는 페이지 제목. 빌드 때 HTML에 넣는 제목(scripts/prerender.mjs)과
// 브라우저에서 바뀌는 제목(pageTitle)이 같아야 구글이 의도한 제목을 본다. 그래서 한곳에 둔다.
// 브라우저에서는 application 의 "툴피디아"가 " | " 뒤에 붙는다.
export const SITE = '툴피디아';
export const HOME_TITLE = `${SITE} — 세상의 모든 도구 | 무료 온라인 도구 모음`;
export const GUIDES_TITLE = '가이드 - 사진·파일·글자수 문제 해결 방법';
export const EDITOR_TITLE = '이미지 편집기 - 무료 온라인 도구';
export const ERRATA_TITLE = 'PDF 편집기 - 무료 온라인 도구';

/** 도구 페이지 제목 ("| 툴피디아" 앞부분). tools-ko.ts 에 title 이 있으면 그것을 쓴다. */
export const toolTitle = (tool: { name: string; title?: string }) =>
	tool.title ?? `${tool.name} - 무료 온라인 도구`;
