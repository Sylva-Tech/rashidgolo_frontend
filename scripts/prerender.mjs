import { createServer } from 'vite';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: resolve(root, '../Backend/.env') });
const outDir = resolve(root, 'dist');
let mongoose;
let Product; let Category; let Service; let Advertisement; let TickerMessage; let WebsiteSettings;
try {
  mongoose = (await import('mongoose')).default;
  ({ default: Product } = await import('../../Backend/src/models/Product.js'));
  ({ default: Category } = await import('../../Backend/src/models/Category.js'));
  ({ default: Service } = await import('../../Backend/src/models/Service.js'));
  ({ default: Advertisement } = await import('../../Backend/src/models/Advertisement.js'));
  ({ default: TickerMessage } = await import('../../Backend/src/models/TickerMessage.js'));
  ({ default: WebsiteSettings } = await import('../../Backend/src/models/WebsiteSettings.js'));
} catch (error) {
  throw new Error(`Unable to load MongoDB models for prerendering: ${error.message}`);
}

const slugify = (value) => String(value).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fallbackCategories = [
  'Barber chairs and jumbo seats', 'Salon styling chairs', 'Shampoo and backwash units', 'LED mirrors', 'Hood dryers', 'Massage beds and pedicure chairs', 'Clippers, guards and barber accessories'
].map((name, index) => ({ _id: `local-${index}`, name, slug: slugify(name), sortOrder: index, published: true }));
const fallbackProducts = fallbackCategories.map((category, index) => ({
  _id: `local-${index}`, name: category.name, slug: category.slug, category: { _id: category._id, name: category.name, slug: category.slug },
  shortDescription: `Contact us to ask about current ${category.name.toLowerCase()}.`, priceOnRequest: true, price: null, images: [], availability: 'unknown', featured: index < 3, status: 'published'
}));
let initialData = { products: fallbackProducts, categories: fallbackCategories, services: [], ads: [], ticker: [], settings: null };
if (process.env.MONGODB_URI) {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 7000 });
    const now = new Date();
    const [products, categories, services, ads, ticker, settings] = await Promise.all([
      Product.find({ status: 'published' }).populate('category', 'name slug').sort({ featured: -1, createdAt: -1 }).limit(500).lean(),
      Category.find({ published: true }).sort({ sortOrder: 1 }).lean(),
      Service.find({ published: true }).sort({ sortOrder: 1 }).lean(),
      Advertisement.find({ status: { $in: ['active', 'scheduled'] }, $and: [{ $or: [{ startsAt: null }, { startsAt: { $lte: now } }] }, { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] }] }).sort({ priority: -1 }).lean(),
      TickerMessage.find({ enabled: true, $and: [{ $or: [{ startsAt: null }, { startsAt: { $lte: now } }] }, { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] }] }).sort({ sortOrder: 1 }).lean(),
      WebsiteSettings.findOne({ key: 'main' }).lean()
    ]);
    initialData = JSON.parse(JSON.stringify({ products, categories, services, ads, ticker, settings }));
  } catch (error) {
    console.warn(`Prerender: database snapshot not available (${error.message}); generating the verified placeholder catalogue.`);
  } finally {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  }
}

const vite = await createServer({
  configFile: resolve(root, 'vite.config.js'),
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error'
});
try {
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
  const template = await readFile(resolve(outDir, 'index.html'), 'utf8');
  const staticPaths = [
    '/', '/products', '/services', '/lipa-mdogo-mdogo', '/about', '/contact', '/booking', '/cart',
    '/privacy-policy', '/terms-and-conditions', '/booking-policy',
    ...initialData.categories.map((category) => `/categories/${category.slug}`),
    ...initialData.products.map((product) => `/products/${product.slug}`)
  ];
  for (const path of [...new Set(staticPaths)]) {
    const pathProducts = path === '/'
      ? initialData.products.filter((product) => product.featured).slice(0, 4)
      : path === '/products'
        ? initialData.products.slice(0, 12)
        : path.startsWith('/categories/')
          ? initialData.products.filter((product) => product.category?.slug === path.split('/').at(-1)).slice(0, 12)
          : path.startsWith('/products/')
            ? initialData.products.filter((product) => product.slug === path.split('/').at(-1) || (product.category?.slug === initialData.products.find((item) => item.slug === path.split('/').at(-1))?.category?.slug)).slice(0, 5)
            : [];
    const pageData = { ...initialData, products: pathProducts };
    const { appHtml, head } = render(path, pageData);
    const serializedData = JSON.stringify(pageData).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
    const document = template
      .replace(/<title>[^<]*<\/title>/i, '')
      .replace(/<meta name="description"[^>]*\/?\s*>/i, '')
      .replace('</head>', `${head}\n</head>`)
      .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
      .replace('</body>', `<script id="app-data" type="application/json">${serializedData}</script>\n</body>`);
    const file = join(outDir, path.replace(/^\//, ''), 'index.html');
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, document, 'utf8');
  }
  const base = (process.env.VITE_SITE_URL || 'https://rashidgolo.co.ke').replace(/\/$/, '');
  const indexablePaths = [...new Set(staticPaths)].filter((path) => path !== '/cart');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexablePaths.map((path) => `  <url><loc>${base}${path === '/' ? '/' : path}</loc></url>`).join('\n')}\n</urlset>\n`;
  await writeFile(resolve(outDir, 'sitemap.xml'), xml, 'utf8');
  await writeFile(resolve(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${base}/sitemap.xml\n`, 'utf8');
  console.log(`Prerendered ${new Set(staticPaths).size} public routes.`);
} finally {
  await vite.close();
}
