import { removeSsgTags } from './ssgCleanup';

describe('removeSsgTags', () => {
  it('SSG가 넣은 data-ssg 태그만 지우고 나머지 head 태그는 남긴다', () => {
    document.head.innerHTML =
      '<meta charset="utf-8"><title data-ssg>글 제목</title><meta name="description" content="x" data-ssg>' +
      '<style data-ssg>a{}</style><link rel="manifest" href="/m.json">';
    removeSsgTags(document);
    expect(document.head.querySelectorAll('[data-ssg]')).toHaveLength(0);
    expect(document.head.querySelector('meta[charset]')).not.toBeNull();
    expect(document.head.querySelector('link[rel="manifest"]')).not.toBeNull();
  });

  it('지울 태그가 없어도 에러 없이 끝난다', () => {
    document.head.innerHTML = '<meta charset="utf-8">';
    expect(() => removeSsgTags(document)).not.toThrow();
  });
});
