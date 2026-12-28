import ProductSheetImport from './ProductSheetImport';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router';
import { UserRound, ArrowRight, ArrowUpRight, BadgeCheck, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Menu, MessageCircle, Minus, Phone, Plus, Search, Scissors, ShieldCheck, ShoppingCart, Trash2, Truck, X } from 'lucide-react';
import { api, track } from './lib/api.js';
import { Seo } from './Seo.jsx';
import CartPage from './CartPage.jsx';
import CustomerPage from './CustomerPage.jsx';
import './storefront.css';

const WA = '254208264705';
let currentWhatsApp = WA;
let currentPhone = '+254208264705';
const PLACEHOLDER_CATEGORIES = [
  'Barber chairs and jumbo seats', 'Salon styling chairs', 'Shampoo and backwash units', 'LED mirrors', 'Hood dryers', 'Massage beds and pedicure chairs', 'Clippers, guards and barber accessories'
];
const SHOWROOM_ADDRESS = 'Popman House, Nyakach Lane, Moi Avenue, Nairobi CBD';
const SHOWROOM_PIN = '-1.281192,36.8219642';
const SHOWROOM_PLACE_ID = 'ChIJu8vjdiMRLxgROhfIms8KR24';
const FALLBACK_PRODUCTS = PLACEHOLDER_CATEGORIES.map((category, index) => ({
  _id: `local-${index}`, name: category.replace(/ and .*/, ''), slug: category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), category: { name: category, slug: category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '') },
  shortDescription: 'Contact us to ask about current products in this category.', priceOnRequest: true, price: null, images: [], availability: 'unknown', featured: index < 3, status: 'published'
}));
const WA_LINK = (text = 'Hello Rashid Golo, I would like to enquire about your products.') => `https://wa.me/${currentWhatsApp}?text=${encodeURIComponent(text)}`;
const CALL_LINK = () => `tel:${currentPhone}`;
const CartContext = createContext(null);
const useCart = () => useContext(CartContext) || { items: [], addItem: () => {}, setQuantity: () => {}, removeItem: () => {}, clearCart: () => {} };
const categoryName = (item) => typeof item.category === 'string' ? item.category : item.category?.name || 'Equipment';
const categorySlug = (item) => typeof item.category === 'string' ? item.category.toLowerCase().replace(/[^a-z0-9]+/g, '-') : item.category?.slug || '';


function StaffContinuePage() {
 const [user,setUser]=useState(null),[error,setError]=useState(''); const navigate=useNavigate();
 useEffect(()=>{let active=true;api('/auth/session').then(r=>{if(!active)return;if(!r.user||r.user.role==='customer')navigate('/login',{replace:true});else if(r.user.role==='super-admin')navigate('/admin/dashboard',{replace:true});else setUser(r.user);}).catch(e=>{if(active){setError(e.message);navigate('/login',{replace:true});}});return()=>{active=false;};},[navigate]);
 const signOut=async()=>{await api('/auth/logout',{method:'POST'});navigate('/login',{replace:true});};
 if(!user)return <main className="customer-page"><p role="status">Checking staff access…</p>{error&&<p role="alert">{error}</p>}</main>;
 return <main className="customer-page"><section className="customer-card"><span className="customer-eyebrow">STAFF WORKSPACE</span><h1>Welcome, {user.name}</h1><p>Choose how you would like to continue.</p><button className="button button-orange" onClick={()=>navigate('/')}>Continue shopping</button><button className="button button-outline" onClick={()=>navigate('/admin/dashboard')}>Open authorised staff dashboard</button><button className="customer-signout" onClick={signOut}>Sign out</button></section></main>;
}

function AccountMenuLinks() {
 const [user,setUser]=useState(null),[checked,setChecked]=useState(false),navigate=useNavigate();
 useEffect(()=>{let active=true;const refresh=()=>api('/customer/me').then(r=>{if(active)setUser(r.user);}).catch(()=>{if(active)setUser(null);}).finally(()=>{if(active)setChecked(true);});refresh();window.addEventListener('customer-session-change',refresh);return()=>{active=false;window.removeEventListener('customer-session-change',refresh);};},[]);
 const signOut=async()=>{try{await api('/customer/logout',{method:'POST'});}finally{setUser(null);navigate('/login');}};
 if(!checked)return <span className="account-menu-status">Checking account…</span>;
 return user?<><Link to="/account">My account · {user.name}</Link><button type="button" className="account-menu-action" onClick={signOut}>Sign out</button></>:<><Link to="/login">Sign in</Link><Link to="/register">Create a new account</Link></>;
}

function Header({ ticker, settings, categories = [] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [tickerPaused, setTickerPaused] = useState(false);
  const { items } = useCart();
  const cartCount = items.reduce((total, item) => total + item.quantity, 0);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => { setOpen(false); document.querySelectorAll('.header details[open]').forEach((item) => item.removeAttribute('open')); }, [location.pathname, location.search]);
  const closeOnEscape = (event) => { if (event.key === 'Escape') { event.currentTarget.removeAttribute('open'); event.currentTarget.querySelector('summary')?.focus(); } };
  const menuCategories = categories;
  const submit = (event) => { event.preventDefault(); navigate(`/products${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`); setOpen(false); };
  return <>
    <header className="header"><div className="container header-inner">
      <Link className="brand" to="/" aria-label="Rashid Golo Beauty Company home">{settings?.logoUrl ? <img className="logo-image" src={settings.logoUrl} alt="Rashid Golo Beauty Company" /> : <span className="brand-logo brand-logo-placeholder" aria-label="Business logo not supplied">Logo</span>}<span>{settings?.businessName || 'Rashid Golo'}<small>BEAUTY COMPANY</small></span></Link>
      <form className="header-search" onSubmit={submit}><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search products" placeholder="Search chairs, mirrors, clippers…" /><button aria-label="Submit search"><ArrowRight size={17} /></button></form>
      <nav id="store-navigation" className={`nav ${open ? 'nav-open' : ''}`} aria-label="Main navigation">
        <NavLink to="/" end>Home</NavLink><NavLink to="/products">Catalogue</NavLink>
        <details className="nav-dropdown" onKeyDown={closeOnEscape}><summary>Products <ChevronDown size={15}/></summary><div className="nav-dropdown-panel"><Link to="/products">All products</Link>{menuCategories.map((category) => <Link key={category.slug} to={`/categories/${category.slug}`}>{category.name}</Link>)}</div></details>
        <details className="nav-dropdown" onKeyDown={closeOnEscape}><summary>Services <ChevronDown size={15}/></summary><div className="nav-dropdown-panel"><Link to="/services">All services</Link><Link to="/lipa-mdogo-mdogo">Lipa Mdogo Mdogo</Link><Link to="/booking">Request a visit</Link></div></details>
        <NavLink to="/about">About</NavLink><NavLink to="/contact">Contact</NavLink><Link className="nav-staff" to="/admin/login">Staff sign in</Link>
      </nav>
      <details className="account-menu" onKeyDown={closeOnEscape}><summary aria-label="Customer account"><UserRound size={19}/><span>My Account</span><ChevronDown size={15}/></summary><div className="account-panel"><AccountMenuLinks/></div></details>
      <a className="header-call" href={CALL_LINK()}><Phone size={15} /> <span>{settings?.localPhone || '0208 264 705'}</span></a>
      <Link className="header-cart" to="/cart" aria-label={`View quote cart with ${cartCount} items`}><ShoppingCart size={18}/><span>Cart</span><b>{cartCount}</b></Link>
      <button className="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="store-navigation" onClick={() => setOpen((value) => !value)}>{open ? <X /> : <Menu />}</button>
    </div></header>
    {ticker?.length > 0 && <div className={`ticker ${tickerPaused ? 'ticker-paused' : ''}`} style={{ '--ticker-bg': ticker[0].backgroundColor || '#221f17', '--ticker-fg': ticker[0].textColor || '#D4AF37', '--ticker-speed': `${Math.max(12, Math.min(180, Number(ticker[0].speedSeconds) || 48))}s` }} aria-label="Store announcements"><div className="ticker-track">{[...ticker, ...ticker].map((item, i) => <span key={`${item._id || item.text}-${i}`}>{item.url ? <a href={item.url} data-track-ticker="true">{item.text}</a> : item.text}<b aria-hidden="true">✦</b></span>)}</div><button className="ticker-toggle" aria-pressed={tickerPaused} onClick={() => setTickerPaused((value) => !value)}>{tickerPaused ? 'Resume' : 'Pause'}</button><span className="sr-only">{ticker.map((x) => x.text).join('. ')}</span></div>}
  </>;
}

function FloatingActions() {
  return <div className="floating-actions"><a className="float-call" href={CALL_LINK()} aria-label="Call Rashid Golo"><Phone size={18} /></a><a className="float-whatsapp" href={WA_LINK()} target="_blank" rel="noreferrer" aria-label="WhatsApp Rashid Golo"><MessageCircle size={19} /><span>WhatsApp us</span></a></div>;
}

function Footer({ settings }) {
  return <footer className="footer"><div className="container footer-grid"><div><Link className="brand footer-brand" to="/">{settings?.logoUrl ? <img className="logo-image" src={settings.logoUrl} alt="Rashid Golo Beauty Company" /> : <span className="brand-logo brand-logo-placeholder" aria-label="Business logo not supplied">Logo</span>}<span>{settings?.businessName || 'Rashid Golo'}<small>BEAUTY COMPANY</small></span></Link><p>Barber, salon and spa equipment, wholesale and retail on Moi Avenue, Nairobi.</p></div><div><h3>Explore</h3><Link to="/products">Products</Link><Link to="/services">Services</Link><Link to="/booking">Request a visit</Link></div><div><h3>Visit and enquire</h3><p>{SHOWROOM_ADDRESS}</p><a href={CALL_LINK()}>{settings?.localPhone || '0208 264 705'}</a><a href={`mailto:${settings?.email || 'rashidgolo44@gmail.com'}`}>{settings?.email || 'rashidgolo44@gmail.com'}</a><p>Monday–Saturday · 8:00am–6:00pm<br />Sunday: awaiting confirmation</p></div><div><h3>Customer support</h3><Link to="/booking">Plan a visit</Link><Link to="/lipa-mdogo-mdogo">Payment options</Link><Link to="/booking-policy">Booking policy</Link></div></div><nav className="container footer-policy-links" aria-label="Company information"><Link to="/about">About us</Link><span aria-hidden="true">|</span><Link to="/contact">Find us</Link><span aria-hidden="true">|</span><Link to="/privacy-policy">Privacy policy</Link><span aria-hidden="true">|</span><Link to="/terms-and-conditions">Terms and conditions</Link></nav><div className="container footer-bottom"><span>© {new Date().getFullYear()} {settings?.businessName || 'Rashid Golo Beauty Company'}</span><span>Nairobi, Kenya</span></div></footer>;
}

const money = value => 'KSh ' + Number(value).toLocaleString('en-KE');
function ProductPrice({product}) {
 const price=Number(product.price), original=Number(product.originalPrice);
 const known=product.price!=null&&!product.priceOnRequest;
 const discount=known&&original>price?Math.round((original-price)/original*100):0;
 return <div className="shop-price"><strong>{known?money(price):'Price on request'}</strong>{discount>0&&<div><del>{money(original)}</del> <span className="shop-discount">-{discount}%</span></div>}</div>;
}
function ProductCard({ product }) {
  const image = product.images?.find((item) => item.isPrimary) || product.images?.[0];
  const { addItem } = useCart();
  return <article className="product-card">
    <Link className="product-image" to={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
      {image?.url ? <img src={image.url} alt={image.alt || `${product.name} at Rashid Golo Beauty Company, Nairobi`} loading="lazy" /> : <div className="image-placeholder"><Scissors size={35} strokeWidth={1.15} /><span>Product photo coming soon</span></div>}
      {product.featured && <span className="image-tag">Featured</span>}
    </Link>
    <div className="product-card-info"><div className="product-category-label">{categoryName(product)}</div><Link to={`/products/${product.slug}`} className="product-name">{product.name}</Link><ProductPrice product={product}/><div className="shop-actions"><button className="button shop-add" type="button" disabled={product.availability === 'unavailable'} onClick={()=>addItem(product)}><ShoppingCart size={16}/> {product.availability === 'unavailable'?'Out of stock':'Add to cart'}</button><a className="button shop-whatsapp" href={WA_LINK(`Hello Rashid Golo, I would like to order ${product.name}.`)} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Order via WhatsApp</a></div></div>
  </article>;
}

function ProductGrid({ products, loading = false, empty = 'No products found.' }) {
  if (loading) return <div className="product-grid">{Array.from({ length: 6 }, (_, i) => <div className="skeleton-card" key={i}><div /><span /><span /></div>)}</div>;
  if (!products.length) return <div className="empty-state"><CircleHelp size={25} /><p>{empty}</p></div>;
  return <div className="product-grid">{products.map((product) => <ProductCard key={product._id || product.slug} product={product} />)}</div>;
}

function SectionHeading({ eyebrow, title, subtitle, link, to = '/products' }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{link && <Link className="text-link" to={to}>{link}<ArrowRight size={16} /></Link>}</div>;
}

function AdPlacement({ ads, placement }) {
  const visible = ads.filter((ad) => ad.placement === placement);
  useEffect(() => { visible.forEach((ad) => { if (ad._id) track('ad-impression', location.pathname, ad._id); }); }, [visible.map((ad) => ad._id).join(',')]);
  if (!visible.length) return null;
  return <aside className={`ad-placement ad-${placement}`} aria-label="Promotion">{visible.map((ad) => {
    const href = ad.destinationUrl || '/products';
    const external = !href.startsWith('/') && !href.startsWith('#');
    return <article className="ad-placement-card" key={ad._id}><picture>{ad.mobileImage && <source media="(max-width: 640px)" srcSet={ad.mobileImage}/>}<img src={ad.desktopImage} alt={ad.title || 'Rashid Golo Beauty Company promotion'} loading="lazy"/></picture><div className="ad-placement-copy"><span className="eyebrow">{ad.title}</span>{ad.description && <p>{ad.description}</p>}{ad.buttonText && <a className="button button-orange" href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} onClick={() => track('ad-click', location.pathname, ad._id)}>{ad.buttonText}<ArrowRight size={15}/></a>}</div></article>;
  })}</aside>;
}

function HomePage({ products, categories, services, ads, settings, loading }) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const activeAds = ads.filter((ad) => ad.placement === 'home-hero');
  useEffect(() => { if (!activeAds.length || paused || reduced) return undefined; const timer = window.setInterval(() => setSlide((current) => (current + 1) % activeAds.length), 7000); return () => window.clearInterval(timer); }, [activeAds.length, paused, reduced]);
  const currentAd = activeAds[slide];
  useEffect(() => { if (currentAd?._id) track('ad-impression', '/', currentAd._id); }, [currentAd?._id]);
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const sectionOrder = (key) => settings?.sections?.find((section) => section.key === key)?.order || 99;
  const sectionVisible = (key) => settings?.sections?.find((section) => section.key === key)?.visible !== false;
  const homepage = settings?.homePage || {};
  return <>
    <Seo title="Barber Chairs & Salon Equipment in Nairobi | Rashid Golo Beauty Company" description="Shop barber chairs, salon equipment and spa supplies at Rashid Golo Beauty Company on Moi Avenue, Nairobi. Wholesale, retail and countrywide delivery." path="/" />
      <div className="home-sections">{sectionVisible('hero') && <section className="hero" style={{ order: sectionOrder('hero') }}><div className="container hero-layout"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" /> Moi Avenue · Nairobi</div><h1>{homepage.headline || 'Upgrade Your Salon, Barber Shop & Spa'}</h1><p>{homepage.introduction || 'Equipment for your barbershop, salon or spa—supplied from the heart of Nairobi. Visit our Moi Avenue showroom or ask our team what is available.'}</p><div className="hero-ctas"><Link to={homepage.primaryUrl || '/products'} className="button button-orange button-large">{homepage.primaryButton || 'Shop Equipment'} <ArrowRight size={17} /></Link><a href={homepage.secondaryUrl || WA_LINK()} className="button button-ghost button-large" target="_blank" rel="noreferrer"><MessageCircle size={17} /> {homepage.secondaryButton || 'WhatsApp Us'}</a></div><div className="hero-trust"><span><BadgeCheck size={17} /> Wholesale & retail</span><span><Truck size={18} /> Countrywide delivery</span></div></div>
      <div className="hero-visual"><div className="hero-frame">{currentAd?.desktopImage ? <picture><source media="(max-width: 640px)" srcSet={currentAd.mobileImage || currentAd.desktopImage} /><img src={currentAd.desktopImage} alt={currentAd.title} fetchPriority="high" /></picture> : <div className="hero-placeholder"><Scissors className="hero-mark" aria-hidden="true"/><span className="hero-placeholder-label">Equipment for your craft</span><small>Store photography coming soon</small></div>}{currentAd && <div className="hero-ad-copy"><span className="eyebrow">{currentAd.title}</span><p>{currentAd.description}</p>{currentAd.buttonText && <a className="button button-orange" href={currentAd.destinationUrl || '/products'} onClick={() => track('ad-click', '/', currentAd._id)}>{currentAd.buttonText}<ArrowRight size={15} /></a>}</div>}<span className="hero-frame-caption">Rashid Golo Beauty Company · Nairobi</span></div>{activeAds.length > 1 && <div className="carousel-controls"><button onClick={() => setSlide((slide - 1 + activeAds.length) % activeAds.length)} aria-label="Previous banner"><ChevronLeft /></button><span>{slide + 1} / {activeAds.length}</span><button onClick={() => setSlide((slide + 1) % activeAds.length)} aria-label="Next banner"><ChevronRight /></button><button onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Resume banner rotation' : 'Pause banner rotation'}>{paused ? 'Play' : 'Pause'}</button></div>}</div></div></section>}
    <AdPlacement ads={ads} placement="below-hero" />
    {sectionVisible('benefits') && <div className="benefit-strip" style={{ order: sectionOrder('benefits') }}><div className="container benefit-grid"><div><span className="benefit-icon"><ShieldCheck /></span><span><b>Wholesale & retail</b><small>Supply for business and personal use</small></span></div><div><span className="benefit-icon"><Truck /></span><span><b>Countrywide delivery</b><small>Ask about delivery to your location</small></span></div><div><span className="benefit-icon"><Clock3 /></span><span><b>Lipa Mdogo Mdogo</b><small>10% deposit · KSh 300 per day</small></span></div></div></div>}
    {sectionVisible('categories') && <section className="section categories-section" style={{ order: sectionOrder('categories') }}><div className="container"><SectionHeading eyebrow="Shop by category" title="Shop by category" subtitle="Explore equipment categories and enquire about current availability." link="View all products" /><div className="category-grid">{categories.map((category, index) => <Link className="category-tile" to={`/categories/${category.slug}`} key={category._id || category.slug}><span className="category-art">{['✂', '◒', '⌁', '◇', '☼', '⌂', '✦'][index % 7]}</span><span><b>{category.name}</b><small>Explore category <ArrowUpRight size={13} /></small></span></Link>)}</div></div></section>}
    {sectionVisible('featured') && <section className="section products-section" style={{ order: sectionOrder('featured') }}><div className="container"><SectionHeading eyebrow="Selected for you" title="Featured products" subtitle="Featured products from our catalogue. Contact us to confirm current details." link="Browse catalogue" /><ProductGrid products={featured.length ? featured : products.slice(0, 4)} loading={loading} /></div></section>}
    <AdPlacement ads={ads} placement="catalogue" />
    {sectionVisible('payment') && <section className="promotion-band" style={{ order: sectionOrder('payment') }}><div className="container promotion-content"><div><span className="eyebrow">A payment option to ask about</span><h2>Start with a {'10%'} deposit.</h2><p>Then {settings?.paymentPlan?.dailyPayment || 'KSh 300 per day'}. {settings?.paymentPlan?.note || 'Ask us for full terms.'}</p></div><Link className="button button-orange" to="/lipa-mdogo-mdogo">Explore Lipa Mdogo Mdogo <ArrowRight size={16} /></Link></div><div className="promotion-orbit" aria-hidden="true" /></section>}
    <AdPlacement ads={ads} placement="services" />
    {sectionVisible('services') && <section className="section services-section" style={{ order: sectionOrder('services') }}><div className="container"><SectionHeading eyebrow="How we can help" title="A partner for your setup" subtitle="Ask our team about equipment supply and setting up your space." link="Explore services" to="/services"/><div className="service-grid">{(services.length ? services.slice(0, 4) : [{ title: 'Wholesale and retail supply', description: 'Equipment supply for businesses and individuals.' }, { title: 'Barbershop and salon setup', description: 'Ask about equipping your new space.' }, { title: 'Countrywide delivery', description: 'Ask us about delivery to your location.' }, { title: 'Payment plan', description: 'Ask us for Lipa Mdogo Mdogo full terms.' }]).map((service, index) => <article className="service-card" key={service._id || service.title}><span className="service-index">0{index + 1}</span><h3>{service.title}</h3><p>{service.description?.replace(/5\s*%/g, '10%')}</p></article>)}</div></div></section>}
    {sectionVisible('showroom') && <section className="visit-band" style={{ order: sectionOrder('showroom') }}><div className="container visit-layout"><div><span className="eyebrow">Visit our showroom</span><h2>Find us at Popman House.</h2><p>Visit us at Popman House, Nyakach Lane, Moi Avenue, Nairobi CBD, or contact us on WhatsApp.</p></div><div className="visit-actions"><a className="button button-orange" href={CALL_LINK()}><Phone size={17} /> Call {settings?.localPhone || '0208 264 705'}</a><a className="button button-light" href={WA_LINK()} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp us</a></div></div></section>}<AdPlacement ads={ads} placement="footer" /></div>
  </>;
}

function CatalogPage({ products, categories, loading }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const [search, setSearch] = useState(params.get('q') || '');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
    const filtered = useMemo(() => {
      let list = products.filter((item) => (!category || categorySlug(item) === category) && (!search || `${item.name} ${item.shortDescription} ${categoryName(item)}`.toLowerCase().includes(search.toLowerCase())));
    if (sort === 'featured') list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    else if (sort === 'price-low') list = [...list].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    else if (sort === 'price-high') list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    else list = [...list].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return list;
  }, [products, category, search, sort]);
  const pageSize = 12;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => setPage(1), [category, search, sort]);
  useEffect(() => { setSearch(new URLSearchParams(location.search).get('q') || ''); }, [location.search]);
  const categoryOptions = categories.length ? categories : [...new Map(products.map((item) => [categorySlug(item), { slug: categorySlug(item), name: categoryName(item) }])).values()];
  return <><Seo title="Barber Equipment & Salon Supplies | Nairobi Product Catalogue" description="Browse barber chairs Nairobi, salon styling chairs, mirrors, dryers and spa equipment from Rashid Golo Beauty Company." path="/products"/><main className="page-main"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Products</b></div><div className="page-title-row"><div><span className="eyebrow">Equipment catalogue</span><h1>Products for your business</h1><p>Shop equipment and order conveniently through WhatsApp.</p></div><span className="result-count">{filtered.length} products</span></div><nav className="catalog-categories" aria-label="Shop categories"><button type="button" className={!category ? "active" : ""} onClick={() => setCategory("")}>All products</button>{categoryOptions.map(item => <button type="button" key={item.slug} className={category === item.slug ? "active" : ""} onClick={() => setCategory(item.slug)}>{item.name}</button>)}</nav><div className="catalog-toolbar"><label className="catalog-search"><Search size={18}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search equipment" aria-label="Search products" /></label><label className="select-wrap"><span>Category</span><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{categoryOptions.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select><ChevronDown size={16}/></label><label className="select-wrap"><span>Sort</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">Latest</option><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><ChevronDown size={16}/></label></div>{!loading && !pageItems.length ? <div className="catalog-empty"><Search size={32}/><h2>No matching products</h2><p>Try a different search or browse all our equipment.</p><button type="button" className="button" onClick={() => { setSearch(""); setCategory(""); }}>Clear filters</button></div> : <ProductGrid products={pageItems} loading={loading} empty="No matching products." />}{pageCount > 1 && <nav className="pagination" aria-label="Product pages"><button disabled={page === 1} onClick={() => setPage((value) => value - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button disabled={page === pageCount} onClick={() => setPage((value) => value + 1)}>Next</button></nav>}</div></main></>;
}

function ProductPage({ products, loading }) {
  const { slug } = useParams(); const product = products.find((item) => item.slug === slug); const [selectedImageUrl, setSelectedImageUrl] = useState(''); const gallery = product?.images || []; const image = gallery.find((item) => item.url === selectedImageUrl) || gallery.find((item) => item.isPrimary) || gallery[0];
  const { addItem } = useCart();
  useEffect(() => setSelectedImageUrl(''), [slug]);
  useEffect(() => { if (product) track('product-view', `/products/${slug}`, product._id); }, [product, slug]);
  if (!product && loading) return <main className="page-main container"><p role="status">Loading product…</p></main>; if (!product) return <NotFound />;
  const related = products.filter((item) => item._id !== product._id && categorySlug(item) === categorySlug(product)).slice(0, 4);
  const offer = product.price && !product.priceOnRequest ? { '@type': 'Offer', priceCurrency: 'KES', price: product.price, ...(product.availability === 'available' ? { availability: 'https://schema.org/InStock' } : product.availability === 'unavailable' ? { availability: 'https://schema.org/OutOfStock' } : {}) } : undefined;
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: product.name, description: product.shortDescription || product.description || '', category: categoryName(product), image: image?.url || undefined, offers: offer };
  return <><Seo title={product.seoTitle || `${product.name} | Rashid Golo Beauty Company`} description={product.seoDescription || product.shortDescription || `${product.name} from Rashid Golo Beauty Company, Moi Avenue, Nairobi.`} path={`/products/${slug}`} image={image?.url}/><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><main className="page-main"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/products">Products</Link><span>/</span><b>{product.name}</b></div><div className="product-detail"><div><div className="detail-image">{image?.url ? <img src={image.url} alt={image.alt || product.name} /> : <div className="image-placeholder"><Scissors size={45}/><span>Product photo coming soon</span></div>}</div>{gallery.length > 1 && <div className="detail-gallery" aria-label="Product image gallery">{gallery.map((item) => <button key={item.url} className={image?.url === item.url ? 'selected' : ''} onClick={() => setSelectedImageUrl(item.url)} aria-label={`View ${item.alt || product.name}`}><img src={item.url} alt="" loading="lazy"/></button>)}</div>}</div><div className="detail-copy"><span className="eyebrow">{categoryName(product)}</span><h1>{product.name}</h1><ProductPrice product={product}/><p>{product.description || product.shortDescription || 'Contact us for more information about this product.'}</p>{product.availability !== 'unknown' && <p className="availability-detail">Availability: {product.availability}</p>}{product.specifications && Object.keys(product.specifications).length > 0 && <dl className="specifications">{Object.entries(product.specifications).map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}</dl>}<div className="detail-ctas"><button className="button button-outline" type="button" disabled={product.availability === 'unavailable'} onClick={() => addItem(product)}><ShoppingCart/> Add to cart</button><a className="button shop-whatsapp" href={WA_LINK(`Hello Rashid Golo, I would like to order ${product.name}. Is it available?`)} target="_blank" rel="noreferrer"><MessageCircle/> Order via WhatsApp</a><a className="button button-outline" href={CALL_LINK()}><Phone/> Call us</a></div><p className="detail-small">Quote request only—our team confirms availability and pricing. No online payment is taken.</p></div></div>{related.length > 0 && <section className="related"><SectionHeading eyebrow="You may also need" title="Related products"/><ProductGrid products={related}/></section>}</div></main></>;
}

function CategoryPage({ products, categories }) {
  const { slug } = useParams(); const category = categories.find((item) => item.slug === slug) || { name: PLACEHOLDER_CATEGORIES.find((name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug) || slug.replaceAll('-', ' ') }; const filtered = products.filter((item) => categorySlug(item) === slug);
  return <><Seo title={`${category.name} | Rashid Golo Nairobi`} description={`Shop ${category.name.toLowerCase()} in Nairobi, Kenya. Ask Rashid Golo Beauty Company for current product details and prices.`} path={`/categories/${slug}`}/><main className="page-main"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/products">Products</Link><span>/</span><b>{category.name}</b></div><div className="page-title-row"><div><span className="eyebrow">Shop category</span><h1>{category.name}</h1><p>Contact us for current selection, pricing and availability.</p></div></div><ProductGrid products={filtered}/></div></main></>;
}

function ServicesPage({ services }) {
  const rows = services.length ? services : [{ title: 'Wholesale and retail equipment supply', description: 'Equipment supply for wholesale and retail enquiries.' }, { title: 'Barbershop and salon setup', description: 'Ask about setting up your space.' }, { title: 'Countrywide delivery', description: 'Ask about delivery to your location.' }, { title: 'Lipa Mdogo Mdogo payment plan', description: '10% deposit, then KSh 300 per day. Ask us for full terms.' }];
  return <><Seo title="Services | Barber & Salon Equipment Supplier Nairobi" path="/services"/><main className="page-main"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Services</b></div><div className="page-title-row"><div><span className="eyebrow">Support for your setup</span><h1>Services</h1><p>Get in touch with our team to discuss equipment and service details.</p></div></div><div className="service-grid service-grid-page">{rows.map((service, i) => <article className="service-card" key={service._id || service.title}><span className="service-index">0{i + 1}</span><h3>{service.title}</h3><p>{service.description}</p><a href={WA_LINK(`Hello Rashid Golo, I would like to ask about ${service.title}.`)} target="_blank" rel="noreferrer" className="text-link">Ask us <ArrowRight size={15}/></a></article>)}</div></div></main></>;
}

function PaymentPage({ settings }) {
  return <><Seo title="Lipa Mdogo Mdogo | Rashid Golo Beauty Company" description="Ask about Lipa Mdogo Mdogo at Rashid Golo Beauty Company: 10% deposit, then KSh 300 per day. Ask us for full terms." path="/lipa-mdogo-mdogo"/><main className="payment-page"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Lipa Mdogo Mdogo</b></div><div className="payment-panel"><span className="eyebrow">Payment plan</span><h1>Lipa Mdogo Mdogo</h1><p>Ask our team about this payment plan for the equipment you are interested in.</p><div className="payment-numbers"><div><strong>{settings?.paymentPlan?.deposit || '10%'}</strong><span>deposit</span></div><b className="plus">+</b><div><strong>{settings?.paymentPlan?.dailyPayment || 'KSh 300 per day'}</strong><span>payment</span></div></div><p className="terms-note">{settings?.paymentPlan?.note || 'Ask us for full terms.'}</p><a className="button button-orange button-large" href={WA_LINK('Hello Rashid Golo, please share the full terms for Lipa Mdogo Mdogo.')} target="_blank" rel="noreferrer"><MessageCircle/> Ask us on WhatsApp</a><section className="payment-disclaimer"><h2>Lipa Mdogo Mdogo terms and conditions</h2><ul><li>The initial deposit is 10% of the agreed product price, followed by KSh 300 per day.</li><li>Confirm eligibility, total price, repayment duration and delivery charges before paying.</li><li>Ask for a written agreement and payment schedule. A deposit does not guarantee approval or immediate delivery.</li><li>Use only payment methods confirmed by our team and retain receipts.</li><li>Late payments, missed payments, cancellation, refunds and deposit treatment must be agreed in writing.</li><li>Confirm delivery, collection and release conditions before committing.</li><li>Contact our team promptly if you experience payment difficulties.</li></ul><p>These terms are a summary. Request the complete agreement before paying a deposit.</p><Link to="/terms-and-conditions">Read our general Terms and Conditions</Link></section></div></div></main></>;
}

function ContactPage({ settings }) {
  const [status, setStatus] = useState(''); const [submitting, setSubmitting] = useState(false);
  const phone = settings?.phone || '+254 208 264 705';
  const localPhone = settings?.localPhone || '0208 264 705';
  const email = settings?.email || 'rashidgolo44@gmail.com';
  const address = SHOWROOM_ADDRESS;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOWROOM_PIN)}&query_place_id=${SHOWROOM_PLACE_ID}`;
  const submit = async (event) => { event.preventDefault(); const form = event.currentTarget; if (!form.reportValidity() || submitting) return; const data = Object.fromEntries(new FormData(form)); if (data.website) return; setSubmitting(true); setStatus(''); try { await api('/enquiries', { method: 'POST', body: JSON.stringify(data) }); setStatus('Thank you. Your enquiry has been received. Our team will be in touch.'); form.reset(); } catch (error) { setStatus(error.message || 'Unable to send your enquiry. Please call or WhatsApp us.'); } finally { setSubmitting(false); } };
  return <><Seo title="Contact Rashid Golo | Moi Avenue Nairobi" description="Visit Rashid Golo Beauty Company on Moi Avenue, Nairobi. Call or email for barber and salon equipment enquiries." path="/contact"/><main className="page-main"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Contact</b></div><div className="page-title-row"><div><span className="eyebrow">Get in touch</span><h1>Visit us on Moi Avenue</h1><p>Ask about products, delivery, payment plans or setting up your space.</p></div></div><div className="contact-layout"><form className="contact-form" onSubmit={submit}><h2>Send an enquiry</h2><div className="form-grid"><label>Full name<input name="name" required maxLength="100" autoComplete="name" placeholder="Your name"/></label><label>Phone number<input name="phone" type="tel" required maxLength="30" autoComplete="tel" placeholder="Your phone number"/></label><label>Email address<input name="email" type="email" maxLength="150" autoComplete="email" placeholder="you@example.com"/></label><label>Product of interest<input name="product" maxLength="160" placeholder="Product or category"/></label><label className="span-two">Message<textarea name="message" required maxLength="2000" rows="5" placeholder="How can we help?"/></label><label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off"/></label></div><button disabled={submitting} className="button button-orange">{submitting ? 'Sending…' : 'Send enquiry'} <ArrowRight size={17}/></button><p className="form-status" role="status">{status}</p><small>Your enquiry is sent securely to our team.</small></form><aside className="contact-information"><div><span className="eyebrow">Rashid Golo Beauty Company</span><h2>Come say hello.</h2></div><p><b>Location</b><br/>{address}</p><p><b>Telephone</b><br/><a href={CALL_LINK()}>{localPhone}</a><br/><a href={CALL_LINK()}>{phone}</a></p><p><b>Email</b><br/><a href={`mailto:${email}`}>{email}</a></p><p><b>Opening hours</b><br/>{settings?.hours || 'Monday to Saturday, 8:00am to 6:00pm; Sunday: awaiting confirmation'}</p><div className="contact-links"><a className="button button-orange" href={CALL_LINK()}><Phone size={16}/> Call us</a><a className="button button-outline" href={WA_LINK()} target="_blank" rel="noreferrer"><MessageCircle size={16}/> WhatsApp</a></div><iframe title="Popman House on Nyakach Lane, Nairobi" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${SHOWROOM_PIN}&z=18&output=embed`}/><a className="text-link" href={directionsUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={15}/></a></aside></div></div></main></>;
}

function BookingPage() {
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || submitting) return;
    const body = Object.fromEntries(new FormData(form));
    if (body.website) return;
    setSubmitting(true);
    try {
      const response = await api('/bookings', { method: 'POST', body: JSON.stringify(body) });
      setStatus(response.message);
      form.reset();
    } catch (error) {
      setStatus(error.message || 'Unable to send your request. Please contact us by phone or WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };
  return <><Seo title="Request a Visit | Rashid Golo Beauty Company" description="Request a visit or consultation with Rashid Golo Beauty Company on Moi Avenue, Nairobi. Requests are not confirmed until our team responds." path="/booking"/><main className="page-main"><div className="container narrow"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Visit request</b></div><span className="eyebrow">Plan a visit</span><h1>Request a consultation</h1><p className="lead">Send a visit request and our team will contact you to confirm. A request is not a confirmed appointment.</p><form className="contact-form booking-form" onSubmit={submit}><div className="form-grid"><label>Full name<input name="name" required maxLength="100" autoComplete="name"/></label><label>Phone number<input name="phone" type="tel" required maxLength="30" autoComplete="tel"/></label><label>Email address<input name="email" type="email" maxLength="150" autoComplete="email"/></label><label>Requested date and time<input name="requestedDate" type="datetime-local" required/></label><label className="span-two">Message<textarea name="message" rows="4" maxLength="1000" placeholder="What would you like to discuss?"/></label><label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off"/></label></div><button className="button button-orange" disabled={submitting}>{submitting ? 'Sending request…' : 'Send visit request'} <ArrowRight size={16}/></button><p className="form-status" role="status">{status}</p></form></div></main></>;
}

function AboutPage() { return <><Seo title="About Rashid Golo Beauty Company | Nairobi" path="/about"/><main className="page-main"><div className="container narrow"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>About</b></div><span className="eyebrow">About the company</span><h1>Beauty equipment, wholesale and retail.</h1><p className="lead">Rashid Golo Beauty Company supplies barber, salon and spa equipment from Popman House, Nyakach Lane, Moi Avenue, Nairobi CBD.</p><p>Visit our shop or contact our team to ask about available equipment, shop setup, countrywide delivery and the Lipa Mdogo Mdogo payment plan.</p><Link className="button button-orange" to="/contact">Contact us <ArrowRight size={16}/></Link></div></main></>; }

function PolicyPage({ title, path, children }) { return <><Seo title={`${title} | Rashid Golo Beauty Company`} path={path}/><main className="page-main"><div className="container narrow"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>{title}</b></div><span className="eyebrow">Information</span><h1>{title}</h1>{children}</div></main></>; }
function NotFound() { return <main className="page-main"><div className="container narrow"><span className="eyebrow">Not found</span><h1>This page could not be found.</h1><Link to="/products" className="button button-orange">Browse products <ArrowRight size={16}/></Link></div></main>; }

function LoginPage() {
  const navigate = useNavigate(); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const login = async (event) => { event.preventDefault(); const form = event.currentTarget; setBusy(true); setError(''); try { const result = await api('/auth/login', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) }); if (!result.user?.role) throw new Error('Staff access could not be verified.'); navigate('/admin/dashboard', {replace:true}); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  return <main className="login-page"><Seo title="Staff login | Rashid Golo" path="/admin/login"/><form className="login-card" onSubmit={login}><Link className="brand" to="/"><span className="brand-logo brand-logo-placeholder" aria-label="Business logo not supplied">Logo</span><span>Rashid Golo<small>ADMINISTRATION</small></span></Link><h1>Staff sign in</h1><p>Sign in to manage products, website content and customer enquiries.</p><label>Email<input type="email" name="email" required autoComplete="username"/></label><label>Password<input type="password" name="password" required autoComplete="current-password"/></label>{error && <p className="error-message">{error}</p>}<button className="button button-orange" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button><Link to="/admin/forgot-password" className="text-link">Forgot password?</Link><Link to="/" className="text-link">Back to website</Link></form></main>;
}

function AdminTokenPage({ mode }) {
  const params = new URLSearchParams(window.location.search);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const isInvite = mode === 'invite';
  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data.password !== data.confirmPassword) { setStatus('Passwords do not match.'); return; }
    setBusy(true);
    try {
      const response = await api(isInvite ? '/auth/accept-invitation' : '/auth/reset-password', { method: 'POST', body: JSON.stringify({ token: params.get('token'), password: data.password }) });
      setStatus(response.message);
    } catch (error) { setStatus(error.message); }
    finally { setBusy(false); }
  };
  return <main className="login-page"><Seo title={`${isInvite ? 'Accept staff invitation' : 'Reset password'} | Rashid Golo`} path={isInvite ? '/admin/accept-invitation' : '/admin/reset-password'}/><form className="login-card" onSubmit={submit}><Link className="brand" to="/"><span className="brand-logo brand-logo-placeholder" aria-label="Business logo not supplied">Logo</span><span>Rashid Golo<small>ADMINISTRATION</small></span></Link><h1>{isInvite ? 'Set up your account' : 'Choose a new password'}</h1><p>Use a password with at least 14 characters.</p><label>New password<input type="password" name="password" required minLength="14" autoComplete="new-password"/></label><label>Confirm password<input type="password" name="confirmPassword" required minLength="14" autoComplete="new-password"/></label><p className="form-status" role="status">{status}</p><button className="button button-orange" disabled={busy}>{busy ? 'Saving…' : isInvite ? 'Accept invitation' : 'Reset password'}</button><Link to="/admin/login" className="text-link">Back to sign in</Link></form></main>;
}

function ForgotPasswordPage() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => { event.preventDefault(); setBusy(true); try { const form = event.currentTarget; const response = await api('/auth/forgot-password', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) }); setStatus(response.message); } catch (error) { setStatus(error.message); } finally { setBusy(false); } };
  return <main className="login-page"><Seo title="Forgot password | Rashid Golo" path="/admin/forgot-password"/><form className="login-card" onSubmit={submit}><Link className="brand" to="/"><span className="brand-logo brand-logo-placeholder" aria-label="Business logo not supplied">Logo</span><span>Rashid Golo<small>ADMINISTRATION</small></span></Link><h1>Reset your password</h1><p>If an active account exists, we will send a reset link.</p><label>Email<input type="email" name="email" required autoComplete="email"/></label><p className="form-status" role="status">{status}</p><button className="button button-orange" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button><Link to="/admin/login" className="text-link">Back to sign in</Link></form></main>;
}

const ADMIN_TABS = [ ['overview','Overview'], ['products','Products'], ['categories','Categories'], ['advertisements','Advertisements'], ['tickers','Ticker messages'], ['media','Media library'], ['services','Services'], ['orders','Quote orders'], ['enquiries','Enquiries'], ['bookings','Bookings'], ['payments','Payments'], ['users','Staff & roles'], ['audit-logs','Audit log'], ['settings','Website settings'] ];
function AdminPage() {
  const navigate = useNavigate(); const [me, setMe] = useState(null); const [tab, setTab] = useState('overview'); const [data, setData] = useState([]); const [counts, setCounts] = useState({}); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(true); const [categories, setCategories] = useState([]);
  const load = async (currentTab = tab) => { setBusy(true); setMessage(''); try { const user = await api('/auth/me'); setMe(user.user); const stats = await api('/admin/dashboard'); setCounts(stats.counts || {}); const path = { products: '/admin/products', categories: '/admin/categories', advertisements: '/admin/advertisements', tickers: '/admin/tickers', media: '/admin/media', services: '/admin/services', orders: '/admin/orders', enquiries: '/admin/enquiries', bookings: '/admin/bookings', payments: '/admin/payments', users: '/admin/users', 'audit-logs': '/admin/audit-logs', settings: '/admin/settings' }[currentTab]; if (path) { const result = await api(path); setData(currentTab === 'settings' ? [result.settings] : result.items || []); } else setData([]); if (currentTab === 'products') { const result = await api('/categories'); setCategories(result.items || []); } } catch (error) { if (error.status === 401) navigate('/admin/login', {replace:true}); else setMessage(error.message); } finally { setBusy(false); } };
  useEffect(() => { load(tab); }, [tab]);
  const logout = async () => { try { await api('/auth/logout', { method: 'POST' }); } finally { navigate('/admin/login'); } };
  const has = (permission) => me?.role === 'super-admin' || me?.permissions?.includes(permission) || me?.permissions?.includes('*');
  const save = async (event) => { event.preventDefault(); const form = event.currentTarget; const formData = new FormData(form); const body = Object.fromEntries(formData); for (const name of ['priceOnRequest','featured','published','enabled']) { const input = form.elements.namedItem(name); if (input?.type === 'checkbox') body[name] = input.checked; } try { for (const key of ['images','specifications']) if (body[key]) body[key] = JSON.parse(body[key]); } catch { setMessage('Invalid product JSON.'); return; } if (body.keyFeatures) body.keyFeatures = body.keyFeatures.split(/\r?\n/).map(x=>x.trim()).filter(Boolean); const id = body._id; delete body._id; const endpoint = { products: '/admin/products', categories: '/admin/categories', advertisements: '/admin/advertisements', tickers: '/admin/tickers', services: '/admin/services' }[tab]; if (!endpoint) return; try { await api(id ? `${endpoint}/${id}` : endpoint, { method: id ? 'PATCH' : 'POST', body: JSON.stringify(body) }); setMessage('Saved.'); load(tab); } catch (error) { setMessage(error.message); } };
  const remove = async (endpoint, id) => { if (!window.confirm('Delete this item? This action may not be reversible.')) return; try { await api(`${endpoint}/${id}`, { method: 'DELETE' }); setMessage('Item deleted.'); load(tab); } catch (error) { setMessage(error.message); } };
  const permissionByTab = { products: 'products.view', categories: 'categories.manage', advertisements: 'ads.view', tickers: 'ads.view', media: 'media.manage', orders: 'orders.view', enquiries: 'enquiries.view', bookings: 'bookings.manage', payments: 'payments.view', users: 'users.manage', 'audit-logs': 'users.manage', settings: 'settings.manage', services: 'settings.manage' };
  const permittedTabs = ADMIN_TABS.filter(([id]) => id === 'overview' || has(permissionByTab[id] || 'reports.view'));
  if (!me) return <main className="login-page"><section className="login-card"><p role="status">{message || 'Verifying staff access…'}</p>{message && <><button className="button button-orange" onClick={()=>load(tab)}>Try again</button><Link to="/admin/login">Back to staff sign in</Link></>}</section></main>;
  return <main className="admin-shell"><Seo title="Administration | Rashid Golo" path="/admin/dashboard"/><aside className="admin-sidebar"><Link className="brand" to="/"><span className="brand-logo brand-logo-placeholder" aria-label="Business logo not supplied">Logo</span><span>Rashid Golo<small>ADMIN</small></span></Link><div className="admin-user"><span>{me?.name?.slice(0,1) || 'R'}</span><div><b>{me?.name || 'Staff'}</b><small>{me?.role || 'Loading account'}</small></div></div><nav>{permittedTabs.map(([id, label]) => <button className={tab === id ? 'active' : ''} key={id} onClick={() => setTab(id)}>{label}</button>)}</nav><button className="admin-logout" onClick={logout}>Sign out</button></aside><section className="admin-main"><header className="admin-topbar"><div><span className="eyebrow">Management workspace</span><h1>{ADMIN_TABS.find(([id]) => id === tab)?.[1]}</h1></div><Link className="button button-outline" to="/" target="_blank">View website <ArrowUpRight size={15}/></Link></header>{message && <div className="admin-message">{message}</div>}{busy ? <div className="admin-loading">Loading administration data…</div> : tab === 'overview' ? <div className="admin-content"><div className="stats-grid">{[['Products', counts.products || 0], ['Active products', counts.activeProducts || 0], ['Featured', counts.featured || 0], ['New enquiries', counts.newEnquiries || 0], ['Enquiries', counts.enquiries || 0], ['Quote orders', counts.orders || 0], ['Booking requests', counts.bookings || 0], ['Active ads', counts.ads || 0], ['WhatsApp clicks', counts.whatsappClicks || 0], ['Call clicks', counts.callClicks || 0], ['Payment records', counts.payments || 0], ['Tracked events · 30 days', counts.events30d || 0]].map(([label, value]) => <div className="stat-card" key={label}><span>{label}</span><b>{value}</b></div>)}</div><div className="admin-panel"><h2>Recent enquiries</h2><DataTable items={counts.recentEnquiries || []} fields={['name', 'phone', 'product', 'status']} empty="No enquiries yet." /></div><p className="admin-disclaimer">Activity metrics count tracked website events. They are not confirmed sales.</p></div> : <AdminEditor tab={tab} items={data} categories={categories} save={save} remove={remove} has={has} />}</section></main>;
}

function DataTable({ items, fields, empty }) { if (!items.length) return <p className="empty-admin">{empty}</p>; return <div className="table-scroll"><table><thead><tr>{fields.map((field) => <th key={field}>{field.replace(/[A-Z]/g, (letter) => ` ${letter}`).replace(/^./, (letter) => letter.toUpperCase())}</th>)}</tr></thead><tbody>{items.map((item) => <tr key={item._id}>{fields.map((field) => <td key={field}>{typeof item[field] === 'object' ? item[field]?.name || '' : String(item[field] ?? '—')}</td>)}</tr>)}</tbody></table></div>; }

const INVITABLE_PERMISSIONS = ['products.view','products.create','products.edit','products.delete','categories.manage','media.manage','ads.view','ads.create','ads.edit','ads.delete','enquiries.view','enquiries.manage','bookings.manage','orders.view','orders.manage','payments.view','payments.manage','settings.manage','users.manage','reports.view'];

function StaffManager({ items, has }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const invite = async (event) => { event.preventDefault(); const form = event.currentTarget; const formData = new FormData(form); const body = { name: formData.get('name'), email: formData.get('email'), role: formData.get('role'), permissions: formData.getAll('permissions') }; setBusy(true); try { const response = await api('/admin/users/invitations', { method: 'POST', body: JSON.stringify(body) }); setMessage(response.message); form.reset(); } catch (error) { setMessage(error.message); } finally { setBusy(false); } };
  const isSuperAdmin = has('users.manage') && has('*');
  return <div className="admin-content"><div className="admin-panel"><h2>Administrator accounts</h2><DataTable items={items} fields={['name','email','role','active','lastLoginAt']} empty="No staff accounts yet."/></div>{isSuperAdmin && <div className="admin-panel invite-panel"><h2>Invite a staff member</h2><p className="admin-disclaimer">Invitation links expire after 48 hours. Only a Super Administrator can send invites and grant custom permissions.</p><form className="admin-form" onSubmit={invite}><label>Full name<input name="name" required maxLength="100"/></label><label>Email address<input name="email" type="email" required maxLength="150"/></label><label>Base role<select name="role"><option value="administrator">Administrator (custom permissions)</option><option value="product-manager">Product manager</option><option value="marketing-manager">Marketing manager</option><option value="enquiry-manager">Enquiry and booking manager</option></select></label><fieldset className="permission-picker"><legend>Additional permissions</legend>{INVITABLE_PERMISSIONS.map((permission) => <label key={permission}><input type="checkbox" name="permissions" value={permission}/>{permission}</label>)}</fieldset><button className="button button-orange" disabled={busy}>{busy ? 'Sending invitation…' : 'Send invitation'}</button><p className="form-status" role="status">{message}</p></form></div>}</div>;
}

function MediaManager({ items }) {
  const [media, setMedia] = useState(items);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => setMedia(items), [items]);
  const upload = async (event) => { event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); setBusy(true); try { const result = await api('/admin/media', { method: 'POST', body: data }); setMedia((current) => [...result.items, ...current]); setMessage('Images uploaded and optimised.'); form.reset(); } catch (error) { setMessage(error.message); } finally { setBusy(false); } };
  const remove = async (item) => { if (!window.confirm('Delete this media asset?')) return; try { await api(`/admin/media/${item._id}`, { method: 'DELETE' }); setMedia((current) => current.filter((asset) => asset._id !== item._id)); setMessage('Media deleted.'); } catch (error) { setMessage(error.message); } };
  return <div className="admin-content"><div className="admin-panel"><h2>Upload images</h2><p className="admin-disclaimer">JPG, PNG, WebP or AVIF. Maximum 6 MB per image, up to 8 files. Cloudinary must be configured.</p><form className="admin-form" onSubmit={upload}><label>Images<input type="file" name="images" accept="image/jpeg,image/png,image/webp,image/avif" multiple required/></label><label>Alternative text<input name="alt" maxLength="200" placeholder="Describe the image for accessibility"/></label><button className="button button-orange" disabled={busy}>{busy ? 'Uploading…' : 'Upload images'}</button><p className="form-status" role="status">{message}</p></form></div><div className="media-grid">{media.map((item) => <article className="media-card" key={item._id}><img src={item.url} alt={item.alt || ''} loading="lazy"/><div><b>{item.alt || 'No alt text yet'}</b><small>{Math.ceil((item.bytes || 0) / 1024)} KB · {item.mimeType}</small><button className="delete-button" onClick={() => remove(item)}>Delete media</button></div></article>)}{!media.length && <p className="empty-admin">No media uploaded yet.</p>}</div></div>;
}

function RequestManager({ tab, items }) {
  const [rows, setRows] = useState(items);
  const [message, setMessage] = useState('');
  useEffect(() => setRows(items), [items]);
  const statuses = tab === 'enquiries' ? ['new','contacted','resolved','archived'] : ['new','confirmed','declined','rescheduled','completed'];
  const update = async (id, body) => { try { const result = await api(`/admin/${tab}/${id}`, { method: 'PATCH', body: JSON.stringify(body) }); setRows((current) => current.map((item) => item._id === id ? { ...item, ...(result.item || body) } : item)); setMessage('Record updated.'); } catch (error) { setMessage(error.message); } };
  return <div className="admin-content"><div className="admin-panel"><h2>{tab === 'enquiries' ? 'Customer enquiries' : 'Booking requests'}</h2>{message && <p className="admin-disclaimer">{message}</p>}{!rows.length ? <p className="empty-admin">No {tab} yet.</p> : <div className="table-scroll"><table><thead><tr>{(tab === 'enquiries' ? ['Name','Phone','Email','Product','Message','Status','Internal note'] : ['Name','Phone','Requested date','Message','Status','Internal note']).map((x)=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map((item)=><tr key={item._id}><td>{item.name}</td><td><a href={`tel:${item.phone}`}>{item.phone}</a></td>{tab === 'enquiries' && <><td>{item.email || '—'}</td><td>{item.product || '—'}</td></>}<td className="message-cell">{item.message || '—'}</td><td><select value={item.status} onChange={(event)=>update(item._id,{status:event.target.value})}>{statuses.map((status)=><option key={status}>{status}</option>)}</select></td><td><input key={`${item._id}-${item.internalNotes || ''}`} defaultValue={item.internalNotes || ''} placeholder="Internal note" onBlur={(event)=>event.target.value !== (item.internalNotes || '') && update(item._id,{internalNotes:event.target.value})}/></td></tr>)}</tbody></table></div>}</div></div>;
}

function OrderManager({ items }) {
  const [rows, setRows] = useState(items);
  const [message, setMessage] = useState('');
  useEffect(() => setRows(items), [items]);
  const update = async (id, body) => {
    try {
      const response = await api(`/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
      setRows((current) => current.map((order) => order._id === id ? { ...order, ...response.item } : order));
      setMessage('Quote order updated.');
    } catch (error) { setMessage(error.message); }
  };
  return <div className="admin-content"><div className="admin-panel"><h2>Customer quote orders</h2><p className="admin-disclaimer">These are quote requests, not paid or confirmed orders. Confirm prices and availability with each customer.</p>{message && <p className="admin-disclaimer">{message}</p>}{!rows.length ? <p className="empty-admin">No quote orders yet.</p> : <div className="order-list">{rows.map((order) => <article className="order-card" key={order._id}><header><div><b>{order.reference}</b><span>{new Date(order.createdAt).toLocaleString()}</span></div><select value={order.status} onChange={(event) => update(order._id, { status: event.target.value })}>{['new','contacted','quoted','confirmed','completed','cancelled','archived'].map((status) => <option key={status}>{status}</option>)}</select></header><p><strong>{order.customerName}</strong> · <a href={`tel:${order.phone}`}>{order.phone}</a>{order.email && <> · <a href={`mailto:${order.email}`}>{order.email}</a></>}</p><ul>{order.items.map((item) => <li key={item.slug}>{item.quantity} × {item.name} — {item.priceOnRequest || item.unitPrice == null ? 'Price on request' : `KSh ${Number(item.unitPrice).toLocaleString('en-KE')}`}</li>)}</ul>{order.customerNote && <p>Customer note: {order.customerNote}</p>}<label className="order-note">Internal note<textarea key={`${order._id}-${order.internalNotes || ''}`} defaultValue={order.internalNotes || ''} rows="2" onBlur={(event) => event.target.value !== (order.internalNotes || '') && update(order._id, { internalNotes: event.target.value })}/></label></article>)}</div>}</div></div>;
}

function AdminEditor({ tab, items, categories, save, remove, has }) {
  const [selected, setSelected] = useState(null);
  const [productCategory, setProductCategory] = useState('');
  const [productBrand, setProductBrand] = useState('');
  const [raw, setRaw] = useState('');
  useEffect(() => { setSelected(null); setRaw(items[0] && tab === 'settings' ? JSON.stringify(items[0], null, 2) : ''); }, [tab, items]);
  const endpoint = { products: '/admin/products', categories: '/admin/categories', advertisements: '/admin/advertisements', tickers: '/admin/tickers', services: '/admin/services', enquiries: '/admin/enquiries', bookings: '/admin/bookings', settings: '/admin/settings' }[tab];
  const names = { products: 'Product', categories: 'Category', advertisements: 'Advertisement', tickers: 'Ticker message', services: 'Service' };
  if (tab === 'enquiries' || tab === 'bookings') return <RequestManager tab={tab} items={items}/>;
  if (tab === 'orders') return <OrderManager items={items}/>;
  if (tab === 'media') return <MediaManager items={items}/>;
  if (tab === 'users') return <StaffManager items={items} has={has}/>;
  if (tab === 'audit-logs') return <div className="admin-content"><div className="admin-panel"><h2>Administrator activity</h2><DataTable items={items} fields={['actor','action','resource','resourceId','ip','createdAt']} empty="No audit records."/></div></div>;
  if (tab === 'payments') return <div className="admin-content"><div className="admin-panel"><h2>Payment records</h2><p className="admin-disclaimer">No payment provider has been selected or configured. Online checkout and payment confirmation remain disabled; the public payment plan is enquiry-only.</p><DataTable items={items} fields={['reference','provider','amount','currency','status','providerReference','createdAt']} empty="No payment records."/></div></div>;
  if (tab === 'settings') return <div className="admin-content"><div className="admin-panel"><h2>Edit public website settings</h2><p className="admin-disclaimer">Business contact, homepage content, section visibility/order, payment plan, logo, and colours are saved here. Keep payment secrets in server environment variables only.</p><form className="admin-form settings-form" onSubmit={async (event) => { event.preventDefault(); try { const response = await api('/admin/settings', { method: 'PATCH', body: raw }); setRaw(JSON.stringify(response.settings, null, 2)); window.alert('Settings saved. The public website will use the new values on its next refresh.'); } catch (error) { window.alert(error.message); } }}><textarea value={raw} onChange={(e) => setRaw(e.target.value)} rows="24" aria-label="Website settings JSON" required/><button type="submit" className="button button-orange">Save website settings</button></form></div></div>;
  const canCreate = tab === 'products' ? has('products.create') : tab === 'advertisements' || tab === 'tickers' ? has('ads.create') : tab === 'categories' ? has('categories.manage') : has('settings.manage');
  const canDelete = tab === 'products' ? has('products.delete') : tab === 'advertisements' || tab === 'tickers' ? has('ads.delete') : has('categories.manage');
  const form = (item = {}) => {
    const fields = tab === 'products' ? [['code','Product code','text'],['name','Product name','text'],['slug','URL slug','text'],['category','Category','select'],['brand','Brand','text'],['keyFeatures','Key features (one per line)','textarea'],['shortDescription','Short description','text'],['description','Description','textarea'],['specifications','Specifications JSON','json'],['images','Image URLs JSON','json'],['price','Selling price KSh','number'],['originalPrice','Original price KSh (optional)','number'],['priceOnRequest','Price on request','checkbox'],['availability','Availability','availability'],['status','Status','product-status'],['featured','Featured','checkbox'],['seoTitle','SEO title','text'],['seoDescription','SEO description','text']]
      : tab === 'categories' ? [['name','Category name','text'],['slug','URL slug','text'],['description','Description','text'],['published','Published','checkbox']]
      : tab === 'advertisements' ? [['title','Title','text'],['description','Subtitle','text'],['desktopImage','Desktop image URL','text'],['mobileImage','Mobile image URL','text'],['buttonText','Button text','text'],['destinationUrl','Destination URL','text'],['placement','Placement','placement'],['priority','Priority','number'],['status','Status','ad-status'],['startsAt','Start date/time','datetime-local'],['endsAt','End date/time','datetime-local']]
      : tab === 'tickers' ? [['text','Message','text'],['url','Destination URL (optional)','text'],['enabled','Enabled','checkbox'],['startsAt','Start date/time','datetime-local'],['endsAt','End date/time','datetime-local'],['backgroundColor','Brand background','ticker-color'],['textColor','Brand text color','ticker-color'],['speedSeconds','Scroll duration seconds','number'],['sortOrder','Display order','number']]
      : [['title','Service title','text'],['description','Description','textarea'],['published','Published','checkbox'],['sortOrder','Display order','number']];
    const val = (key) => item[key] ?? (key === 'priceOnRequest' ? true : key === 'status' ? 'draft' : key === 'placement' ? 'home-hero' : '');
    const renderField = ([key, label, type]) => {
      let control;
      if (type === 'checkbox') {
        control = <input type="checkbox" name={key} defaultChecked={Boolean(val(key))} value="true" />;
      } else if (type === 'textarea' || type === 'json') {
        const rawValue = key === 'keyFeatures' && Array.isArray(val(key)) ? val(key).join('\n') : val(key);
        const value = type === 'json' && typeof rawValue !== 'string' ? JSON.stringify(rawValue || (key === 'images' ? [] : {}), null, 2) : rawValue;
        control = <textarea name={key} defaultValue={value} rows={type === 'json' ? '7' : '4'} placeholder={type === 'json' ? (key === 'images' ? '[{"url":"https://...","alt":"...","isPrimary":true}]' : '{"key":"verified value"}') : ''} />;
      } else if (type === 'select') {
        const selectedCategory = typeof val(key) === 'object' ? val(key)?._id : val(key);
        control = <select name={key} defaultValue={selectedCategory} required><option value="">Select category</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select>;
      } else if (type === 'availability' || type === 'product-status' || type === 'ad-status' || type === 'placement') {
        const choices = {
          availability: ['unknown', 'available', 'unavailable'],
          'product-status': ['draft', 'published', 'archived'],
          'ad-status': ['draft', 'scheduled', 'active', 'inactive'],
          placement: ['home-hero', 'below-hero', 'catalogue', 'services', 'footer']
        }[type];
        control = <select name={key} defaultValue={val(key)} required>{choices.map((choice) => <option key={choice} value={choice}>{choice}</option>)}</select>;
      } else if (type === 'ticker-color') {
        const colors = ['#121212','#1E1E1E','#D4AF37','#F97316','#F5F5F5','#B0B0B0','#221f17'];
        control = <select name={key} defaultValue={val(key) || (key === 'backgroundColor' ? '#221f17' : '#D4AF37')}>{colors.map((color) => <option key={color} value={color}>{color}</option>)}</select>;
      } else {
        const value = type === 'datetime-local' && val(key) ? new Date(val(key)).toISOString().slice(0, 16) : val(key);
        control = <input type={type} name={key} defaultValue={value} />;
      }
      if (type === 'datetime-local' && val(key)) control = <input type={type} name={key} defaultValue={new Date(val(key)).toISOString().slice(0,16)} />;
      return <label key={key}>{label}{control}</label>;
    };
    return <form className="admin-form" key={item._id || 'new'} onSubmit={save}><input type="hidden" name="_id" value={item._id || ''}/>{fields.map(renderField)}<button className="button button-orange">Save {names[tab]}</button></form>;
  };
  return <div className="admin-content"><>{tab === 'products' && <><div className="admin-panel admin-form"><label>Filter category<select value={productCategory} onChange={e=>{setProductCategory(e.target.value);setProductBrand('');}}><option value="">All categories</option>{categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select></label><label>Filter brand<select value={productBrand} onChange={e=>setProductBrand(e.target.value)}><option value="">All brands</option>{[...new Set(items.filter(p=>!productCategory||(p.category?._id||p.category)===productCategory).map(p=>p.brand).filter(Boolean))].sort().map(b=><option key={b}>{b}</option>)}</select></label></div>{canCreate && <ProductSheetImport categories={categories} api={api}/>}</>}<div className="admin-content"><div className="admin-toolbar"><p>{items.length} records · changes publish to the connected website</p>{canCreate && <button className="button button-orange" onClick={() => setSelected({})}>Add {names[tab]}</button>}</div><div className="admin-manage-grid"><div className="admin-panel record-list"><h2>{names[tab]} list</h2>{items.filter(item=>tab!=='products'||((!productCategory||(item.category?._id||item.category)===productCategory)&&(!productBrand||item.brand===productBrand))).map((item) => <div className="record-row" key={item._id}><button onClick={() => { setSelected(item); setRaw(''); }}>{item.name || item.title || item.text || item.businessName || 'Untitled'}{item.brand && <small>{item.brand}</small>}<small>{item.status || (item.published ? 'Published' : 'Draft')}</small></button>{canDelete && item._id && <button className="delete-button" onClick={() => remove(endpoint,item._id)} aria-label={`Delete ${item.name || item.title || 'item'}`}>Delete</button>}</div>)}{!items.length && <p className="empty-admin">No records yet.</p>}</div><div className="admin-panel"><h2>{selected ? `Edit ${names[tab]}` : `Select or add ${names[tab]}`}</h2>{selected ? form(selected) : <p className="empty-admin">Choose an item from the list, or add a new one.</p>}</div></div></div></>;
}

export default function App({ initialData = {} }) {
  const location = useLocation(); const [products, setProducts] = useState(initialData.products || []); const [categories, setCategories] = useState(initialData.categories || []); const [services, setServices] = useState(initialData.services || []); const [ads, setAds] = useState(initialData.ads || []); const [ticker, setTicker] = useState(initialData.ticker || []); const [settings, setSettings] = useState(initialData.settings || null); const [loading, setLoading] = useState(!initialData.products?.length);
  const [cartItems, setCartItems] = useState([]); const [storeError,setStoreError]=useState('');
  const [cartLoaded, setCartLoaded] = useState(false);
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem('rashid-golo-quote-cart') || '[]'); if (Array.isArray(saved)) setCartItems(saved.filter((item) => item && typeof item.slug === 'string' && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 100)); } catch { setCartItems([]); } finally { setCartLoaded(true); } }, []);
  useEffect(() => { if (cartLoaded) { try { localStorage.setItem('rashid-golo-quote-cart', JSON.stringify(cartItems)); } catch { /* Continue without persistence when browser storage is unavailable. */ } } }, [cartItems, cartLoaded]);
  const addItem = (product) => {
    if (!product?.slug || product.availability === 'unavailable') return;
    setCartItems((current) => {
      const existing = current.find((item) => item.slug === product.slug);
      if (existing) return current.map((item) => item.slug === product.slug ? { ...item, quantity: Math.min(100, item.quantity + 1) } : item);
      return [...current, { slug: product.slug, name: product.name, category: categoryName(product), quantity: 1, price: product.price ?? null, priceOnRequest: product.priceOnRequest !== false || product.price == null, image: (product.images?.find((image) => image.isPrimary) || product.images?.[0])?.url || '' }];
    });
  };
  const setQuantity = (slug, quantity) => setCartItems((current) => current.map((item) => item.slug === slug ? { ...item, quantity: Math.max(1, Math.min(100, Number(quantity) || 1)) } : item));
  const removeItem = (slug) => setCartItems((current) => current.filter((item) => item.slug !== slug));
  const clearCart = () => setCartItems([]);
  const cart = { items: cartItems, addItem, setQuantity, removeItem, clearCart };
  useEffect(() => { let alive = true; const fetchAll = async () => { try { const results = await Promise.allSettled([api('/products?limit=100'),api('/categories'),api('/services'),api('/advertisements'),api('/tickers'),api('/settings')]); const [p,c,s,a,t,w]=results.map(r=>r.status==='fulfilled'?r.value:{}); if (!alive) return; setStoreError(results[0].status==='rejected'?'We could not load the catalogue. Please try again.':''); setProducts(p.items || []); setCategories(c.items || []); setServices(s.items || []); setAds(a.items || []); setTicker(t.items || []); setSettings(w.settings || null); if (w.settings?.whatsapp) currentWhatsApp = String(w.settings.whatsapp).replace(/\D/g, ''); if (w.settings?.phone) currentPhone = String(w.settings.phone).replace(/[^+\d]/g, ''); } catch { if (alive) { setStoreError('We could not load the catalogue. Please try again.'); setProducts([]); setCategories([]); } } finally { if (alive) setLoading(false); } }; fetchAll(); return () => { alive = false; }; }, []);
  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return;
    track('page-view', location.pathname);
    const trackClick = (event) => {
      const link = event.target.closest('a[href]');
      if (!link) return;
      if (link.href.startsWith('https://wa.me/')) track('whatsapp-click', location.pathname);
      if (link.href.startsWith('tel:')) track('call-click', location.pathname);
      if (link.dataset.trackTicker) track('ticker-click', location.pathname);
    };
    document.addEventListener('click', trackClick, true);
    return () => document.removeEventListener('click', trackClick, true);
  }, [location.pathname]);
  useEffect(() => { document.documentElement.scrollTo({ top: 0, behavior: 'auto' }); }, [location.pathname]);
  const storeLd = { '@context': 'https://schema.org', '@type': 'Store', name: settings?.businessName || 'Rashid Golo Beauty Company', description: 'Barber, salon and spa equipment supplier in Nairobi, Kenya.', telephone: settings?.phone || '+254 208 264 705', email: settings?.email || 'rashidgolo44@gmail.com', image: settings?.logoUrl || undefined, address: { '@type': 'PostalAddress', streetAddress: SHOWROOM_ADDRESS, addressLocality: 'Nairobi', addressRegion: 'Nairobi County', addressCountry: 'KE' }, areaServed: { '@type': 'Country', name: 'Kenya' }, openingHours: 'Mo-Sa 08:00-18:00' };
  const theme = settings?.theme || {};
  const themeStyle = Object.fromEntries(['background','surface','gold','orange','text','muted'].filter((key) => /^#[0-9a-fA-F]{6}$/.test(theme[key] || '')).map((key) => [`--${key === 'background' ? 'bg' : key}`, theme[key]]));
  if (location.pathname.startsWith('/admin/')) return <Routes><Route path="/admin/login" element={<CustomerPage mode="login"/>}/><Route path="/admin/forgot-password" element={<ForgotPasswordPage/>}/><Route path="/admin/accept-invitation" element={<AdminTokenPage mode="invite"/>}/><Route path="/admin/reset-password" element={<AdminTokenPage mode="reset"/>}/><Route path="/admin/*" element={<AdminPage/>}/></Routes>;
  return <CartContext.Provider value={cart}><><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeLd) }}/><div className="public-site" style={themeStyle}><Header ticker={ticker} settings={settings} categories={categories}/>{storeError && <div role="alert" className="container customer-error">{storeError} <button type="button" onClick={()=>window.location.reload()}>Retry</button></div>}<Routes><Route path="/" element={<HomePage products={products} categories={categories} services={services} ads={ads} settings={settings} loading={loading}/>}/><Route path="/products" element={<CatalogPage products={products} categories={categories} loading={loading}/>}/><Route path="/products/:slug" element={<ProductPage products={products} loading={loading}/>}/><Route path="/categories/:slug" element={<CategoryPage products={products} categories={categories}/>}/><Route path="/cart" element={<CartPage cart={cart}/>}/><Route path="/login" element={<CustomerPage mode="login"/>}/><Route path="/staff/continue" element={<StaffContinuePage/>}/><Route path="/register" element={<CustomerPage mode="register"/>}/><Route path="/account" element={<CustomerPage/>}/><Route path="/services" element={<ServicesPage services={services}/>}/><Route path="/lipa-mdogo-mdogo" element={<PaymentPage settings={settings}/>}/><Route path="/contact" element={<ContactPage settings={settings}/>}/><Route path="/booking" element={<BookingPage/>}/><Route path="/about" element={<AboutPage/>}/><Route path="/privacy-policy" element={<PolicyPage title="Privacy policy" path="/privacy-policy"><p>Rashid Golo Beauty Company respects your privacy. This policy explains how information is handled when you browse our website, enquire about products, request a quote, register an account, or communicate with our team. It should be read alongside our Terms and Conditions. If you have questions about this policy or the use of your personal information, contact us at rashidgolo44@gmail.com or visit Popman House, Nyakach Lane, Moi Avenue, Nairobi CBD. We aim to handle personal information responsibly and in accordance with applicable Kenyan data protection requirements.</p><h2>Information we collect
We may receive your name, telephone number, email address, delivery details, product interests and messages when you contact us or submit a form. If you register an account, we may process the information needed to maintain it and help you manage enquiries. We may also receive basic technical information, such as browser details, device information and website usage data, through ordinary website operation. Please avoid sending sensitive personal information through general enquiry forms unless it is necessary and we have explained why it is needed.</h2><h2>How we use information
We use information to respond to enquiries, prepare quotations, confirm product availability, arrange delivery, manage accounts, provide customer support and improve our website. We may use it to investigate suspected misuse, protect our business and customers, and meet legal obligations. We do not use an enquiry or quotation as permission to send unrelated promotional messages. You can ask us to stop marketing communications at any time.</h2><h2>Sharing and third-party services
We may share relevant information with delivery providers, technical service providers or other parties where necessary to fulfil your request, operate our website or comply with the law. These parties should only receive information reasonably necessary for their role. Our website may link to WhatsApp and Google Maps. Their services are governed by their own privacy policies, which we encourage you to review before using them.</h2><h2>Storage and security
We take reasonable steps to protect information against unauthorised access, loss or misuse. No online system can guarantee absolute security. Please keep your account credentials confidential and contact us if you suspect unauthorised access. We retain information only for as long as reasonably necessary for the purpose it was collected, or where retention is required by law.</h2><h2>Your choices and rights
You may contact us to ask about access to, correction of, or deletion of your personal information, or to raise a concern about how it is handled. We may need to verify your identity before acting on a request. Some information may need to be retained for legitimate or legal reasons. If you believe your concern has not been resolved, you may contact the Office of the Data Protection Commissioner in Kenya.</h2><h2>Changes and contact
We may update this policy as our services or legal requirements change. The latest version will be available on this website. For privacy questions, email rashidgolo44@gmail.com or contact our team through the Contact page.</h2></PolicyPage>}/><Route path="/terms-and-conditions" element={<PolicyPage title="Terms and conditions" path="/terms-and-conditions"><p>These Terms and Conditions govern your use of the Rashid Golo Beauty Company website and your enquiries about products and services. By using this website, you agree to use it lawfully and provide accurate information when contacting us. If you do not agree, please do not use the website. These terms should be read together with our Privacy Policy and any written quotation or agreement we provide. Nothing in these terms is intended to limit rights that cannot lawfully be excluded.</p><h2>Products, prices and availability
We supply barber, salon and spa equipment for wholesale and retail customers. Product images, descriptions, specifications and prices are provided for general information and may change. We make reasonable efforts to keep information accurate, but stock availability and final prices must be confirmed with our team. Where a product is marked price on request, contact us for a current quotation. A displayed item or quotation is not a guarantee of stock or an automatic acceptance of an order.</h2><h2>Enquiries, quotations and orders
Adding an item to the cart or sending an enquiry creates a request for information, not a confirmed purchase. Our team will confirm relevant details, including price, quantity, availability and delivery arrangements, before proceeding. A quotation may have a limited validity period. Please check the confirmed details and notify us promptly if anything is incorrect. We may decline or cancel a request where information is inaccurate, stock is unavailable or we cannot fulfil the order.</h2><h2>Payment and Lipa Mdogo Mdogo
Payment arrangements must be confirmed with our team. The Lipa Mdogo Mdogo plan is advertised with a 10% initial deposit and KSh 300 daily payments. Eligibility, payment duration, delivery or collection, late-payment arrangements, cancellation and refund conditions must be agreed in writing before you commit. The advertised amounts do not create an automatic credit approval or guarantee a particular repayment period. Ask for the full agreement before paying a deposit. Retain your receipts and contact us promptly if you experience payment difficulties.</h2><h2>Delivery, collection and product concerns
Delivery charges and timelines depend on the destination and product. Our team will confirm arrangements before dispatch. Inspect items on receipt and notify us promptly of any damage, defect or discrepancy, providing photographs where appropriate. Returns, exchanges and refunds are subject to the applicable law and the agreed purchase terms. Do not return equipment without contacting us first so that we can explain the appropriate process.</h2><h2>Website use and responsibility
You must not misuse the website, interfere with its operation, submit false information or attempt unauthorised access. Website content and branding belong to Rashid Golo Beauty Company or their respective owners. We are not responsible for third-party services beyond our reasonable control. Nothing here excludes liability that cannot lawfully be excluded.</h2><h2>Contact and updates
We may update these terms when our services change. For questions, contact rashidgolo44@gmail.com or visit Popman House, Nyakach Lane, Moi Avenue, Nairobi CBD.</h2></PolicyPage>}/><Route path="/booking-policy" element={<PolicyPage title="Booking policy" path="/booking-policy"><p>Any booking request is an enquiry only and is not a confirmed appointment until our team confirms it directly.</p></PolicyPage>}/><Route path="*" element={<NotFound/>}/></Routes><Footer settings={settings}/><FloatingActions/></div></></CartContext.Provider>;
}
