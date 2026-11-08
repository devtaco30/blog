// 실행: npm run test:scripts
import test from 'node:test';
import assert from 'node:assert/strict';
import { renderPostBody } from './renderPostBody.mjs';

test('GFM 표를 <table>로 만든다', () => {
  const html = renderPostBody('| a | b |\n|---|---|\n| 1 | 2 |');
  assert.match(html, /<table>/);
  assert.match(html, /<td>1<\/td>/);
});

test('수식($x^2$)을 KaTeX HTML로 만든다', () => {
  assert.match(renderPostBody('식 $x^2$ 입니다'), /class="katex"/);
});

test('본문에 섞인 raw HTML(용어 카드 등)을 그대로 넣는다', () => {
  assert.match(renderPostBody('<div class="term-card">카드</div>'), /<div class="term-card">카드<\/div>/);
});

test('mermaid 블록은 코드 글자로 남긴다 (도식은 브라우저에서 JS가 그린다)', () => {
  const html = renderPostBody('```mermaid\ngraph TD; A-->B\n```');
  assert.match(html, /<code class="language-mermaid">/);
  assert.match(html, /graph TD; A--&gt;B/);
});

test('빈 본문이나 null은 빈 문자열', () => {
  assert.equal(renderPostBody(''), '');
  assert.equal(renderPostBody(null), '');
});
