// CRA가 빌드한 셸(build/index.html)에 SSG가 만든 head 태그와 본문을 끼워 넣는다.
const HEAD_END = '</head>';
const EMPTY_ROOT = '<div id="root"></div>';

export const injectIntoShell = (shellHtml, headHtml, bodyHtml) => {
  // CRA 템플릿이 바뀌어 넣을 위치를 못 찾으면, 엉뚱한 HTML이 배포되지 않게 멈춘다.
  if (!shellHtml.includes(HEAD_END)) {
    throw new Error('셸 HTML에서 </head>를 찾지 못했습니다');
  }
  if (!shellHtml.includes(EMPTY_ROOT)) {
    throw new Error('셸 HTML에서 비어 있는 #root(<div id="root"></div>)를 찾지 못했습니다');
  }
  // 문자열 replace의 두 번째 인자에 $&·$1 같은 치환 패턴이 해석되지 않도록 함수로 넘긴다.
  return shellHtml
    .replace(HEAD_END, () => `${headHtml}${HEAD_END}`)
    .replace(EMPTY_ROOT, () => `<div id="root"><article data-ssg-body>${bodyHtml}</article></div>`);
};
