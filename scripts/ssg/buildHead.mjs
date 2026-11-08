// SSG가 <head>에 넣을 제목·메타 태그를 만든다. 모든 태그에 data-ssg를 붙여, JS가 뜰 때 src/ssgCleanup.js가 지운다.
// (react-helmet-async는 HTML에 원래 있던 태그를 지우지 못해서, 남겨 두면 다른 글로 이동해도 첫 글 제목이 남는다)

// ⚠️ src/pages/Blog/postSeo.js 와 같은 규칙이다. 그 파일은 ES 모듈 문법이라 Node 스크립트가 불러오지 못해 한 벌 더 둔다.
// 기대값은 두 파일의 테스트(postSeo.test.js, buildHead.test.mjs)에 같게 적어 두었다.
const SITE_ORIGIN = 'https://devtaco30.github.io/blog';
const AUTHOR_NAME = '박종혁';
const SITE_NAME = 'DevJack Blog';

export const getSiteUrl = (path) => {
  const trimmed = path.replace(/^\/+|\/+$/g, '');
  return trimmed ? `${SITE_ORIGIN}/${trimmed}/` : `${SITE_ORIGIN}/`;
};

export const getPostUrl = (id) => getSiteUrl(`posts/${id}`);

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);

// BlogPost.js 의 excerptText 와 같은 규칙: 배열이면 빈 값을 빼고 공백으로 잇는다.
export const toExcerptText = (excerpt) => (Array.isArray(excerpt) ? excerpt.filter(Boolean).join(' ') : excerpt || '');

const buildPostJsonLd = (post, description) => {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description,
    inLanguage: 'ko',
    mainEntityOfPage: getPostUrl(post.id),
    image: `${SITE_ORIGIN}/og-image.png`,
    author: { '@type': 'Person', name: AUTHOR_NAME },
  };
  if (post.published_at) {
    jsonLd.datePublished = new Date(Number(post.published_at)).toISOString();
  }
  if (Array.isArray(post.tags) && post.tags.length > 0) {
    jsonLd.keywords = post.tags.join(', ');
  }
  return jsonLd;
};

// JSON 안의 "</"가 <script> 태그를 중간에 닫지 않게 한다.
const toScriptSafeJson = (value) => JSON.stringify(value).replace(/<\//g, '<\\/');

// JS가 뜨기 전 잠깐 보이는 SSG 본문을 읽을 만한 모양으로 둔다. 앱이 그려지면 함께 지워진다.
const SSG_STYLE = `<style data-ssg>
article[data-ssg-body]{box-sizing:border-box;max-width:860px;margin:0 auto;padding:76px 24px 48px;font-family:'Noto Sans KR',-apple-system,sans-serif;font-size:16px;line-height:1.8;color:#1a1d29;word-break:keep-all}
article[data-ssg-body] img{max-width:100%;height:auto}
article[data-ssg-body] pre{overflow-x:auto;background:#f6f8fa;padding:12px 16px;border-radius:6px}
article[data-ssg-body] table{border-collapse:collapse}
article[data-ssg-body] th,article[data-ssg-body] td{border:1px solid #e5e7eb;padding:6px 10px}
</style>`;

const meta = (attr, key, content) => `<meta ${attr}="${key}" content="${escapeHtml(content)}" data-ssg>`;

export const buildPostHead = (post) => {
  const description = toExcerptText(post.excerpt);
  const url = getPostUrl(post.id);
  return [
    `<title data-ssg>${escapeHtml(`${post.title} | ${SITE_NAME}`)}</title>`,
    meta('name', 'description', description),
    meta('property', 'og:title', post.title),
    meta('property', 'og:description', description),
    meta('property', 'og:type', 'article'),
    `<link rel="canonical" href="${escapeHtml(url)}" data-ssg>`,
    meta('property', 'og:url', url),
    meta('name', 'twitter:card', 'summary'),
    `<script type="application/ld+json" data-ssg>${toScriptSafeJson(buildPostJsonLd(post, description))}</script>`,
    SSG_STYLE,
  ].join('');
};

export const buildPageHead = ({ title, description, path }) =>
  [
    `<title data-ssg>${escapeHtml(title)}</title>`,
    meta('name', 'description', description),
    `<link rel="canonical" href="${escapeHtml(getSiteUrl(path))}" data-ssg>`,
    SSG_STYLE,
  ].join('');
