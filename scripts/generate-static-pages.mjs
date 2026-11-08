// 빌드가 끝난 뒤, 공개 글로 페이지별 HTML을 만든다 (SSG, Static Site Generation).
// GitHub Pages는 요청 때 코드를 실행하지 못해서, JS를 실행하지 않는 검색로봇(네이버 등)도 제목·본문을 읽도록
// 빌드 때 build/<주소>/index.html 에 미리 넣어 둔다. 사람이 열면 src/index.js가 앱을 처음부터 다시 그린다.
// 실행: npm run ssg  (build 다음에)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { renderPostBody } from './ssg/renderPostBody.mjs';
import { buildPostHead, buildPageHead, escapeHtml, toExcerptText } from './ssg/buildHead.mjs';
import { injectIntoShell } from './ssg/injectIntoShell.mjs';

const require = createRequire(import.meta.url);

const DEFAULT_BUILD_DIR = path.join(path.dirname(new URL(import.meta.url).pathname), '../build');
// package.json homepage(https://devtaco30.github.io/blog)의 경로. 목록 페이지의 글 링크에 쓴다.
const BASE_PATH = '/blog';

// 목록·소개 페이지의 제목·설명은 앱의 Helmet 값과 같게 둔다 (BlogList.js, About.js)
const POSTS_PAGE = {
  title: '게시글 목록 | DevJack Blog',
  description: 'Java · Kotlin 백엔드 개발 경험과 학습 기록을 공유하는 기술 블로그의 게시글 목록',
  path: 'posts',
};
const ABOUT_PAGE = {
  title: '소개 | DevJack Blog',
  description: 'Java · Kotlin 백엔드 개발자 박종혁(DevJack)의 경력, 기술 스택, 프로젝트 소개',
  path: 'about',
};

// 검색로봇이 이 페이지에서 글 주소를 따라갈 수 있도록 제목 링크와 요약을 나열한다.
const renderPostsListBody = (posts) => {
  const items = posts
    .map(
      (post) =>
        `<li><a href="${BASE_PATH}/posts/${post.id}/">${escapeHtml(post.title)}</a><p>${escapeHtml(toExcerptText(post.excerpt))}</p></li>`
    )
    .join('');
  return `<h1>게시글 목록</h1><ul>${items}</ul>`;
};

// ⚠️ SIDE EFFECT: buildDir 아래 <relativePath>/index.html 을 생성·덮어쓴다.
const writePage = (buildDir, relativePath, html) => {
  const outDir = path.join(buildDir, relativePath);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
};

/**
 * @param {{ buildDir: string, fetchPosts: () => Promise<object[]>, logger?: Pick<Console, 'log'|'error'> }} options
 * @returns {Promise<{ written: number, failed: { id: number, message: string }[] }>}
 */
export const generateStaticPages = async ({ buildDir, fetchPosts, logger = console }) => {
  const shellPath = path.join(buildDir, 'index.html');
  if (!fs.existsSync(shellPath)) {
    throw new Error(`${shellPath} 가 없습니다. build를 먼저 실행하세요`);
  }
  // 글 페이지를 쓰는 도중 build/index.html이 바뀌지 않지만, 처음 읽은 셸만 쓰도록 한 번만 읽는다.
  const shellHtml = fs.readFileSync(shellPath, 'utf-8');

  const posts = await fetchPosts();
  if (!Array.isArray(posts) || posts.length === 0) {
    throw new Error('공개 글이 0건입니다. 글이 없는 사이트가 배포되지 않도록 멈춥니다');
  }

  const failed = [];
  let written = 0;
  for (const post of posts) {
    try {
      writePage(buildDir, `posts/${post.id}`, injectIntoShell(shellHtml, buildPostHead(post), renderPostBody(post.content)));
      written += 1;
    } catch (error) {
      failed.push({ id: post.id, message: error.message });
    }
  }

  writePage(buildDir, 'posts', injectIntoShell(shellHtml, buildPageHead(POSTS_PAGE), renderPostsListBody(posts)));
  writePage(buildDir, 'about', injectIntoShell(shellHtml, buildPageHead(ABOUT_PAGE), ''));
  written += 2;

  logger.log(`SSG: ${written}개 페이지 생성 (글 ${posts.length}개)`);
  return { written, failed };
};

const fetchPublishedPosts = async () => {
  const dotenv = require('dotenv');
  dotenv.config({ path: fs.existsSync('.env.local') ? '.env.local' : '.env' });
  const { REACT_APP_SUPABASE_URL: url, REACT_APP_SUPABASE_ANON_KEY: key } = process.env;
  if (!url || !key) {
    throw new Error('REACT_APP_SUPABASE_URL / REACT_APP_SUPABASE_ANON_KEY 환경변수가 없습니다');
  }
  const { createClient } = require('@supabase/supabase-js');
  const { data, error } = await createClient(url, key)
    .from('posts')
    .select('id, title, content, tags, excerpt, published_at')
    .eq('is_published', true)
    .order('published_at', { ascending: false });
  if (error) throw error;
  return data;
};

const main = async () => {
  const startedAt = Date.now();
  const { failed } = await generateStaticPages({ buildDir: DEFAULT_BUILD_DIR, fetchPosts: fetchPublishedPosts });
  console.log(`SSG: ${Date.now() - startedAt}ms`);
  if (failed.length > 0) {
    console.error('SSG 실패: 다음 글의 HTML을 만들지 못했습니다');
    failed.forEach(({ id, message }) => console.error(`  - posts/${id}: ${message}`));
    process.exit(1);
  }
};

// 테스트에서 import 할 때는 실행하지 않고, `node scripts/generate-static-pages.mjs` 로 직접 실행할 때만 돈다.
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().catch((error) => {
    console.error('SSG 실패:', error.message);
    process.exit(1);
  });
}
