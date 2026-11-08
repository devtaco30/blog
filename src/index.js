import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import './index.css';
import App from './App';
import { removeSsgTags } from './ssgCleanup';
import reportWebVitals from './reportWebVitals';
import { Buffer } from 'buffer';
global.Buffer = Buffer;

// 빌드 때 SSG가 넣은 제목·메타 태그를 지운 뒤 앱을 그린다 (Helmet 태그와 중복되지 않게)
removeSsgTags(document);
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>
);

reportWebVitals();
