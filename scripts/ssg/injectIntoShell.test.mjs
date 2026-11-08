// 실행: npm run test:scripts
import test from 'node:test';
import assert from 'node:assert/strict';
import { injectIntoShell } from './injectIntoShell.mjs';

const SHELL = '<!doctype html><html><head><meta charset="utf-8"><script defer src="/blog/static/js/main.abc.js"></script></head><body><div id="root"></div></body></html>';

test('head 태그는 </head> 바로 앞에, 본문은 #root 안 article로 넣는다', () => {
  const html = injectIntoShell(SHELL, '<title data-ssg>T</title>', '<h1>본문</h1>');
  assert.match(html, /main\.abc\.js"><\/script><title data-ssg>T<\/title><\/head>/);
  assert.match(html, /<div id="root"><article data-ssg-body><h1>본문<\/h1><\/article><\/div>/);
});

test('셸에 </head>나 빈 #root가 없으면 예외를 던진다', () => {
  assert.throws(() => injectIntoShell('<div id="root"></div>', '', ''), /<\/head>/);
  assert.throws(() => injectIntoShell('<head></head><div id="root">x</div>', '', ''), /#root/);
});

test('본문에 $& 같은 치환 패턴 문자가 있어도 그대로 들어간다', () => {
  const html = injectIntoShell(SHELL, '', '<p>가격 $& $1</p>');
  assert.match(html, /<p>가격 \$& \$1<\/p>/);
});
