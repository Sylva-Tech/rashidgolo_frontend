import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App.jsx';
import { SeoContext } from './Seo.jsx';

export function render(url, initialData) {
  const seo = { current: null };
  const appHtml = renderToString(
    <SeoContext.Provider value={seo}>
      <StaticRouter location={url}>
        <App initialData={initialData} />
      </StaticRouter>
    </SeoContext.Provider>
  );
  const item = seo.current;
  const safe = (value) => String(value || '').replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const head = item ? `<title>${safe(item.title)}</title><meta name="description" content="${safe(item.description)}"><link rel="canonical" href="${safe(item.canonical)}"><meta property="og:title" content="${safe(item.title)}"><meta property="og:description" content="${safe(item.description)}"><meta property="og:url" content="${safe(item.canonical)}">${item.image ? `<meta property="og:image" content="${safe(item.image)}">` : ''}${item.noIndex ? '<meta name="robots" content="noindex, nofollow">' : ''}` : '';
  return { appHtml, head };
}
