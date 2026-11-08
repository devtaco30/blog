// 실행: npm run test:scripts
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generateStaticPages } from '../generate-static-pages.mjs';

const SHELL = '<html><head></head><body><div id="root"></div></body></html>';
const POSTS = [
  { id: 1, title: '첫 글', content: '# 하나', tags: [], excerpt: ['요약1'], published_at: 1 },
  { id: 2, title: '둘째 글', content: '# 둘', tags: ['Java'], excerpt: ['요약2'], published_at: 2 },
];

const makeBuildDir = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ssg-test-'));
  fs.writeFileSync(path.join(dir, 'index.html'), SHELL);
  return dir;
};
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel, 'index.html'), 'utf-8');
const silent = { log: () => {}, error: () => {} };

test('글마다 posts/<id>/index.html을 만들고, /posts 목록과 /about도 만든다', async () => {
  const dir = makeBuildDir();
  const result = await generateStaticPages({ buildDir: dir, fetchPosts: async () => POSTS, logger: silent });
  assert.deepEqual(result.failed, []);
  assert.match(read(dir, 'posts/1'), /<title data-ssg>첫 글 \| DevJack Blog<\/title>/);
  assert.match(read(dir, 'posts/1'), /<h1>하나<\/h1>/);
  assert.match(read(dir, 'posts/2'), /<h1>둘<\/h1>/);
  const list = read(dir, 'posts');
  assert.match(list, /<title data-ssg>게시글 목록 \| DevJack Blog<\/title>/);
  assert.match(list, /<a href="\/blog\/posts\/1\/">첫 글<\/a>/);
  assert.match(list, /요약2/);
  assert.match(read(dir, 'about'), /<title data-ssg>소개 \| DevJack Blog<\/title>/);
});

test('공개 글이 0건이면 실패한다 (빈 사이트 배포 방지)', async () => {
  await assert.rejects(
    generateStaticPages({ buildDir: makeBuildDir(), fetchPosts: async () => [], logger: silent }),
    /0건/
  );
});

test('build/index.html이 없으면 실패한다', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ssg-test-'));
  await assert.rejects(generateStaticPages({ buildDir: dir, fetchPosts: async () => POSTS, logger: silent }), /build/);
});

test('한 글이 실패해도 나머지는 만들고, 실패한 글 id를 돌려준다', async () => {
  const dir = makeBuildDir();
  const broken = { id: 3, title: '깨진 글', content: { not: 'string' }, tags: [], excerpt: [] };
  const result = await generateStaticPages({ buildDir: dir, fetchPosts: async () => [...POSTS, broken], logger: silent });
  assert.deepEqual(result.failed.map((f) => f.id), [3]);
  assert.ok(fs.existsSync(path.join(dir, 'posts/2/index.html')));
});
