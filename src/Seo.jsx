import { createContext, useContext, useEffect } from 'react';

export const SeoContext = createContext(null);

function setMeta(attribute, key, content) {
  let tag = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.append(tag);
  }
  tag.setAttribute('content', content);
}

export function Seo({ title, description = 'Barber, salon and spa equipment wholesale and retail on Moi Avenue, Nairobi, Kenya.', path, image, noIndex = false }) {
  const collector = useContext(SeoContext);
  const canonicalPath = path || '/';
  const canonical = `${import.meta.env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'https://rashidgolo.co.ke')}${canonicalPath}`;
  const metadata = { title, description, canonical, image, noIndex };
  if (collector) collector.current = metadata;
  useEffect(() => {
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonical);
    if (noIndex) setMeta('name', 'robots', 'noindex, nofollow');
    if (image) setMeta('property', 'og:image', image);
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.append(link); }
    link.href = canonical;
  }, [title, description, canonical, image, noIndex]);
  return null;
}
