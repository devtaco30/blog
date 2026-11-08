// 실행: npm run test:scripts
// canonical·JSON-LD 기대값은 src/pages/Blog/postSeo.test.js 와 같다. 두 쪽 규칙이 어긋나면 한쪽 테스트가 깨진다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPostHead, buildPageHead, escapeHtml } from './buildHead.mjs';

const post = {
  id: 68,
  title: '[Java Deep Dive] Serializable 깊이 파기',
  tags: ['Java', 'Serializable'],
  excerpt: ['첫 줄', '', '둘째 줄'],
  published_at: Date.UTC(2026, 9, 22, 3, 0, 0),
};

const jsonLdOf = (head) => JSON.parse(head.match(/<script type="application\/ld\+json" data-ssg>(.*?)<\/script>/s)[1]);

test('글 상세: BlogPost.js Helmet과 같은 제목·설명·og·canonical을 만든다', () => {
  const head = buildPostHead(post);
  assert.match(head, /<title data-ssg>\[Java Deep Dive\] Serializable 깊이 파기 \| DevJack Blog<\/title>/);
  assert.match(head, /<meta name="description" content="첫 줄 둘째 줄" data-ssg>/);
  assert.match(head, /<meta property="og:title" content="\[Java Deep Dive\] Serializable 깊이 파기" data-ssg>/);
  assert.match(head, /<meta property="og:description" content="첫 줄 둘째 줄" data-ssg>/);
  assert.match(head, /<meta property="og:type" content="article" data-ssg>/);
  assert.match(head, /<link rel="canonical" href="https:\/\/devtaco30.github.io\/blog\/posts\/68\/" data-ssg>/);
  assert.match(head, /<meta property="og:url" content="https:\/\/devtaco30.github.io\/blog\/posts\/68\/" data-ssg>/);
  assert.match(head, /<meta name="twitter:card" content="summary" data-ssg>/);
});

test('글 상세: JSON-LD가 postSeo.js와 같은 값이다', () => {
  const ld = jsonLdOf(buildPostHead(post));
  assert.equal(ld['@type'], 'BlogPosting');
  assert.equal(ld.headline, post.title);
  assert.equal(ld.description, '첫 줄 둘째 줄');
  assert.equal(ld.inLanguage, 'ko');
  assert.equal(ld.mainEntityOfPage, 'https://devtaco30.github.io/blog/posts/68/');
  assert.deepEqual(ld.author, { '@type': 'Person', name: '박종혁' });
  assert.equal(ld.datePublished, '2026-10-22T03:00:00.000Z');
  assert.equal(ld.keywords, 'Java, Serializable');
});

test('excerpt가 문자열이거나 없어도 설명을 만든다', () => {
  assert.match(buildPostHead({ ...post, excerpt: '한 줄' }), /name="description" content="한 줄"/);
  assert.match(buildPostHead({ ...post, excerpt: null }), /name="description" content=""/);
});

test('head에 넣는 모든 태그에 data-ssg 표시가 붙는다', () => {
  const head = buildPostHead(post);
  const tags = head.match(/<(title|meta|link|script|style)\b[^>]*>/g);
  assert.ok(tags.length >= 9);
  tags.forEach((tag) => assert.match(tag, /data-ssg/, tag));
});

test('제목의 특수문자를 이스케이프하고, JSON-LD 안의 </script>가 태그를 닫지 않게 한다', () => {
  const head = buildPostHead({ ...post, title: 'A "B" <C> & </script>' });
  assert.match(head, /<title data-ssg>A &quot;B&quot; &lt;C&gt; &amp; &lt;\/script&gt; \| DevJack Blog<\/title>/);
  assert.equal((head.match(/<\/script>/g) || []).length, 1);
  assert.equal(jsonLdOf(head).headline, 'A "B" <C> & </script>');
});

test('목록·소개 페이지: 제목·설명·canonical을 만든다', () => {
  const head = buildPageHead({ title: '소개 | DevJack Blog', description: '설명', path: 'about' });
  assert.match(head, /<title data-ssg>소개 \| DevJack Blog<\/title>/);
  assert.match(head, /<meta name="description" content="설명" data-ssg>/);
  assert.match(head, /<link rel="canonical" href="https:\/\/devtaco30.github.io\/blog\/about\/" data-ssg>/);
});

test('escapeHtml', () => {
  assert.equal(escapeHtml(`&<>"'`), '&amp;&lt;&gt;&quot;&#39;');
});
