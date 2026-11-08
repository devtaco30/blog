// 글 본문 마크다운을 브라우저 없이 HTML 문자열로 만든다 (검색로봇이 JS 없이 읽는 본문).
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';

// ⚠️ src/pages/Blog/BlogPost.js 의 <ReactMarkdown> 플러그인과 같게 유지한다.
// 커스텀 컴포넌트(CodeBlock, 이미지 확대)는 넣지 않는다. mermaid 블록은 코드 글자로 남고, 브라우저에서 JS가 그린다.
const REMARK_PLUGINS = [remarkGfm, remarkMath];
const REHYPE_PLUGINS = [rehypeRaw, rehypeKatex];

export const renderPostBody = (markdown) => {
  if (!markdown) return '';
  if (typeof markdown !== 'string') {
    throw new TypeError(`본문이 문자열이 아닙니다 (${typeof markdown})`);
  }
  return renderToStaticMarkup(
    React.createElement(ReactMarkdown, { remarkPlugins: REMARK_PLUGINS, rehypePlugins: REHYPE_PLUGINS }, markdown)
  );
};
