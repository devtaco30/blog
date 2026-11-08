// 빌드 때 SSG(scripts/generate-static-pages.mjs)가 <head>에 넣은 제목·메타·스타일 태그를 지운다.
// react-helmet-async는 HTML에 원래 있던 태그를 지우지 못해서, 남겨 두면 다른 글로 이동해도
// 첫 글의 <title>이 문서 맨 앞에 남아 탭 제목이 틀리게 나온다. 앱을 그리기 전에 한 번 호출한다.
// (#root 안의 SSG 본문은 createRoot().render()가 지운다)
// ⚠️ SIDE EFFECT: document.head 에서 [data-ssg] 요소를 제거한다.
export const removeSsgTags = (doc) => {
  doc.querySelectorAll('[data-ssg]').forEach((element) => element.remove());
};
