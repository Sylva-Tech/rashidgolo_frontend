import { productPricing } from './lib/productPricing.js';
import Turnstile from './Turnstile.jsx';
import { createContext, useContext, useEffect, useMemo, useRef, useState, useId } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router';
import { UserRound, ArrowRight, ArrowUpRight, BadgeCheck, CreditCard, Facebook, Instagram, Smartphone, Twitter, Wallet, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Menu, MessageCircle, Minus, MapPin, Phone, Plus, RefreshCw, Search, Scissors, ShieldCheck, ShoppingCart, Trash2, Truck, X } from 'lucide-react';
import { api, track } from './lib/api.js';
import { Seo } from './Seo.jsx';
import CartPage from './CartPage.jsx';
import Golo from './Golo.jsx';
import CustomerPage from './CustomerPage.jsx';
import './storefront.css';

const RASHID_LOGO = 'https://res.cloudinary.com/wqun27do/image/upload/v1798523930/WhatsApp_Image_2026-12-28_at_22.36.17.jpg';
const WA = String(import.meta.env.VITE_WHATSAPP_NUMBER || '+254102219894').replace(/\D/g, '');
let currentWhatsApp = WA;
let currentPhone = '+254208264705';
const PLACEHOLDER_CATEGORIES = [
  'Barber chairs and jumbo seats', 'Salon styling chairs', 'Shampoo and backwash units', 'LED mirrors', 'Hood dryers', 'Massage beds and pedicure chairs', 'Clippers, guards and barber accessories'
];
const SHOWROOM_ADDRESS = 'Popman House, Nyakach Lane, Moi Avenue, Nairobi CBD';
const SHOWROOM_PIN = '-1.281192,36.8219642';
const SHOWROOM_PLACE_ID = 'ChIJu8vjdiMRLxgROhfIms8KR24';
const FALLBACK_PRODUCTS = PLACEHOLDER_CATEGORIES.map((category, index) => ({
  _id: `local-${index}`, name: category, slug: category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), category: { name: category, slug: category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '') },
  shortDescription: ({'Barber chairs and jumbo seats':'Durable, comfortable seating for modern barbershops.','Salon styling chairs':'Comfortable, stylish chairs designed for everyday salon use.','Shampoo and backwash units':'Professional shampoo and backwash equipment for your salon.'})[category] || 'Contact us for product details and availability.', priceOnRequest: true, price: null, images: [], availability: 'unknown', featured: index < 3, status: 'published'
}));
const WA_LINK = (text = 'Hello Rashid Golo, I would like to enquire about your products.') => `https://wa.me/${currentWhatsApp}?text=${encodeURIComponent(text)}`;
const CALL_LINK = () => `tel:${currentPhone}`;
const CartContext = createContext(null);
const useCart = () => useContext(CartContext) || { items: [], addItem: () => {}, setQuantity: () => {}, removeItem: () => {}, clearCart: () => {} };
const categoryName = (item) => typeof item.category === 'string' ? item.category : item.category?.name || 'Equipment';
const categorySlug = (item) => typeof item.category === 'string' ? item.category.toLowerCase().replace(/[^a-z0-9]+/g, '-') : item.category?.slug || '';


function ClientRedirect({ to, replace = true, state, message = 'Redirecting…' }) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace, state });
  }, [navigate, to, replace]);
  return <main className="page-main"><div className="container"><p role="status">{message}</p><Link to={to}>Continue</Link></div></main>;
}

function StaffContinuePage() {
 const [user,setUser]=useState(null),[error,setError]=useState(''); const navigate=useNavigate();
 useEffect(()=>{let active=true;api('/auth/session').then(r=>{if(!active)return;if(!r.user||r.user.role==='customer')navigate('/login',{replace:true});else if(r.user.role==='super-admin')navigate('/admin/dashboard',{replace:true});else setUser(r.user);}).catch(e=>{if(active){setError(e.message);navigate('/login',{replace:true});}});return()=>{active=false;};},[navigate]);
 const signOut=async()=>{await api('/auth/logout',{method:'POST'});navigate('/login',{replace:true});};
 if(!user)return <main className="customer-page"><p role="status">Checking staff access…</p>{error&&<p role="alert">{error}</p>}</main>;
 return <main className="customer-page"><section className="customer-card"><span className="customer-eyebrow">STAFF WORKSPACE</span><h1>Welcome, {user.name}</h1><p>Choose how you would like to continue.</p><button className="button button-orange" onClick={()=>navigate('/')}>Continue shopping</button><button className="button button-outline" onClick={()=>navigate('/admin/dashboard')}>Open authorised staff dashboard</button><button className="customer-signout" onClick={signOut}>Sign out</button></section></main>;
}

function AccountMenuLinks() {
 const [user,setUser]=useState(null),[checked,setChecked]=useState(false),navigate=useNavigate();
 useEffect(()=>{let active=true;const refresh=()=>api('/auth/session').then(r=>{if(active)setUser(r.user);}).catch(()=>{if(active)setUser(null);}).finally(()=>{if(active)setChecked(true);});refresh();window.addEventListener('customer-session-change',refresh);return()=>{active=false;window.removeEventListener('customer-session-change',refresh);};},[]);
 const signOut=async()=>{try{await api('/auth/logout',{method:'POST'});}finally{setUser(null);navigate('/login');}};
 if(!checked)return <span className="account-menu-status">Checking account…</span>;
 return user?<><Link to="/account">My account · {user.name}</Link>{user.role && user.role!=='customer' && <Link to="/admin/dashboard">Staff dashboard</Link>}<button type="button" className="account-menu-action" onClick={signOut}>Sign out</button></>:<><Link to="/login">Sign in</Link></>;
}

function HeaderAccount({user,setUser}){
 const [open,setOpen]=useState(false),ref=useRef(null),button=useRef(null),navigate=useNavigate();
 useEffect(()=>{if(!open)return;const close=e=>{if(!ref.current?.contains(e.target))setOpen(false);};const key=e=>{if(e.key==='Escape'){setOpen(false);button.current?.focus();}};document.addEventListener('pointerdown',close);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key);};},[open]);
 const signOut=async()=>{try{await api('/auth/logout',{method:'POST'});}finally{setUser(null);window.dispatchEvent(new Event('customer-session-change'));setOpen(false);navigate('/login');}};
 if(!user)return <Link className="rg-account" to="/login"><UserRound size={22}/><span>My Account</span></Link>;
 return <div className="header-account" ref={ref}><button ref={button} className="rg-account" type="button" aria-expanded={open} aria-controls="header-account-menu" onClick={()=>setOpen(v=>!v)}><UserRound size={22}/><span>My Account</span><span aria-hidden="true">⌄</span></button>{open&&<nav id="header-account-menu" className="header-account-menu" aria-label="My account"><Link onClick={()=>setOpen(false)} to="/account">My profile</Link><Link onClick={()=>setOpen(false)} to="/account/orders">My orders</Link><Link onClick={()=>setOpen(false)} to="/account/saved">Saved products</Link>{user.role==='super-admin'?<Link onClick={()=>setOpen(false)} to="/admin/dashboard">Admin dashboard</Link>:user.role!=='customer'&&<Link onClick={()=>setOpen(false)} to="/admin/dashboard">Staff dashboard</Link>}<button type="button" onClick={signOut}>Sign out</button></nav>}</div>;
}
function MovingStrip({gold=false,ticker=[]}){
 const custom=ticker.filter(x=>x.text); const items=gold?(custom.length?custom.map(x=>[x.text,/^(\/|https:\/\/)/.test(x.url||'')?'Learn more':null,x.url,x]):[['Explore barber and salon equipment','Shop now','/products'],['Flexible payments for your shop','See payment plan','/lipa-mdogo-mdogo'],['Find your showroom','Visit us','/contact']]):[['Wholesale & Retail'],['Countrywide Delivery'],['Lipa Mdogo Mdogo'],['Visit us on Moi Avenue']];
 return <div className={'rg-strip '+(gold?'rg-gold':'rg-dark-strip')} aria-label={gold?'Store offers':'Store services'} style={gold&&custom.length?{backgroundColor:custom[0].backgroundColor,color:custom[0].textColor,'--ticker-duration':`${custom[0].speedSeconds||48}s`}:undefined}><div className="rg-track">{[0,1].map(i=><div className="rg-strip-group" key={i} aria-hidden={i===1||undefined}>{items.map(([text,label,url,config])=><span key={config?._id||text}>{text}{label&&<> · {url.startsWith('https://')?<a href={url} tabIndex={i===1?-1:undefined} target="_blank" rel="noopener noreferrer">{label}</a>:<Link tabIndex={i===1?-1:undefined} to={url}>{label}</Link>}</>}</span>)}</div>)}</div></div>;
}
function Header({ticker,settings,categories=[]}) {
 const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[user,setUser]=useState(null);
 const menuButton=useRef(null),drawer=useRef(null);
 const {items}=useCart(),navigate=useNavigate();
 const count=items.reduce((n,item)=>n+item.quantity,0);
 const close=()=>setOpen(false);
 useEffect(()=>{let active=true;const refresh=()=>api('/auth/session').then(r=>{if(active)setUser(r.user||null);}).catch(()=>{if(active)setUser(null);});refresh();window.addEventListener('customer-session-change',refresh);return()=>{active=false;window.removeEventListener('customer-session-change',refresh);};},[]);
 useEffect(()=>{if(!open)return;const panel=drawer.current;const focusable=()=>Array.from(panel?.querySelectorAll('a,button,summary')||[]);panel?.querySelector('button')?.focus();const onKey=e=>{if(e.key==='Escape'){setOpen(false);menuButton.current?.focus();}if(e.key==='Tab'){const nodes=focusable(),first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[open]);
 const submit=e=>{e.preventDefault();navigate('/products'+(query.trim()?'?q='+encodeURIComponent(query.trim()):''));close();};
 const first=user?.name?.trim().split(/\s+/)[0]||'Sign in';
 return <><MovingStrip/><header className="rg-header"><div className="container rg-row">
 <button ref={menuButton} type="button" className="rg-toggle" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} aria-controls="rg-mobile-drawer" onClick={()=>setOpen(v=>!v)}><Menu size={23}/></button>
 <Link className="brand rg-company-brand" to="/" aria-label="Rashid Golo Beauty Company home" onClick={close}><img className="logo-image" src={settings?.logoUrl||RASHID_LOGO} alt=""/><span className="rg-brand-copy"><strong>Rashid Golo</strong><small className="rg-brand-company">BEAUTY COMPANY</small><small className="rg-brand-tagline">Barber, Salon &amp; Spa Equipment</small></span></Link>
 <form className="rg-search" onSubmit={submit} role="search"><Search size={18} aria-hidden="true"/><input value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search products" placeholder="Search chairs, mirrors, clippers…"/><button type="submit"><Search size={18}/><span>Search</span></button></form>
 <nav className="rg-nav" aria-label="Main navigation"><NavLink to="/">Home</NavLink><NavLink to="/contact">Support</NavLink></nav>
 <HeaderAccount user={user} setUser={setUser}/>
 <Link className="rg-cart" to="/cart" aria-label={'Cart, '+count+' items'}><ShoppingCart size={23}/><span>Cart</span><b>{count}</b></Link>
 </div></header><MovingStrip gold ticker={ticker||[]}/>
 {open&&<div className="rg-overlay" onClick={close}><nav ref={drawer} id="rg-mobile-drawer" className="rg-drawer" aria-label="Mobile navigation" onClick={e=>e.stopPropagation()}><div className="rg-drawer-top"><strong>Menu</strong><button type="button" onClick={close} aria-label="Close menu"><X/></button></div><NavLink to="/" onClick={close}>Home</NavLink><details><summary>Categories</summary>{categories.map(c=><Link key={c._id||c.slug} to={'/categories/'+c.slug} onClick={close}>{c.name}</Link>)}<Link to="/products" onClick={close}>All categories</Link></details><NavLink to="/products" onClick={close}>Products</NavLink><NavLink to="/services" onClick={close}>Services</NavLink><details><summary>Company</summary><Link to="/about" onClick={close}>About us</Link><Link to="/lipa-mdogo-mdogo" onClick={close}>Lipa Mdogo Mdogo</Link><Link to="/privacy-policy" onClick={close}>Privacy policy</Link><Link to="/terms-and-conditions" onClick={close}>Terms and conditions</Link></details><NavLink to="/contact" onClick={close}>Support</NavLink></nav></div>}
 </>;
}

function FloatingActions() {
  return <div className="floating-actions"><a className="float-call" href={CALL_LINK()} aria-label="Call Rashid Golo"><Phone size={18} /></a><a className="float-whatsapp" href={WA_LINK()} target="_blank" rel="noreferrer" aria-label="WhatsApp Rashid Golo"><MessageCircle size={19} /><span>WhatsApp us</span></a></div>;
}

function SocialIcon({name}) {
 if(name==='Facebook') return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.875 11.854v-8.42H7.08V12h3.047V9.38c0-3.007 1.792-4.667 4.533-4.667 1.312 0 2.685.234 2.685.234v2.953h-1.512c-1.49 0-1.956.925-1.956 1.874V12h3.328l-.532 3.434h-2.796v8.42A12.003 12.003 0 0 0 24 12z"/></svg>;
 if(name==='Instagram') return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="ig-brand" x1="0" y1="1" x2="1" y2="0"><stop stopColor="#FEDA75"/><stop offset=".35" stopColor="#FA7E1E"/><stop offset=".65" stopColor="#D62976"/><stop offset="1" stopColor="#4F5BD5"/></linearGradient></defs><rect x="1" y="1" width="22" height="22" rx="6" fill="url(#ig-brand)"/><rect x="5" y="5" width="14" height="14" rx="4" fill="none" stroke="white" strokeWidth="1.8"/><circle cx="12" cy="12" r="3.3" fill="none" stroke="white" strokeWidth="1.8"/><circle cx="16.7" cy="7.5" r="1" fill="white"/></svg>;
 if(name==='X') return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-7.4L5.7 22H2.6l7.3-8.4L1.3 2h6.4l4.4 6.8L18.9 2zm-1.1 18h1.7L6.8 3.9H5L17.8 20z"/></svg>;
 return <MessageCircle size={21}/>;
}
function Footer({ settings }) {
  return <footer className="footer"><div className="container footer-grid"><div><Link className="brand footer-brand" to="/">{<img className="logo-image" src={settings?.logoUrl||RASHID_LOGO} alt="Rashid Golo Beauty Company" />}<span>{settings?.businessName || 'Rashid Golo'}<small>For Quality Barbershop, Salon &amp; Spa Equipment</small></span></Link><p>Barber, salon and spa equipment, wholesale and retail in Nairobi.</p><a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOWROOM_PIN)}&query_place_id=${SHOWROOM_PLACE_ID}`} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={15}/></a></div><div><h3>Explore</h3><Link to="/products">Products</Link><Link to="/services">Services</Link><Link to="/about">About us</Link><Link to="/contact">Contact us</Link><Link to="/booking">Request a visit</Link></div><div><h3>Visit and enquire</h3><p>{SHOWROOM_ADDRESS}</p><a href={CALL_LINK()}>{settings?.localPhone || '0208 264 705'}</a><p><b>General information &amp; enquiries</b><br/><a href="mailto:info@rashidgolo.co.ke">info@rashidgolo.co.ke</a></p><p><b>Customer support email</b><br/><a href="mailto:support@rashidgolo.co.ke">support@rashidgolo.co.ke</a></p><p>Monday–Saturday · 8:00am–6:00pm<br />Sunday: Closed</p></div><div><h3>Customer support</h3><Link to="/lipa-mdogo-mdogo">Payment options</Link><Link to="/terms-and-conditions#bookings">Booking terms</Link><Link to="/sitemap">Sitemap</Link></div></div><div className="container footer-connect"><section aria-label="Social media"><h3>Follow us</h3><div className="footer-social">{[['Facebook','https://www.facebook.com/share/1AWMn1QgW2/'],['Instagram','https://www.instagram.com/golobeautycompany254?hvrq=MThxd2l0eXNkY2RsYg=='],['X',import.meta.env.VITE_X_URL],['WhatsApp',WA_LINK('Hello Rashid Golo, I would like to enquire about your products.')]].map(([label,url])=>/^https:\/\//i.test(url||'')?<a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label}>{<SocialIcon name={label}/>}</a>:<span key={label} aria-label={label+' link not configured'} title={label+' link not configured'}><SocialIcon name={label}/></span>)}</div></section><section aria-label="Payment information"><h3>Ask about payment options</h3><div className="footer-payments">{[[Smartphone,'M-PESA'],[CreditCard,'VISA'],[Wallet,'PayPal']].map(([Icon,name])=><Link key={name} to="/lipa-mdogo-mdogo" title={'Ask our team about '+name}><Icon size={17}/>{name}</Link>)}</div><small>Methods and payment arrangements must be confirmed with our team.</small></section></div><nav className="container footer-policy-links" aria-label="Company information"><Link to="/about">About us</Link><span aria-hidden="true">|</span><Link to="/privacy-policy">Privacy policy</Link><span aria-hidden="true">|</span><Link to="/terms-and-conditions">Terms and conditions</Link></nav><div className="container footer-bottom"><span>© {new Date().getFullYear()} {settings?.businessName || 'Rashid Golo Beauty Company'}. All rights reserved.</span><span>Nairobi, Kenya</span></div></footer>;
}

function SitemapPage() {
 const sections=[['Shop',[['Products','/products'],['Services','/services'],['Payment options','/lipa-mdogo-mdogo']]],['Visit and contact',[['Contact us','/contact'],['Request a visit','/booking']]],['Company',[['Home','/'],['About us','/about'],['Privacy policy','/privacy-policy'],['Terms and conditions','/terms-and-conditions']]]];
 return <><Seo title="Sitemap | Rashid Golo Beauty Company" path="/sitemap"/><main className="page-main"><div className="container narrow"><h1>Sitemap</h1><p>Quickly find the pages and services you need.</p>{sections.map(([heading,links])=><section key={heading}><h2>{heading}</h2><ul>{links.map(([label,path])=><li key={path}><Link to={path}>{label}</Link></li>)}</ul></section>)}</div></main></>;
}

function productDiscountPercent(product) { return productPricing(product).discount; }
function ProductPrice({product, showRequest = false}) {
 const {price,original,discount,savings}=productPricing(product),known=Number.isFinite(price)&&price>0;
 return <div className={'shop-price'+(discount>0?' has-product-discount':'')}>{known&&<strong>{money(price)}</strong>}{!known&&showRequest&&<strong className="price-request">Price on request</strong>}{discount>0&&<div className="shop-price-discount-line">{original!==null&&<del>{money(original)}</del>}<span className="shop-discount">-{discount}% OFF</span>{savings>0&&<span className="shop-you-save">You save {money(savings)}</span>}</div>}</div>;
}
function BannerPrice({ product }) {
 const { price, original, discount } = productPricing(product);
 const hasPrice=Number.isFinite(price)&&price>0;
 const hasDiscount=discount>0;
 return <div className="rg-banner-price" aria-label={hasPrice?'Selling price '+money(price):'Price on request'}>
  <span className="rg-banner-price-label">{hasDiscount?'Special offer':'Selling price'}</span>
  <strong>{hasPrice?money(price):'Price on request'}</strong>
  {hasDiscount&&<span className="rg-banner-price-meta"><del>{money(original)}</del><span>Save {Math.max(1,Math.round((original-price)/original*100))}%</span></span>}
 </div>;
}
function StockStatus({product}) { const value=product.availability; const low=['low_stock','few_remaining'].includes(value); const out=['out_of_stock','unavailable'].includes(value); return <span className={'product-stock '+(out?'stock-out':low?'stock-low':'stock-in')}>{out?'Out of stock':low?'Few remaining':'In stock'}</span>; }
function ProductRating({product}) { const [open,setOpen]=useState(false); const value=Number(product.ratingAverage ?? product.averageRating ?? product.rating); const rawCount=Number(product.reviewCount ?? product.ratingCount); const count=Number.isInteger(rawCount)&&rawCount>0?rawCount:0; const rated=Number.isFinite(value)&&value>0&&value<=5&&count>0; const id=useId(); return <div className="product-rating-wrap"><button type="button" className="product-rating" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(v=>!v)}><span aria-hidden="true" className="product-rating-star">{rated?'★':'☆'}</span>{rated&&<span>{value.toFixed(1)}</span>}<span>Ratings ({count})</span></button>{open&&<div id={id} className="product-rating-details" role="status">{rated?<><strong>{value.toFixed(1)} out of 5</strong><span>Based on {count} {count===1?'rating':'ratings'}.</span></>:<span>No customer ratings for this product yet.</span>}</div>}</div>; }
function ProductCard({ product }) {
  const featuredDescriptions = {"barber-chairs-and-jumbo-seats":"Durable, comfortable seating for modern barbershops.","salon-styling-chairs":"Comfortable, stylish chairs designed for everyday salon use.","shampoo-and-backwash-units":"Professional shampoo and backwash equipment for your salon."};
  const categoryKey = product.category?.slug || '';
  const genericDescription = /^Contact us to ask about current/i.test(product.shortDescription || '');
  const cardDescription = genericDescription && featuredDescriptions[categoryKey] ? featuredDescriptions[categoryKey] : product.shortDescription;
  const image = product.images?.find((item) => item.isPrimary) || product.images?.[0];
  const { addItem } = useCart();
  const navigate=useNavigate(),[saved,setSaved]=useState(false),[saveError,setSaveError]=useState('');
  const toggleSaved=async()=>{try{const session=await api('/auth/session');const prefix=session.user.role==='customer'?'/customer':'/auth/account';const r=await api(prefix+'/saved/'+product._id,{method:'POST'});setSaved(r.saved);setSaveError('');}catch(e){if(e.status===401)navigate('/login',{state:{from:'/products/'+product.slug}});else setSaveError(e.message);}};
  return <article className="product-card">
    <Link className="product-image" to={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
      {image?.url ? <img src={image.url} alt={image.alt || `${product.name} at Rashid Golo Beauty Company, Nairobi`} loading="lazy" /> : <div className="image-placeholder"><Scissors size={35} strokeWidth={1.15} /><span>Photo coming soon</span></div>}
      {product.featured && <span className="image-tag">Featured</span>}
      {productDiscountPercent(product)>0&&<span className="product-image-discount" aria-label={`${productDiscountPercent(product)} percent discount`} title={`Save ${productDiscountPercent(product)}%`}>-{productDiscountPercent(product)}% OFF</span>}
    </Link>
    <div className="product-card-info">{(product.brand||product.category?.name)&&<div className="product-brand-label">{product.brand||product.category.name}</div>}<Link to={`/products/${product.slug}`} className="product-name">{product.name}</Link>{(cardDescription||product.keyFeatures?.length>0)&&<p className="product-card-description">{cardDescription||product.keyFeatures.slice(0,2).join(' · ')}</p>}<ProductPrice product={product} showRequest/><div className="product-card-meta"><StockStatus product={product}/><ProductRating product={product}/></div><button type="button" className="save-product" aria-pressed={saved} onClick={toggleSaved}>{saved?'♥ Saved':'♡ Save product'}</button>{saveError&&<p role="alert">{saveError}</p>}<div className="shop-actions"><button className="button shop-add" type="button" disabled={['unavailable','out_of_stock'].includes(product.availability)} onClick={()=>addItem(product)}><ShoppingCart size={16}/> {product.availability === 'unavailable'?'Out of stock':'Add to cart'}</button><a className="button shop-whatsapp" href={WA_LINK(`Hello Rashid Golo, I would like to enquire about ${product.name}.`)} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Order via WhatsApp</a></div></div>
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



function GoogleAdUnit({ placement = 'bottom' }) {
  const adRef = useRef(null);
  useEffect(() => {
    const element = adRef.current;
    if (!element || element.dataset.rgAdInitialized === 'true') return;
    element.dataset.rgAdInitialized = 'true';
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      delete element.dataset.rgAdInitialized;
      console.warn('Google AdSense unit could not be initialized.', error);
    }
  }, []);
  return <aside className={`google-ad-slot google-ad-${placement}`} aria-label="Advertisement">
    <span className="google-ad-label">Advertisement</span>
    <ins ref={adRef} className="adsbygoogle" style={{ display: 'block' }} data-ad-client="ca-pub-4459388885087688" data-ad-slot="6213044659" data-ad-format={placement === 'banner' ? 'horizontal' : 'auto'} data-full-width-responsive="true" />
  </aside>;
}

function money(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? 'KSh ' + amount.toLocaleString('en-KE', { maximumFractionDigits: 0 }) : null;
}
function productImage(product) { return (product?.images?.find((image) => image.isPrimary) || product?.images?.[0])?.url || product?.image || ''; }
function validOffer(product) { return productPricing(product).discount > 0; }
function LiveProductPanel({ products = [], config = {} }) {
 const source=config.selectionMode==='selected'||(config.selectionMode!=='all'&&config.productIds?.length)?(config.productIds||[]).map(id=>products.find(p=>(p._id||p.slug)===id)).filter(Boolean):products;const slides=source.filter(p=>p.status==='published'&&(productImage(p)||p.name)).slice(0,12);
 const [index,setIndex]=useState(0),[hovered,setHovered]=useState(false),[manualPaused,setManualPaused]=useState(false),[reduced,setReduced]=useState(false),touch=useRef(0);const paused=hovered||manualPaused;
 useEffect(()=>{const query=window.matchMedia('(prefers-reduced-motion: reduce)'),sync=()=>setReduced(query.matches);sync();query.addEventListener?.('change',sync);return()=>query.removeEventListener?.('change',sync);},[]);
 useEffect(()=>{if(slides.length<2||paused||reduced)return;const timer=window.setInterval(()=>setIndex(n=>(n+1)%slides.length),Math.max(3000,Math.min(60000,Number(config.intervalMs)||6000)));return()=>window.clearInterval(timer);},[slides.length,paused,reduced,config.intervalMs]);
 const product=slides[index],change=(delta)=>setIndex(n=>(n+delta+slides.length)%slides.length);
 return <section className="rg-panel rg-live-panel" aria-label="Live product banner" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onTouchStart={e=>{touch.current=e.touches[0].clientX;}} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-touch.current;if(Math.abs(dx)>45)change(dx<0?1:-1);}}>
  <div className="rg-panel-heading"><span>FEATURED FINDS</span><h2>Live product offers</h2></div>
  {product?<div className="rg-live-content"><Link to={'/products/'+product.slug} className="rg-live-photo">{productImage(product)?<img src={productImage(product)} alt={product.name}/>:<span className="rg-no-photo"><Scissors size={44}/></span>}{productDiscountPercent(product)>0&&<span className="rg-banner-discount">-{productDiscountPercent(product)}%</span>}</Link><div className="rg-live-copy">{(product.brand||product.category?.name)&&<span className="rg-product-kicker">{product.brand||product.category.name}</span>}<h3>{product.name}</h3><p className="rg-offer-message">{product.offerMessage||product.shortDescription||'Discover quality equipment for your business.'}</p><div className="rg-live-prices"><BannerPrice product={product}/></div><Link className="button button-orange" to={'/products/'+product.slug}>Shop now <ArrowRight size={16}/></Link></div></div>:<div className="rg-live-empty">Products will appear here when published in the catalogue.</div>}
   </section>;
}
function FlipProductPanel({ products = [], config = {} }) {
 const source=config.selectionMode==='selected'||(config.selectionMode!=='all'&&config.productIds?.length)?(config.productIds||[]).map(id=>products.find(p=>(p._id||p.slug)===id)).filter(Boolean):products;const slides=source.filter(p=>p.status==='published').slice(0,10),[index,setIndex]=useState(0),[flipped,setFlipped]=useState(false),[reduced,setReduced]=useState(false);
 useEffect(()=>{const query=window.matchMedia('(prefers-reduced-motion: reduce)'),sync=()=>setReduced(query.matches);sync();query.addEventListener?.('change',sync);return()=>query.removeEventListener?.('change',sync);},[]);
 useEffect(()=>{if(slides.length<2||reduced)return;const timer=window.setInterval(()=>{setIndex(n=>(n+1)%slides.length);setFlipped(false);},Math.max(3000,Math.min(60000,Number(config.intervalMs)||9000)));return()=>window.clearInterval(timer);},[slides.length,config.intervalMs,reduced]);
 const product=slides[index];
 return <section className="rg-panel rg-flip-panel"><div className="rg-panel-heading"><span>DISCOVER SOMETHING NEW</span><h2>Product spotlight</h2></div>
 {product?<div role="button" tabIndex={0} className={'rg-flip-card '+(flipped?'is-flipped':'')} onClick={()=>setFlipped(v=>!v)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setFlipped(v=>!v);}}} aria-label={flipped?'Show product photo and price':'Flip for product details and WhatsApp order'}>
 <span className="rg-flip-inner"><span className="rg-flip-face rg-flip-front"><span className="rg-flip-photo-wrap">{productImage(product)?<img src={productImage(product)} alt={product.name}/>:<span className="rg-no-photo"><Scissors size={40}/></span>}{productDiscountPercent(product)>0&&<span className="rg-banner-discount">-{productDiscountPercent(product)}%</span>}</span><span className="rg-flip-caption"><b>{product.name}</b><span className="rg-offer-message">{product.offerMessage||product.shortDescription||'Discover quality equipment for your business.'}</span><BannerPrice product={product}/><Link className="rg-spotlight-shop" to={'/products/'+product.slug} onClick={e=>e.stopPropagation()}>Shop now <ArrowRight size={15}/></Link></span></span>
 <span className="rg-flip-face rg-flip-back"><span className="rg-flip-back-copy"><b>{product.name}</b><span>{product.shortDescription||product.description||'Contact our team for product details and availability.'}</span><a href={WA_LINK('Hello Rashid Golo, I would like to order or enquire about '+product.name+'.')} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()}>Order on WhatsApp <MessageCircle size={16}/></a><small>Tap to turn back</small></span></span></span></div>:<div className="rg-flip-empty">Product spotlight will appear here when products are published.</div>}
  </section>;
}
function ShopPlanner({ products = [], config = {} }) {
 const [kind,setKind]=useState('Barbershop'),[chosen,setChosen]=useState({}),[quantities,setQuantities]=useState({});
 const source=config.selectionMode==='selected'||(config.selectionMode!=='all'&&config.productIds?.length)?(config.productIds||[]).map(id=>products.find(p=>(p._id||p.slug)===id)).filter(Boolean):products;const allSuitable=source.filter(p=>p.status==='published');const keywords={Barbershop:/barber|clipper|jumbo|shave/i,Salon:/salon|shampoo|backwash|mirror|dryer/i,Spa:/spa|massage|pedicure|facial/i};const filtered=allSuitable.filter(p=>keywords[kind].test(categoryName(p)+' '+p.name));const suitable=filtered.length?filtered:allSuitable,selected=suitable.filter(p=>chosen[p._id||p.slug]);
 const pricedTotal=selected.reduce((sum,p)=>{const price=Number(p.price);return !p.priceOnRequest&&Number.isFinite(price)&&price>0?sum+price*(Number(quantities[p._id||p.slug]||1)):sum;},0);
 const deposit=pricedTotal*.10,balance=pricedTotal-deposit,days=pricedTotal>0?Math.ceil(balance/300):null;
 const toggle=(p)=>{const id=p._id||p.slug;setChosen(v=>({...v,[id]:!v[id]}));};
 const send=()=>{const rows=selected.map(p=>p.name+' × '+(quantities[p._id||p.slug]||1)+' — '+(money(p.price)?money(Number(p.price)*(Number(quantities[p._id||p.slug]||1))):'Price on request'));const message='Hello Rashid Golo, please help me plan my '+kind.toLowerCase()+' setup:\n'+rows.join('\n')+'\nPriced items subtotal: '+(money(pricedTotal)||'KSh 0')+'\nEstimated 10% deposit: '+(money(deposit)||'KSh 0')+'\nEstimated balance: '+(money(balance)||'KSh 0')+'\nEstimated repayment at KSh 300/day: '+(days===null?'awaiting final prices':days+' days')+'.\nPlease confirm availability, final prices and applicable terms.';window.open(WA_LINK(message),'_blank','noopener,noreferrer');};
 return <section className="rg-panel rg-planner-panel"><div className="rg-panel-heading"><span>BUILD YOUR SETUP</span><h2>Plan your shop</h2><p>Choose your business and equipment.</p></div>
 <label className="rg-kind-select-label" htmlFor="rg-business-kind">Choose your business type</label><div className="rg-kind-select-wrap"><select id="rg-business-kind" className="rg-kind-select" value={kind} onChange={e=>{setKind(e.target.value);setChosen({});}}><option value="Barbershop">Barbershop</option><option value="Salon">Salon</option><option value="Spa">Spa</option></select><ChevronDown aria-hidden="true"/></div>
 <div className="rg-plan-list">{suitable.length?suitable.map(p=>{const id=p._id||p.slug;return <div className="rg-plan-row" key={id}><label><input type="checkbox" checked={!!chosen[id]} onChange={()=>toggle(p)}/><span>{p.name}<ProductPrice product={p} showRequest/></span></label>{chosen[id]&&<input aria-label={'Quantity for '+p.name} type="number" min="1" max="100" value={quantities[id]||1} onChange={e=>setQuantities(v=>({...v,[id]:Math.max(1,Math.min(100,Number(e.target.value)||1))}))}/>}</div>}) : <p>Published products will appear here.</p>}</div>
 <div className="rg-plan-summary"><div><span>Priced items subtotal</span><b>{money(pricedTotal)||'KSh 0'}</b></div><div><span>Estimated 10% deposit</span><b>{money(deposit)||'KSh 0'}</b></div><div><span>Estimated balance</span><b>{money(balance)||'KSh 0'}</b></div><div><span>At KSh 300 per day</span><b>{days===null?'Awaiting prices':days+' days'}</b></div><small>Estimate only. Unpriced items are excluded. Final prices, eligibility and terms must be confirmed by Rashid Golo.</small></div>
 <button className="button button-orange rg-plan-send" type="button" disabled={!selected.length} onClick={send}>Send my list on WhatsApp <MessageCircle size={16}/></button>
 </section>;
}
function panelIsActive(config = {}) { const now=Date.now(); const start=config.startsAt?new Date(config.startsAt).getTime():0; const end=config.endsAt?new Date(config.endsAt).getTime():Infinity; return config.enabled!==false&&(!start||start<=now)&&(!end||end>now); }

function BannerImageInput({name,label,initial, endpoint='/admin/media'}) {
 const [url,setUrl]=useState(initial||''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const upload=async event=>{const file=event.target.files?.[0];if(!file)return;setBusy(true);setError('');try{const data=new FormData();data.append('images',file);data.append('alt',label);const result=await api(endpoint,{method:'POST',body:data});const uploaded=result.items?.[0];if(!uploaded?.url)throw new Error('No image URL returned.');setUrl(uploaded.url);}catch(err){setError(err.message);}finally{setBusy(false);event.target.value='';}};
 return <div className="banner-image-field"><span>{label}</span><input type="url" name={name} value={url} onChange={e=>setUrl(e.target.value)} placeholder="Paste an HTTPS image link"/><label>Or upload image<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy} onChange={upload}/></label>{busy&&<small>Uploading image…</small>}{error&&<small role="alert">{error}</small>}{url&&<img src={url} alt="" style={{width:160,maxWidth:'100%',borderRadius:8}}/>}</div>;
}
function HomeBannerCarousel({ads,placement='home-hero'}) {
 const slides=ads.filter(ad=>ad.placement===placement&&ad.desktopImage);
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false);
 const touch=useRef(0);
 useEffect(()=>{const ad=slides[index];if(ad?._id)track('ad-impression',location.pathname,ad._id);},[slides[index]?._id]);
 useEffect(()=>{if(slides.length<2||paused||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const timer=setInterval(()=>setIndex(i=>(i+1)%slides.length),6500);return()=>clearInterval(timer);},[slides.length,paused]);
 useEffect(()=>{if(index>=slides.length)setIndex(0);},[slides.length,index]);
 const ad=slides[index];if(!ad)return null;
 const change=delta=>setIndex(i=>(i+delta+slides.length)%slides.length);
 const href=ad.destinationUrl||'/products',external=!href.startsWith('/')&&!href.startsWith('#');
 return <section className="home-banner-carousel" aria-label="Featured promotions" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onTouchStart={e=>{touch.current=e.touches[0].clientX;}} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-touch.current;if(slides.length>1&&Math.abs(dx)>45)change(dx<0?1:-1);}}>
 <a href={href} target={external?'_blank':undefined} rel={external?'noopener noreferrer':undefined} onClick={()=>track('ad-click',location.pathname,ad._id)}><picture>{ad.mobileImage&&<source media="(max-width:640px)" srcSet={ad.mobileImage}/>}<img src={ad.desktopImage} alt={ad.title||'Featured promotion'} fetchPriority="high"/></picture>{(ad.title||ad.description||ad.offerMessage||ad.offerPrice)&&<span className="home-banner-caption"><strong>{ad.title}</strong>{ad.description&&<small>{ad.description}</small>}{ad.offerMessage&&<small className="banner-offer-message">{ad.offerMessage}</small>}{money(ad.offerPrice)&&<small className="banner-offer-price">{money(ad.offerPrice)} {Number(ad.originalPrice)>Number(ad.offerPrice)&&<s>{money(ad.originalPrice)}</s>}</small>}{ad.buttonText&&<b>{ad.buttonText} <ArrowRight size={15}/></b>}</span>}</a>
 {slides.length>1&&<><button className="home-banner-prev" type="button" aria-label="Previous promotion" onClick={()=>change(-1)}><ChevronLeft/></button><button className="home-banner-next" type="button" aria-label="Next promotion" onClick={()=>change(1)}><ChevronRight/></button><div className="home-banner-dots">{slides.map((slide,i)=><button key={slide._id||i} type="button" aria-label={'Show promotion '+(i+1)} aria-current={i===index?'true':undefined} className={i===index?'active':''} onClick={()=>setIndex(i)}/>)}</div></>}
 </section>;
}
function HomeBannerNavigation({children}) {
 const rail=useRef(null), timer=useRef(null), [active,setActive]=useState(0), [count,setCount]=useState(0), [paused,setPaused]=useState(false);
 const go=(index)=>{const el=rail.current;if(!el)return;const cards=Array.from(el.children);const card=cards[index];if(!card)return;el.scrollTo({left:card.offsetLeft-el.offsetLeft,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});setActive(index);};
 const pause=()=>{setPaused(true);if(timer.current)window.clearInterval(timer.current);};
 useEffect(()=>{const el=rail.current;if(!el)return;const update=()=>{setCount(el.children.length);let closest=0,distance=Infinity;Array.from(el.children).forEach((card,i)=>{const d=Math.abs(card.offsetLeft-el.offsetLeft-el.scrollLeft);if(d<distance){distance=d;closest=i;}});setActive(closest);};update();el.addEventListener('scroll',update,{passive:true});return()=>el.removeEventListener('scroll',update);},[children]);
 useEffect(()=>{const mq=window.matchMedia('(max-width: 760px)'),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');if(!mq.matches||reduced.matches||paused||count<2)return;timer.current=window.setInterval(()=>{const el=rail.current;if(!el||document.hidden)return;const cards=Array.from(el.children);let current=0;cards.forEach((card,i)=>{if(Math.abs(card.offsetLeft-el.offsetLeft-el.scrollLeft)<Math.abs(cards[current].offsetLeft-el.offsetLeft-el.scrollLeft))current=i;});go((current+1)%cards.length);},8000);return()=>window.clearInterval(timer.current);},[count,paused]);
 const names=['Featured Finds','Discover Something New','Build Your Setup'];
 return <div className="container home-banner-navigation"><div ref={rail} className="home-market-layout home-market-layout-three" onTouchStart={pause} onPointerDown={pause} onWheel={pause} onFocus={pause}>{children}</div><div className="home-banner-direction" aria-label="Choose a homepage banner"><div className="home-banner-indicators">{Array.from({length:count},(_,i)=><button type="button" key={i} className={active===i?'active':''} aria-label={'View '+(names[i]||'banner '+(i+1))} aria-pressed={active===i} onClick={()=>{pause();go(i);}}><span/></button>)}</div><button type="button" className="home-banner-motion" aria-label={paused?'Resume automatic banner movement':'Pause automatic banner movement'} onClick={()=>setPaused(v=>!v)}>{paused?'Play':'Pause'}</button></div></div>;
}
const isMainShopCategory=c=>!taxonomyId(c.parent)&&c.published!==false;
const sortMainShopCategories=(a,b)=>(Number(a.sortOrder)||0)-(Number(b.sortOrder)||0)||String(a.name||'').localeCompare(String(b.name||''));
const categoryRelationId=value=>value&&typeof value==='object'?String(value._id||value.id||''):value==null?'':String(value);
const categoryProducts=(products=[],category={})=>{
 const categoryId=categoryRelationId(category._id||category.id),slug=category.slug||'';
 return products.filter(product=>{
  if(product.status!=='published')return false;
  const parent=product.subcategory?.parent,parentSlug=parent&&typeof parent==='object'?parent.slug:'';
  return categorySlug(product)===slug||product.subcategory?.slug===slug||parentSlug===slug||Boolean(categoryId&&categoryRelationId(parent)===categoryId);
 });
};
const categoryPriceSummary=products=>{const prices=products.filter(p=>p.status==='published'&&!p.priceOnRequest).map(p=>productPricing(p).price).filter(price=>Number.isFinite(price)&&price>0);if(!prices.length)return 'Price on request';const money=n=>'KSh '+Math.round(n).toLocaleString('en-KE');const low=Math.min(...prices),high=Math.max(...prices);return low===high?money(low):money(low)+' – '+money(high);};
const categoryImageUrl=url=>{if(typeof url!=='string'||!url)return '';return url.replace(/(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?:(?:c_[^/]+|w_\d+|h_\d+|q_[^/]+|f_[^/]+|ar_[^/]+)\/)?/i,'$1c_fit,w_900,h_900,q_auto,f_auto/');};
function HomeCategoryGrid({categories,products}) {
 const items=categories.length?categories.filter(isMainShopCategory).sort(sortMainShopCategories):[...new Map(products.map(p=>[categorySlug(p),{slug:categorySlug(p),name:categoryName(p)}])).values()].filter(isMainShopCategory).sort(sortMainShopCategories);
 if(!items.length)return null;
 return <section className="home-category-section"><div className="container"><div className="home-section-heading"><div><span className="eyebrow">Find what you need</span><h2>Shop by category</h2><p>Explore equipment for every part of your barbershop, salon or spa.</p></div><Link to="/products">View all categories <ArrowRight size={16}/></Link></div><div className="home-category-grid">{items.slice(0,12).map(cat=>{const matching=categoryProducts(products,cat);const match=matching[0];const photo=match?.images?.find(i=>i.isPrimary)||match?.images?.[0];const categoryImage=categoryImageUrl(cat.image?.url||photo?.url);const hasItems=matching.length>0;return <Link className="home-category-tile" key={cat._id||cat.slug} to={'/categories/'+cat.slug}>{categoryImage?<img src={categoryImage} alt={cat.image?.alt||cat.name} loading="lazy"/>:<span className="home-category-placeholder"><Scissors size={27}/></span>}<strong>{cat.name}</strong><span className="home-category-meta"><span>{hasItems?`${matching.length} ${matching.length===1?'item':'items'}`:'Coming soon'}</span><span>{hasItems?categoryPriceSummary(matching):'Price on request'}</span></span><small>Explore range <ArrowRight size={12}/></small>{matching.some(product=>productPricing(product).discount>0)&&<span className="home-category-offer-badge" aria-label="Products on offer">ON OFFER</span>}</Link>;})}</div></div></section>;
}
function HomeProductRail({products,loading}) {
 const items=products.filter(p=>p.status==='published').slice(0,8);
 if(!loading&&!items.length)return null;
 return <section className="home-popular-section"><div className="container"><div className="home-section-heading"><div><span className="eyebrow">Popular picks</span><h2>Equipment worth a closer look</h2><p>Browse selected products and ask our team about availability.</p></div><Link to="/products">Shop all products <ArrowRight size={16}/></Link></div>{loading?<ProductGrid products={[]} loading/>:<div className="home-product-rail">{items.map(p=><div className="home-product-rail-item" key={p._id||p.slug}><ProductCard product={p}/></div>)}</div>}</div></section>;
}
function HomePage({ products, categories, services, ads, settings, loading }) {
 const panels=settings?.homePanels||{},live=panels.liveBanner||{},flip=panels.flipBanner||{},planner=panels.shopPlanner||{};
 const featured=products.filter(p=>p.featured&&p.status==='published'),spotlight=products.filter(p=>p.status==='published');
 const sectionOrder=(key)=>settings?.sections?.find(s=>s.key===key)?.order||99,sectionVisible=(key)=>settings?.sections?.find(s=>s.key===key)?.visible!==false;
 return <>
 <Seo title="Barber Chairs & Salon Equipment in Nairobi | Rashid Golo Beauty Company" description="Shop barber chairs, salon equipment and spa supplies at Rashid Golo Beauty Company on Moi Avenue, Nairobi. Wholesale, retail and countrywide delivery." path="/"/>
 <div className="home-sections">
  <section className="rg-home" style={{order:sectionOrder('hero')}}>
   <HomeBannerNavigation>
    <div className="home-banner-main">{ads.some(ad=>ad.placement==='home-hero'&&ad.desktopImage)?<HomeBannerCarousel ads={ads}/>:panelIsActive(live)&&<LiveProductPanel key="liveBanner" products={spotlight} config={live}/>}</div>
    {(ads.some(ad=>ad.placement==='home-spotlight'&&ad.desktopImage)||panelIsActive(flip))&&<div className="home-banner-discover">{ads.some(ad=>ad.placement==='home-spotlight'&&ad.desktopImage)?<HomeBannerCarousel ads={ads} placement="home-spotlight"/>:<FlipProductPanel key="flipBanner" products={spotlight} config={flip}/>}</div>}
    {(ads.some(ad=>ad.placement==='home-planner'&&ad.desktopImage)||panelIsActive(planner))&&<div className="home-planner">{ads.some(ad=>ad.placement==='home-planner'&&ad.desktopImage)?<HomeBannerCarousel ads={ads} placement="home-planner"/>:<ShopPlanner products={spotlight} config={planner}/>}</div>}
   </HomeBannerNavigation>
  </section>
  <AdPlacement ads={ads} placement="below-hero"/>
  <GoogleAdUnit placement="banner"/>
  <HomeCategoryGrid categories={categories} products={spotlight}/>
  {sectionVisible('benefits')&&<section className="home-benefits-section" style={{order:sectionOrder('benefits')}}><div className="container home-benefits-grid">
   <article><ShieldCheck/><div><b>Wholesale & retail</b><small>Supply for business and personal use</small></div></article>
   <article><Truck/><div><b>Countrywide delivery</b><small>Delivery enquiries across Kenya</small></div></article>
   <article><Clock3/><div><b>Lipa Mdogo Mdogo</b><small>Ask about the 10% deposit plan</small></div></article>
   <article><MapPin/><div><b>Visit our showroom</b><small>Popman House, Moi Avenue</small></div></article>
  </div></section>}
  {sectionVisible('featured')&&<section className="section products-section featured-products-section" style={{order:sectionOrder('featured')}}><div className="container"><SectionHeading eyebrow="Selected for you" title="Featured Products" subtitle="Explore our selected barber, salon and spa equipment. Contact us for current prices and availability." link="Browse catalogue"/><ProductGrid products={featured.length?featured:spotlight.slice(0,4)} loading={loading}/></div></section>}
  <AdPlacement ads={ads} placement="catalogue"/>
  {sectionVisible('payment')&&<section className="promotion-band" style={{order:sectionOrder('payment')}}><div className="container promotion-content"><div><span className="eyebrow">A payment option to ask about</span><h2>Start with a 10% deposit.</h2><p>Then {settings?.paymentPlan?.dailyPayment||'KSh 300 per day'}. {settings?.paymentPlan?.note||'Ask us for full terms.'}</p></div><Link className="button button-orange" to="/lipa-mdogo-mdogo">Explore Lipa Mdogo Mdogo <ArrowRight size={16}/></Link></div></section>}
  <AdPlacement ads={ads} placement="services"/>
  {sectionVisible('services')&&<section className="section services-section" style={{order:sectionOrder('services')}}><div className="container"><SectionHeading eyebrow="How we can help" title="A partner for your setup" subtitle="Ask our team about equipment supply and setting up your space." link="Explore services" to="/services"/><div className="service-grid">{(services.length?services.slice(0,4):[{title:'Wholesale and retail supply',description:'Equipment supply for businesses and individuals.'},{title:'Barbershop and salon setup',description:'Ask about setting up your new space.'},{title:'Countrywide delivery',description:'Ask us about delivery to your location.'},{title:'Lipa Mdogo Mdogo payment plan',description:'Ask us for full terms.'}]).map((service,index)=><article className="service-card" key={service._id||service.title}><span className="service-index">0{index+1}</span><h3>{service.title}</h3><p>{service.description?.replace(/5\s*%/g,'10%')}</p></article>)}</div></div></section>}
  {sectionVisible('showroom')&&<section className="visit-band" style={{order:sectionOrder('showroom')}}><div className="container visit-layout"><div><span className="eyebrow">Visit our showroom</span><h2>Find us at Popman House.</h2><p>Visit us at {SHOWROOM_ADDRESS}, or contact us on WhatsApp.</p><a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOWROOM_PIN)}&query_place_id=${SHOWROOM_PLACE_ID}`} target="_blank" rel="noreferrer">View Popman House on Google Maps <ArrowUpRight size={15}/></a></div><div className="visit-actions"><a className="button button-orange" href={CALL_LINK()}><Phone size={17}/> Call {settings?.localPhone||'0208 264 705'}</a><a className="button button-light" href={WA_LINK()} target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp us</a></div></div></section>}
  <AdPlacement ads={ads} placement="footer"/>
 </div>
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
  const groupedPageItems = useMemo(() => {
    const groups = new Map();
    pageItems.forEach((product) => {
      const name = categoryName(product);
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push(product);
    });
    return [...groups.entries()];
  }, [pageItems]);
  useEffect(() => setPage(1), [category, search, sort]);
  useEffect(() => { setSearch(new URLSearchParams(location.search).get('q') || ''); }, [location.search]);
  const categoryOptions = categories.length ? categories.filter(c=>!c.parent) : [...new Map(products.map((item) => [categorySlug(item), { slug: categorySlug(item), name: categoryName(item) }])).values()];
  return <><Seo title="Barber Equipment & Salon Supplies | Nairobi Product Catalogue" description="Browse barber chairs Nairobi, salon styling chairs, mirrors, dryers and spa equipment from Rashid Golo Beauty Company." path="/products"/><main className="page-main"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Products</b></div><div className="page-title-row"><div><span className="eyebrow">Equipment catalogue</span><h1>Products for your business</h1><p>Shop equipment and order conveniently through WhatsApp.</p></div><span className="result-count">{filtered.length} products</span></div><nav className="catalog-categories" aria-label="Shop categories"><button type="button" className={!category ? "active" : ""} onClick={() => setCategory("")}>All products</button>{categoryOptions.map(item => <button type="button" key={item.slug} className={category === item.slug ? "active" : ""} onClick={() => setCategory(item.slug)}>{item.name}</button>)}</nav><div className="catalog-toolbar"><label className="catalog-search"><Search size={18}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search equipment" aria-label="Search products" /></label><label className="select-wrap"><span>Category</span><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{categoryOptions.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select><ChevronDown size={16}/></label><label className="select-wrap"><span>Sort</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">Latest</option><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><ChevronDown size={16}/></label></div>{loading ? <ProductGrid products={[]} loading /> : !pageItems.length ? <div className="catalog-empty"><Search size={32}/><h2>No matching products</h2><p>Try a different search or browse all our equipment.</p><button type="button" className="button" onClick={() => { setSearch(""); setCategory(""); }}>Clear filters</button></div> : <div className="catalog-category-sections">{groupedPageItems.map(([name,items]) => <section className="catalog-category-section" key={name} aria-labelledby={'catalog-category-'+items[0].slug}><div className="catalog-category-heading"><div><span className="eyebrow">Shop by category</span><h2 id={'catalog-category-'+items[0].slug}>{name}</h2></div><span className="catalog-category-count">{items.length} {items.length===1?'product':'products'}</span></div><ProductGrid products={items} empty="No products in this category." /></section>)}</div>}{pageCount > 1 && <nav className="pagination" aria-label="Product pages"><button disabled={page === 1} onClick={() => setPage((value) => value - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button disabled={page === pageCount} onClick={() => setPage((value) => value + 1)}>Next</button></nav>}</div></main></>;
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
  return <><Seo title={product.seoTitle || `${product.name} | Rashid Golo Beauty Company`} description={product.seoDescription || product.shortDescription || `${product.name} from Rashid Golo Beauty Company, Moi Avenue, Nairobi.`} path={`/products/${slug}`} image={image?.url}/><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><main className="page-main product-page"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/products">Products</Link><span>/</span><b>{product.name}</b></div><div className="product-detail"><div><div className="detail-image">{image?.url ? <img src={image.url} alt={image.alt || product.name} /> : <div className="image-placeholder"><Scissors size={45}/><span>Product photo coming soon</span></div>}{productDiscountPercent(product)>0&&<span className="product-image-discount" aria-label={`${productDiscountPercent(product)} percent discount`} title={`Save ${productDiscountPercent(product)}%`}>-{productDiscountPercent(product)}% OFF</span>}</div>{gallery.length > 1 && <div className="detail-gallery" aria-label="Product image gallery">{gallery.map((item) => <button key={item.url} className={image?.url === item.url ? 'selected' : ''} onClick={() => setSelectedImageUrl(item.url)} aria-label={`View ${item.alt || product.name}`}><img src={item.url} alt="" loading="lazy"/></button>)}</div>}</div><div className="detail-copy"><span className="eyebrow">{categoryName(product)}</span>{product.brand&&<p className="detail-brand">{product.brand}</p>}<h1>{product.name}</h1><ProductPrice product={product}/>{product.shortDescription&&<p className="detail-short-description">{product.shortDescription}</p>}{product.keyFeatures?.length>0&&<section className="product-info-section"><h2>Key features</h2><ul>{product.keyFeatures.map((feature,i)=><li key={i}>{feature}</li>)}</ul></section>}{product.description&&<section className="product-info-section"><h2>Product description</h2><p>{product.description}</p></section>}{product.availability !== 'unknown' && <p className="availability-detail">Availability: {['available','in_stock'].includes(product.availability) ? 'In stock' : 'Out of stock'}</p>}{product.specifications && Object.keys(product.specifications).length > 0 && <section className="product-info-section"><h2>Specifications</h2><dl className="specifications">{Object.entries(product.specifications).map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}</dl></section>}{product.deliveryTerms&&<section className="product-info-section"><h2>Delivery</h2><p>{product.deliveryTerms}</p></section>}{product.warranty&&<section className="product-info-section"><h2>Warranty</h2><p>{product.warranty}</p></section>}<div className="detail-ctas"><button className="button button-orange" type="button" disabled={product.availability === 'unavailable'} onClick={() => addItem(product)}><ShoppingCart/> Add to cart</button><a className="button shop-whatsapp" href={WA_LINK(`Hello Rashid Golo, I would like to order ${product.name}. Is it available?`)} target="_blank" rel="noreferrer"><MessageCircle/> Order via WhatsApp</a><a className="button button-outline" href={CALL_LINK()}><Phone/> Call us</a></div><p className="detail-small">Quote request only—our team confirms availability, final pricing and delivery arrangements. No online payment is taken on this page.</p></div></div>{related.length > 0 && <section className="related"><SectionHeading eyebrow="You may also need" title="Related products"/><ProductGrid products={related}/></section>}</div></main></>;
}

function CategoryPage({ products, categories }) {
  const { slug } = useParams(); const legacy = {'barber-chairs-and-jumbo-seats':'barber-furniture','salon-styling-chairs':'salon-furniture','massage-beds-and-pedicure-chairs':'spa-and-massage','clippers-guards-and-barber-accessories':'clippers-and-barber-tools'}; const category = categories.find((item) => item.slug === slug) || { name: PLACEHOLDER_CATEGORIES.find((name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug) || slug.replaceAll('-', ' '), slug }; const filtered = categoryProducts(products, category);
  if (legacy[slug]) return <ClientRedirect to={'/categories/'+legacy[slug]} message="Opening the updated category…"/>;
  return <><Seo title={`${category.name} | Rashid Golo Nairobi`} description={`Shop ${category.name.toLowerCase()} in Nairobi, Kenya. Ask Rashid Golo Beauty Company for current product details and prices.`} path={`/categories/${slug}`}/><main className="page-main category-page"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/products">Products</Link><span>/</span><b>{category.name}</b></div><div className="page-title-row"><div><span className="eyebrow">Shop category</span><h1>{category.name}</h1><p>{filtered.length} {filtered.length===1?'item':'items'} available · {categoryPriceSummary(filtered)}</p></div></div><ProductGrid products={filtered}/></div></main></>;
}

function ServicesPage({ services }) {
  const rows = services.length ? services : [{ title: 'Wholesale and retail equipment supply', description: 'Equipment supply for wholesale and retail enquiries.' }, { title: 'Barbershop and salon setup', description: 'Ask about setting up your space.' }, { title: 'Countrywide delivery', description: 'Ask about delivery to your location.' }, { title: 'Lipa Mdogo Mdogo payment plan', description: '10% deposit, then KSh 300 per day. Ask us for full terms.' }];
  return <><Seo title="Services | Barber & Salon Equipment Supplier Nairobi" path="/services"/><main className="page-main"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Services</b></div><div className="page-title-row"><div><span className="eyebrow">Support for your setup</span><h1>Services</h1><p>Get in touch with our team to discuss equipment and service details.</p></div></div><div className="service-grid service-grid-page">{rows.map((service, i) => <article className="service-card" key={service._id || service.title}><span className="service-index">0{i + 1}</span><h3>{service.title}</h3><p>{service.description?.replace(/5\\s*%/g,'10%')}</p><a href={WA_LINK(`Hello Rashid Golo, I would like to ask about ${service.title}.`)} target="_blank" rel="noreferrer" className="text-link">Ask us <ArrowRight size={15}/></a></article>)}</div></div></main></>;
}

function PaymentPage({ settings }) {
  return <><Seo title="Lipa Mdogo Mdogo | Rashid Golo Beauty Company" description="Ask about Lipa Mdogo Mdogo at Rashid Golo Beauty Company: 10% deposit, then KSh 300 per day. Ask us for full terms." path="/lipa-mdogo-mdogo"/><main className="payment-page"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Lipa Mdogo Mdogo</b></div><div className="payment-panel"><span className="eyebrow">Payment plan</span><h1>Lipa Mdogo Mdogo</h1><p>Ask our team about this payment plan for the equipment you are interested in.</p><div className="payment-numbers"><div><strong>10%</strong><span>deposit</span></div><b className="plus">+</b><div><strong>{settings?.paymentPlan?.dailyPayment || 'KSh 300 per day'}</strong><span>payment</span></div></div><p className="terms-note">{settings?.paymentPlan?.note || 'Ask us for full terms.'}</p><a className="button button-orange button-large" href={WA_LINK('Hello Rashid Golo, please share the full terms for Lipa Mdogo Mdogo.')} target="_blank" rel="noreferrer"><MessageCircle/> Ask us on WhatsApp</a><section className="payment-disclaimer"><h2>Lipa Mdogo Mdogo terms of service</h2><h2>How the plan works</h2><p>Lipa Mdogo Mdogo is a payment option customers can ask about when purchasing equipment from Rashid Golo Beauty Company. The advertised plan starts with a 10% deposit of the agreed product price, followed by KSh 300 per day. The total price, repayment duration, eligibility and product availability must be confirmed by our team before you commit. This information is a summary, not an automatic credit approval or a complete payment agreement. Ask for a written quotation and repayment schedule so that you understand the amount due and the expected completion date. Confirm whether delivery charges are included. Keep a copy of all documents and receipts.</p><h2>Before making a payment</h2><p>Before paying, confirm delivery or collection arrangements, additional charges, late payment conditions, cancellation terms and refund rules in writing. A deposit does not guarantee approval or immediate delivery. Use only payment channels confirmed by our team and keep every receipt. If you expect difficulty making a payment, contact us promptly to discuss the options available under your agreement. You can reach us on WhatsApp or visit our showroom at Popman House, Nyakach Lane, Moi Avenue, Nairobi CBD. Read our general Terms and Conditions and request the complete Lipa Mdogo Mdogo agreement before making a deposit.</p><Link to="/terms-and-conditions">Read our general Terms and Conditions</Link></section></div></div></main></>;
}

function ContactPage({ settings }) {
  const [status, setStatus] = useState(''); const [submitting, setSubmitting] = useState(false);
  const phone = settings?.phone || '+254 208 264 705';
  const localPhone = settings?.localPhone || '0208 264 705';
  const generalEmail = 'info@rashidgolo.co.ke';
  const supportEmail = 'support@rashidgolo.co.ke';
  const address = SHOWROOM_ADDRESS;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOWROOM_PIN)}&query_place_id=${SHOWROOM_PLACE_ID}`;
  const submit = async (event) => { event.preventDefault(); const form = event.currentTarget; if (!form.reportValidity() || submitting) return; const data = Object.fromEntries(new FormData(form)); if (data.website) return; setSubmitting(true); setStatus(''); try { await api('/enquiries', { method: 'POST', body: JSON.stringify(data) }); setStatus('Thank you. Your enquiry has been received. Our team will be in touch.'); form.reset(); } catch (error) { setStatus(error.message || 'Unable to send your enquiry. Please call or WhatsApp us.'); } finally { setSubmitting(false); } };
  return <><Seo title="Contact Rashid Golo | Moi Avenue Nairobi" description="Visit Rashid Golo Beauty Company on Moi Avenue, Nairobi. Call or email for barber and salon equipment enquiries." path="/contact"/><main className="page-main"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Contact</b></div><div className="page-title-row"><div><span className="eyebrow">Get in touch</span><h1>Visit us on Moi Avenue</h1><p>Ask about products, delivery, payment plans or setting up your space.</p></div></div><div className="contact-layout"><form className="contact-form" onSubmit={submit}><h2>Send an enquiry</h2><div className="form-grid"><label>Full name<input name="name" required maxLength="100" autoComplete="name" placeholder="Your name"/></label><label>Phone number<input name="phone" type="tel" required maxLength="30" autoComplete="tel" placeholder="Your phone number"/></label><label>Email address<input name="email" type="email" maxLength="150" autoComplete="email" placeholder="you@example.com"/></label><label>Product of interest<input name="product" maxLength="160" placeholder="Product or category"/></label><label className="span-two">Message<textarea name="message" required maxLength="2000" rows="5" placeholder="How can we help?"/></label><label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off"/></label></div><button disabled={submitting} className="button button-orange">{submitting ? 'Sending…' : 'Send enquiry'} <ArrowRight size={17}/></button><p className="form-status" role="status">{status}</p><small>Your enquiry is sent securely to our team.</small></form><aside className="contact-information"><div><span className="eyebrow">Rashid Golo Beauty Company</span><h2>Come say hello.</h2></div><p><b>Location</b><br/>{address}</p><p><b>Telephone</b><br/><a href={CALL_LINK()}>{localPhone}</a><br/><a href={CALL_LINK()}>{phone}</a></p><p><b>General information &amp; enquiries</b><br/><a href={`mailto:${generalEmail}`}>{generalEmail}</a></p><p><b>Customer support</b><br/><a href={`mailto:${supportEmail}`}>{supportEmail}</a></p><p><b>Opening hours</b><br/>{settings?.hours || 'Monday to Saturday, 8:00am to 6:00pm; Sunday: awaiting confirmation'}</p><div className="contact-links"><a className="button button-orange" href={CALL_LINK()}><Phone size={16}/> Call us</a><a className="button button-outline" href={WA_LINK()} target="_blank" rel="noreferrer"><MessageCircle size={16}/> WhatsApp</a></div><iframe title="Popman House on Nyakach Lane, Nairobi" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${SHOWROOM_PIN}&z=18&output=embed`}/><a className="text-link" href={directionsUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={15}/></a></aside></div></div></main></>;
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

function AboutPage() { return <><Seo title="About Rashid Golo Beauty Company | Nairobi" path="/about"/><main className="page-main"><div className="container narrow"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>About</b></div><span className="eyebrow">About the company</span><h1>Beauty equipment, wholesale and retail.</h1><p>Rashid Golo Beauty Company supplies barber, salon and spa equipment for businesses and individuals. Our showroom is located at Popman House, Nyakach Lane, Moi Avenue, Nairobi CBD. We serve customers looking to furnish a new barbershop, upgrade an existing salon or purchase equipment for personal use. Our range includes barber chairs, salon styling chairs, shampoo and backwash units, LED mirrors, hood dryers, massage beds, pedicure chairs and barber accessories. Availability varies, so contact our team to confirm current stock and pricing.</p><p>We offer wholesale and retail supply, and customers can ask about shop setup and countrywide delivery. Our team can discuss product suitability, quantities and delivery arrangements before you place an order. Customers interested in flexible payments can enquire about Lipa Mdogo Mdogo, advertised with a 10% deposit and KSh 300 daily payments, subject to a written agreement. Visit our showroom Monday to Saturday, from 8:00 am to 6:00 pm, or call 0208 264 705. You can also email info@rashidgolo.co.ke to request a quotation or arrange a visit. We encourage customers to compare equipment and confirm delivery costs before purchasing. Our team welcomes enquiries from established businesses seeking equipment solutions. Contact us to discuss your requirements and preferred delivery arrangements.</p><Link className="button button-orange" to="/contact">Contact us <ArrowRight size={16}/></Link></div></main></>; }

function PolicyPage({ title, path, children }) { return <><Seo title={`${title} | Rashid Golo Beauty Company`} path={path}/><main className="page-main"><div className="container narrow"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>{title}</b></div><span className="eyebrow">Information</span><h1>{title}</h1><nav className="policy-links" aria-label="Company information"><Link to="/about">About us</Link><Link to="/terms-and-conditions">Terms & conditions</Link><Link to="/privacy-policy">Privacy policy</Link></nav><div className="policy-content">{children}</div></div></main></>; }
function NotFound() { return <main className="page-main"><div className="container narrow"><span className="eyebrow">Not found</span><h1>This page could not be found.</h1><Link to="/products" className="button button-orange">Browse products <ArrowRight size={16}/></Link></div></main>; }

function LoginPage() {
  const navigate = useNavigate(); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [humanToken,setHumanToken]=useState(''),[challengeKey,setChallengeKey]=useState(0);
  const login = async (event) => { event.preventDefault(); const form = event.currentTarget; setBusy(true); setError(''); try { const result = await api('/auth/login', { method: 'POST', body: JSON.stringify({...Object.fromEntries(new FormData(form)),turnstileToken:humanToken}) }); if (!result.user?.role) throw new Error('Staff access could not be verified.'); navigate('/admin/dashboard', {replace:true}); } catch (e) { setError(e.message); } finally { setBusy(false); setHumanToken(''); setChallengeKey(k=>k+1); } };
  return <main className="login-page"><Seo title="Staff login | Rashid Golo" path="/admin/login"/><form className="login-card" onSubmit={login}><Link className="brand" to="/"><span className="brand-logo brand-logo-placeholder" aria-label="Business logo not supplied">Logo</span><span>Rashid Golo<small>ADMINISTRATION</small></span></Link><h1>Staff sign in</h1><p>Sign in to manage products, website content and customer enquiries.</p><label>Email<input type="email" name="email" required autoComplete="username"/></label><label>Password<input type="password" name="password" required autoComplete="current-password"/></label>{error && <p className="error-message">{error}</p>}<Turnstile key={challengeKey} onToken={setHumanToken}/><button className="button button-orange" disabled={busy||!humanToken}>{busy ? 'Signing in…' : 'Sign in'}</button><Link to="/admin/forgot-password" className="text-link">Forgot password?</Link><Link to="/" className="text-link">Back to website</Link></form></main>;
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
      const response = await api(isInvite ? '/auth/accept-invitation' : params.get('type')==='customer'?'/customer/reset-password':'/auth/reset-password', { method: 'POST', body: JSON.stringify({ token: params.get('token'), password: data.password }) });
      setStatus(response.message);
    } catch (error) { setStatus(error.message); }
    finally { setBusy(false); }
  };
  return <main className="login-page"><Seo title={`${isInvite ? 'Accept staff invitation' : 'Reset password'} | Rashid Golo`} path={isInvite ? '/admin/accept-invitation' : '/admin/reset-password'}/><form className="login-card" onSubmit={submit}><Link className="brand" to="/"><span className="brand-logo brand-logo-placeholder" aria-label="Business logo not supplied">Logo</span><span>Rashid Golo<small>ADMINISTRATION</small></span></Link><h1>{isInvite ? 'Set up your account' : 'Choose a new password'}</h1><p>Use a password with at least 14 characters.</p><label>New password<input type="password" name="password" required minLength="14" autoComplete="new-password"/></label><label>Confirm password<input type="password" name="confirmPassword" required minLength="14" autoComplete="new-password"/></label><p className="form-status" role="status">{status}</p><button className="button button-orange" disabled={busy}>{busy ? 'Saving…' : isInvite ? 'Accept invitation' : 'Reset password'}</button><Link to="/login" className="text-link">Back to sign in</Link></form></main>;
}

function ForgotPasswordPage() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => { event.preventDefault(); setBusy(true); try { const form = event.currentTarget; const body=JSON.stringify(Object.fromEntries(new FormData(form)));const results=await Promise.allSettled([api('/auth/forgot-password',{method:'POST',body}),api('/customer/forgot-password',{method:'POST',body})]);if(results.every(r=>r.status==='rejected'))throw new Error('Unable to send reset request. Please try again.');setStatus('If an account exists, a reset link will be sent.'); } catch (error) { setStatus(error.message); } finally { setBusy(false); } };
  return <main className="login-page"><Seo title="Forgot password | Rashid Golo" path="/admin/forgot-password"/><form className="login-card" onSubmit={submit}><Link className="brand" to="/"><span className="brand-logo brand-logo-placeholder" aria-label="Business logo not supplied">Logo</span><span>Rashid Golo<small>ADMINISTRATION</small></span></Link><h1>Reset your password</h1><p>If an active account exists, we will send a reset link.</p><label>Email<input type="email" name="email" required autoComplete="email"/></label><p className="form-status" role="status">{status}</p><button className="button button-orange" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button><Link to="/login" className="text-link">Back to sign in</Link></form></main>;
}


function smB64(value) { const bytes=new Uint8Array(value); let binary=''; for(let i=0;i<bytes.length;i+=0x8000) binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000)); return btoa(binary); }
function smBuf(value) { const binary=atob(value),bytes=new Uint8Array(binary.length); for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i); return bytes.buffer; }
const smEncoder=new TextEncoder();
async function smWrapKey(pass,salt,iterations) { const material=await crypto.subtle.importKey('raw',smEncoder.encode(pass),'PBKDF2',false,['deriveKey']); return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']); }

function SecureMailPanel() {
 const [admins,setAdmins]=useState([]),[me,setMe]=useState(''),[record,setRecord]=useState(null),[privateKey,setPrivateKey]=useState(null),[signingPrivateKey,setSigningPrivateKey]=useState(null),[fingerprints,setFingerprints]=useState({});
 const [pass,setPass]=useState(''),[confirm,setConfirm]=useState(''),[items,setItems]=useState([]),[folder,setFolder]=useState('inbox');
 const [selected,setSelected]=useState(null),[clear,setClear]=useState(null),[compose,setCompose]=useState(false),[to,setTo]=useState([]);
 const [subject,setSubject]=useState(''),[body,setBody]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const iterations=310000;
 const load=async()=>{try{const [a,k,m]=await Promise.all([api('/admin/mail/secure/recipients'),api('/admin/mail/secure/keys/me'),api('/admin/mail/secure/messages?folder='+folder)]);setAdmins(a.recipients||[]);setMe(a.currentAdminId||'');setRecord(k);setItems(m.items||[]);setTo(old=>old.length?old:(a.recipients||[]).filter(x=>x.id!==a.currentAdminId&&x.keyReady).map(x=>x.id));}catch(e){setError(e.message||'Unable to load encrypted mailbox.');}};
 useEffect(()=>{load();},[folder]);
 useEffect(()=>{let live=true;Promise.all(admins.filter(x=>x.publicKey&&x.signingPublicKey).map(async x=>{const stable=JSON.stringify({encryption:{kty:x.publicKey.kty,n:x.publicKey.n,e:x.publicKey.e},signing:{kty:x.signingPublicKey.kty,n:x.signingPublicKey.n,e:x.signingPublicKey.e}});const digest=await crypto.subtle.digest('SHA-256',smEncoder.encode(stable));return [x.id,Array.from(new Uint8Array(digest)).map(v=>v.toString(16).padStart(2,'0')).join('').match(/.{1,4}/g).join(':').toUpperCase()];})).then(rows=>{if(live)setFingerprints(Object.fromEntries(rows));}).catch(()=>{});return()=>{live=false;};},[admins]);
 const setup=async(e)=>{e.preventDefault();setBusy(true);setError('');try{if(pass.length<16||pass!==confirm)throw new Error('Use matching recovery passphrases of at least 16 characters.');const pair=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:3072,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']);const signPair=await crypto.subtle.generateKey({name:'RSA-PSS',modulusLength:3072,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);const pub=await crypto.subtle.exportKey('jwk',pair.publicKey),priv=await crypto.subtle.exportKey('jwk',pair.privateKey),signPub=await crypto.subtle.exportKey('jwk',signPair.publicKey),signPriv=await crypto.subtle.exportKey('jwk',signPair.privateKey),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),wrap=await smWrapKey(pass,salt,iterations),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},wrap,smEncoder.encode(JSON.stringify({encryptionPrivateKey:priv,signingPrivateKey:signPriv})));const data={publicKey:pub,signingPublicKey:signPub,encryptedPrivateKey:smB64(cipher),privateKeyIv:smB64(iv),privateKeySalt:smB64(salt),kdfIterations:iterations};await api('/admin/mail/secure/keys/me',{method:'PUT',body:JSON.stringify(data)});setPrivateKey(await crypto.subtle.importKey('jwk',priv,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']));setSigningPrivateKey(await crypto.subtle.importKey('jwk',signPriv,{name:'RSA-PSS',hash:'SHA-256'},false,['sign']));setRecord({...data,keyReady:true});setPass('');setConfirm('');const blob=new Blob([JSON.stringify({...data,format:'rashid-golo-secure-mail-key-backup-v1'},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='rashid-golo-secure-mail-key-backup.json';a.click();URL.revokeObjectURL(url);setNotice('Encryption key created. Store the downloaded backup and recovery passphrase safely.');await load();}catch(err){setError(err.message||'Unable to create encryption key.');}finally{setBusy(false);}};
 const unlock=async(e)=>{e.preventDefault();setBusy(true);setError('');try{const wrap=await smWrapKey(pass,smBuf(record.privateKeySalt),record.kdfIterations||iterations),clearBytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(smBuf(record.privateKeyIv))},wrap,smBuf(record.encryptedPrivateKey)),jwk=JSON.parse(new TextDecoder().decode(clearBytes));setPrivateKey(await crypto.subtle.importKey('jwk',jwk.encryptionPrivateKey,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']));setSigningPrivateKey(await crypto.subtle.importKey('jwk',jwk.signingPrivateKey,{name:'RSA-PSS',hash:'SHA-256'},false,['sign']));setPass('');setNotice('Encrypted mailbox unlocked on this device.');}catch{setError('Incorrect recovery passphrase or damaged key backup.');}finally{setBusy(false);}};
 const send=async(e)=>{e.preventDefault();setBusy(true);setError('');try{if(!privateKey)throw new Error('Unlock your mailbox first.');const targets=admins.filter(x=>(to.includes(x.id)||x.id===me)&&x.keyReady&&x.publicKey&&x.signingPublicKey);if(!targets.some(x=>x.id===me)||!signingPrivateKey)throw new Error('Your encryption and signing keys are unavailable.');const recipientIds=targets.map(x=>x.id).sort();const aes=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']),iv=crypto.getRandomValues(new Uint8Array(12)),plain=smEncoder.encode(JSON.stringify({subject:subject.trim(),body:body.trim(),senderId:me,recipientIds})),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,plain),raw=await crypto.subtle.exportKey('raw',aes),wrapped=[];for(const target of targets){const pub=await crypto.subtle.importKey('jwk',target.publicKey,{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']);wrapped.push({recipientId:target.id,encryptedKey:smB64(await crypto.subtle.encrypt({name:'RSA-OAEP'},pub,raw))});}const cipherB64=smB64(cipher),ivB64=smB64(iv),signed=smEncoder.encode(JSON.stringify({iv:ivB64,ciphertext:cipherB64,recipientIds})),signature=smB64(await crypto.subtle.sign({name:'RSA-PSS',saltLength:32},signingPrivateKey,signed));await api('/admin/mail/secure/messages',{method:'POST',body:JSON.stringify({recipientIds,ciphertext:cipherB64,iv:ivB64,signature,wrappedKeys:wrapped})});setSubject('');setBody('');setCompose(false);setFolder('sent');setNotice('Encrypted message sent. The server stores ciphertext only.');}catch(err){setError(err.message||'Unable to send encrypted message.');}finally{setBusy(false);}};
 const open=async(item)=>{setSelected(item);setClear(null);setError('');try{if(!privateKey)throw new Error('Unlock your mailbox first.');if(!item.encryptedKey)throw new Error('No key envelope is available for this administrator.');const senderId=item.sender?._id||item.sender?.id,recipientIds=(item.recipients||[]).map(x=>x._id||x.id).sort();const signingKey=await crypto.subtle.importKey('jwk',item.sender?.secureMailSigningPublicKey,{name:'RSA-PSS',hash:'SHA-256'},false,['verify']);const signed=smEncoder.encode(JSON.stringify({iv:item.iv,ciphertext:item.ciphertext,recipientIds}));const valid=await crypto.subtle.verify({name:'RSA-PSS',saltLength:32},signingKey,smBuf(item.signature),signed);if(!valid)throw new Error('Sender signature verification failed. Do not trust this message.');const raw=await crypto.subtle.decrypt({name:'RSA-OAEP'},privateKey,smBuf(item.encryptedKey)),aes=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']),plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(smBuf(item.iv))},aes,smBuf(item.ciphertext));const payload=JSON.parse(new TextDecoder().decode(plain));if(payload.senderId!==senderId||JSON.stringify([...(payload.recipientIds||[])].sort())!==JSON.stringify(recipientIds))throw new Error('Message identity check failed. Do not trust this message.');setClear(payload);if(folder==='inbox'&&!item.read)await api('/admin/mail/secure/messages/'+item.id+'/read',{method:'PATCH'});}catch(err){setError(err.message||'Unable to decrypt this message.');}};
 return <section className="admin-panel secure-mail-panel"><div className="admin-mail-compose-head"><div><h2>Encrypted administrator messages</h2><p className="admin-disclaimer">Private messages between authorised administrator devices. Separate from ordinary email.</p></div><div className="admin-mail-actions"><button type="button" className="button button-outline" onClick={load}>Refresh</button><button type="button" className="button button-orange" onClick={()=>{setSelected(null);setClear(null);setCompose(true);}}>New encrypted message</button></div></div>
 <p className="secure-mail-warning"><b>End-to-end encryption:</b> Subject and message body are encrypted in your browser. The server stores ciphertext and recipient-specific key envelopes only. Keep your recovery passphrase safe; it cannot be reset. Verify each recipient's key fingerprint with them through a separate trusted channel before sending confidential information.</p>
 {error&&<p className="admin-message" role="alert">{error}</p>}{notice&&<p className="admin-message" role="status">{notice}</p>}
 {!record?.keyReady?<form className="admin-mail-compose secure-mail-key-form" onSubmit={setup}><h3>Create your encryption key</h3><p>Choose a unique recovery passphrase of at least 16 characters. It is not sent to the server.</p><label>Recovery passphrase<input type="password" required minLength="16" value={pass} onChange={e=>setPass(e.target.value)}/></label><label>Confirm passphrase<input type="password" required minLength="16" value={confirm} onChange={e=>setConfirm(e.target.value)}/></label><button className="button button-orange" disabled={busy}>{busy?'Creating key…':'Create key & download backup'}</button></form>
 :!privateKey?<form className="admin-mail-compose secure-mail-key-form" onSubmit={unlock}><h3>Unlock encrypted mailbox</h3><p>Enter your recovery passphrase to decrypt your private key on this device.</p><label>Recovery passphrase<input type="password" required value={pass} onChange={e=>setPass(e.target.value)}/></label><button className="button button-orange" disabled={busy}>{busy?'Unlocking…':'Unlock mailbox'}</button></form>
 :<><div className="secure-mail-status"><b>Unlocked on this device</b><button type="button" className="button button-outline" onClick={()=>{setPrivateKey(null);setSigningPrivateKey(null);setSelected(null);setClear(null);}}>Lock mailbox</button></div><div className="admin-mail-bulk-toolbar"><label>Folder<select value={folder} onChange={e=>{setFolder(e.target.value);setSelected(null);setClear(null);}}><option value="inbox">Encrypted inbox</option><option value="sent">Sent encrypted</option></select></label></div>
 {compose?<form className="admin-mail-compose" onSubmit={send}><h3>New encrypted message</h3><fieldset className="secure-mail-recipients"><legend>Recipients</legend>{admins.filter(x=>x.id!==me).map(x=><label key={x.id}><input type="checkbox" disabled={!x.keyReady} checked={to.includes(x.id)} onChange={e=>setTo(old=>e.target.checked?[...old,x.id]:old.filter(id=>id!==x.id))}/><span>{x.name} · {x.email}{!x.keyReady?' (key not registered)':''}{x.keyReady&&<small className='secure-mail-fingerprint'>Fingerprint: {fingerprints[x.id]||'calculating…'}</small>}</span></label>)}</fieldset><label>Subject<input required maxLength="200" value={subject} onChange={e=>setSubject(e.target.value)}/></label><label>Message<textarea required rows="8" maxLength="50000" value={body} onChange={e=>setBody(e.target.value)}/></label><div className="admin-mail-actions"><button className="button button-orange" disabled={busy}>{busy?'Encrypting…':'Encrypt and send'}</button><button type="button" className="button button-outline" onClick={()=>setCompose(false)}>Cancel</button></div></form>
 :selected?<article className="admin-mail-reading"><button type="button" className="button button-outline" onClick={()=>{setSelected(null);setClear(null);}}>← Back</button>{clear?<><h3>{clear.subject}</h3><p><b>From:</b> {selected.sender?.name} · {selected.sender?.email}</p><p><b>Sender key fingerprint:</b> <span className="secure-mail-fingerprint">{fingerprints[selected.sender?._id||selected.sender?.id]||'Not available'}</span></p><p><b>Received:</b> {new Date(selected.createdAt).toLocaleString()}</p><div className="secure-mail-decrypted-body">{clear.body}</div></>:<p>Decrypting message…</p>}</article>
 :<div className="admin-mail-list">{items.length?items.map(item=><button type="button" className="admin-mail-row" key={item.id} onClick={()=>open(item)}><span className="admin-mail-row-from">{folder==='sent'?'You':item.sender?.name||item.sender?.email}</span><span className="admin-mail-row-subject">End-to-end encrypted message</span><span className="admin-mail-row-preview">{folder==='sent'?'To: '+(item.recipients||[]).map(x=>x.name).join(', '):'Encrypted content · recipients only'}</span><time>{new Date(item.createdAt).toLocaleString()}</time></button>):<p className="admin-empty">No encrypted messages here.</p>}</div>}</>}
 <p className="admin-disclaimer">Text-only encrypted messages are supported in this first version. Attachments and external recipients are not yet supported in secure mode.</p></section>;
}

function AdminMail({ onMailActivity }) {
  const [mailboxes,setMailboxes]=useState([]);
  const [mailbox,setMailbox]=useState('info@rashidgolo.co.ke');
  const [folder,setFolder]=useState('inbox');
  const [items,setItems]=useState([]);
  const [selected,setSelected]=useState(null);
  const [selectedIds,setSelectedIds]=useState([]);
  const [unread,setUnread]=useState(0);
  const [query,setQuery]=useState('');
  const [readFilter,setReadFilter]=useState('all');
  const [bulkAction,setBulkAction]=useState('');
  const [compose,setCompose]=useState(false);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const [error,setError]=useState('');
  const [signerName,setSignerName]=useState('');
  const [designation,setDesignation]=useState('');
  const [signature,setSignature]=useState('');
  const [secureMode,setSecureMode]=useState(false);
  const refresh=async()=>{
    try {
      const [boxResult,listResult]=await Promise.all([
        mailboxes.length?Promise.resolve({mailboxes}):api('/admin/mail/mailboxes'),
        api('/admin/mail/messages?mailbox='+encodeURIComponent(mailbox)+'&folder='+encodeURIComponent(folder)+'&q='+encodeURIComponent(query.trim())+'&read='+encodeURIComponent(readFilter))
      ]);
      if(!mailboxes.length)setMailboxes(boxResult.mailboxes||boxResult.items||[]);
      setItems(listResult.items||[]);
      setUnread(Number(listResult.unread)||0);
      setError('');
    } catch(e){setError(e.message||'Unable to load Rashid Mail.');}
  };
  useEffect(()=>{refresh();const timer=window.setInterval(refresh,30000);return()=>window.clearInterval(timer);},[mailbox,folder,query,readFilter]);
  const openMessage=async(item)=>{
    setSelected(item);
    try{const result=await api('/admin/mail/messages/'+item._id);setSelected(result.item);refresh();onMailActivity?.();}catch(e){setError(e.message);}
  };
  const move=async(id,nextFolder)=>{
    try{await api('/admin/mail/messages/'+id+'/folder',{method:'PATCH',body:JSON.stringify({folder:nextFolder})});setSelected(null);setNotice('Message moved.');refresh();onMailActivity?.();}catch(e){setError(e.message);}
  };
  const toggleSelected=(id,checked)=>setSelectedIds(current=>checked?[...new Set([...current,id])]:current.filter(value=>value!==id));
  const applyBulk=async(action,all=false)=>{
    if(!action)return;
    const ids=all?[]:selectedIds;
    if(!all&&!ids.length){setError('Select at least one message first.');return;}
    const scope=all?'all messages in this mailbox and folder':ids.length===1?'the selected message':ids.length+' selected messages';
    const label={read:'mark as read',unread:'mark as unread',archive:'archive',trash:'move to Trash'}[action];
    if(!window.confirm('Are you sure you want to '+label+' '+scope+'?'))return;
    setBusy(true);setError('');setNotice('');
    try{
      const result=await api('/admin/mail/messages/bulk',{method:'PATCH',body:JSON.stringify({mailbox,folder,action,ids,all})});
      setSelectedIds([]);setSelected(null);setNotice(result.message||'Bulk action completed.');await refresh();onMailActivity?.();
    }catch(e){setError(e.message||'Bulk action failed.');}
    finally{setBusy(false);}
  };
  const send=async(event)=>{
    event.preventDefault();setBusy(true);setError('');setNotice('');
    try{
      const form=event.currentTarget,values=Object.fromEntries(new FormData(form));
      const bodyText=String(values.text||'').trim();
      const signatureText=['Regards,',signerName.trim(),designation.trim()].filter(Boolean).join('\n');
      const text=[bodyText,signatureText].filter(Boolean).join('\n\n');
      const safe=(value)=>String(value||'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
      const html='<div style="font-family:Arial,sans-serif;color:#222;line-height:1.6;white-space:pre-wrap">'+safe(bodyText).replace(/\n/g,'<br>')+'</div><br><div style="font-family:Arial,sans-serif;color:#222"><p style="margin:0 0 8px">Regards,</p>'+(signature.trim()?'<div style="font-family:cursive;font-style:italic;font-size:25px;color:#292929">'+safe(signature.trim())+'</div>':'')+'<strong>'+safe(signerName.trim())+'</strong><br><span>'+safe(designation.trim())+'</span><br><img src="https://res.cloudinary.com/wqun27do/image/upload/v1798523930/WhatsApp_Image_2026-12-28_at_22.36.17.jpg" alt="Rashid Golo Beauty Company" width="112" style="display:block;width:112px;max-width:112px;height:auto;margin-top:9px"></div>';
      const result=await api('/admin/mail/send',{method:'POST',body:JSON.stringify({...values,mailbox,text,html,cc:values.cc?values.cc.split(',').map(x=>x.trim()).filter(Boolean):[],bcc:values.bcc?values.bcc.split(',').map(x=>x.trim()).filter(Boolean):[]})});
      setCompose(false);setFolder('sent');setNotice(result.message||'Email sent.');refresh();
    }catch(e){setError(e.message||'Unable to send email.');}
    finally{setBusy(false);}
  };
  const restore=async(id)=>{try{await api('/admin/mail/messages/'+id+'/restore',{method:'POST'});setSelected(null);refresh();onMailActivity?.();}catch(e){setError(e.message);}};
  const allVisibleSelected=items.length>0&&items.every(item=>selectedIds.includes(item._id));
  const exportMessage=(format)=>{
    if(!selected)return;
    const escape=(value)=>String(value||'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    const body=selected.html||'<pre style="white-space:pre-wrap;font-family:Arial,sans-serif">'+escape(selected.text||'')+'</pre>';
    const html='<!doctype html><html><head><meta charset="utf-8"><title>'+escape(selected.subject||'Email')+'</title><style>body{font:12pt Arial,sans-serif;color:#222;margin:36px}h1{font-size:18pt}p{margin:6px 0}.meta{border-bottom:1px solid #ddd;padding-bottom:14px;margin-bottom:20px}</style></head><body><h1>'+escape(selected.subject||'(no subject)')+'</h1><div class="meta"><p><b>From:</b> '+escape(selected.from)+'</p><p><b>To:</b> '+escape((selected.to||[]).join(', '))+'</p><p><b>Date:</b> '+escape(new Date(selected.receivedAt||selected.sentAt||selected.createdAt).toLocaleString())+'</p></div>'+body+'</body></html>';
    const filename=(selected.subject||'email').replace(/[^a-z0-9-_]+/gi,'-').slice(0,60)||'email';
    if(format==='word'){const blob=new Blob(['\ufeff',html],{type:'application/msword'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename+'.doc';a.click();URL.revokeObjectURL(url);}
    else {const win=window.open('','_blank');if(!win){setError('Allow pop-ups to print or save this email as PDF.');return;}win.document.open();win.document.write(html);win.document.close();win.focus();win.onload=()=>win.print();}
  };
  if(secureMode) return <div className="admin-mail"><div className="admin-mail-toolbar"><button type="button" className="button button-outline" onClick={()=>setSecureMode(false)}>← Back to regular email</button></div><SecureMailPanel/></div>;
  return <div className="admin-mail">
    <div className="admin-mail-toolbar">
      <label>Mailbox<select value={mailbox} onChange={e=>{setMailbox(e.target.value);setSelected(null);setSelectedIds([]);}}>{mailboxes.map(box=><option key={box.address} value={box.address}>{box.address}</option>)}</select></label>
      <label className={"admin-mail-folder folder-"+folder}>Folder<select value={folder} onChange={e=>{setFolder(e.target.value);setSelected(null);setSelectedIds([]);}}>{['inbox','sent','outbox','drafts','spam','trash','archive'].map(x=><option key={x} value={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}</select></label>
      <label className="admin-mail-search">Search<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search emails"/></label>
      <button type="button" className="button button-orange" onClick={()=>{setSelected(null);setCompose(true);}}>Compose email</button>
      <button type="button" className="button button-outline" onClick={()=>setSecureMode(true)}>Encrypted messages</button><button type="button" className="button button-outline" onClick={refresh}>Refresh</button>
    </div>
    {notice&&<p className="admin-message" role="status">{notice}</p>}
    {error&&<p className="admin-message" role="alert">{error}</p>}
    {compose?<form className="admin-panel admin-mail-compose" onSubmit={send}>
      <div className="admin-mail-compose-head"><h2>New message</h2><button type="button" className="button button-outline" onClick={()=>setCompose(false)}>Cancel</button></div>
      <label>From<select value={mailbox} onChange={e=>setMailbox(e.target.value)}>{mailboxes.map(box=><option key={box.address} value={box.address}>{box.address}</option>)}</select></label>
      <label>To<input name="to" type="email" required placeholder="recipient@example.com"/></label>
      <label>CC (comma separated)<input name="cc" placeholder="Optional"/></label>
      <label>BCC (comma separated)<input name="bcc" placeholder="Optional"/></label>
      <label>Subject<input name="subject" required maxLength="998"/></label>
      <label>Message<textarea name="text" rows="9" required maxLength="100000"/></label>
      <section className="admin-mail-signature">
        <h3>Email signature</h3><p>Your sign-off is added automatically to every message sent from this composer.</p>
        <label>Full name<input value={signerName} onChange={e=>setSignerName(e.target.value)} required placeholder="Your name"/></label>
        <label>Designation / job title<input value={designation} onChange={e=>setDesignation(e.target.value)} required placeholder="e.g. Sales Manager"/></label>
        <label>Virtual signature (type your name)<input value={signature} onChange={e=>setSignature(e.target.value)} placeholder="Type your signature"/></label>
        <div className="admin-mail-signature-preview"><span>Regards,</span><strong className="admin-mail-script">{signature||signerName||'Your signature'}</strong><b>{signerName||'Your name'}</b><small>{designation||'Your designation'}</small><img src="https://res.cloudinary.com/wqun27do/image/upload/v1798523930/WhatsApp_Image_2026-12-28_at_22.36.17.jpg" alt="Rashid Golo Beauty Company logo"/></div>
      </section>
      <button className="button button-orange" disabled={busy}>{busy?'Sending…':'Send email'}</button>
    </form>:selected?<article className="admin-panel admin-mail-reading">
      <div className="admin-mail-compose-head"><button className="button button-outline" onClick={()=>setSelected(null)}>← Back to messages</button><div className="admin-mail-actions"><button type="button" className="button button-outline" onClick={()=>exportMessage('word')}>Download Word</button><button type="button" className="button button-outline" onClick={()=>exportMessage('pdf')}>Download PDF</button>{folder==='trash'?<button className="button button-outline" onClick={()=>restore(selected._id)}>Restore</button>:<><button className="button button-outline" onClick={()=>move(selected._id,'archive')}>Archive</button><button className="button button-outline" onClick={()=>move(selected._id,'trash')}>Trash</button></>}</div></div>
      <h2>{selected.subject||'(no subject)'}</h2><p><b>From:</b> {selected.from}</p><p><b>To:</b> {(selected.to||[]).join(', ')}</p>{selected.cc?.length>0&&<p><b>CC:</b> {selected.cc.join(', ')}</p>}
      <div className="admin-mail-body">{selected.text||''}{selected.html&&!selected.text&&<p>HTML email content is stored. Plain-text preview is unavailable.</p>}</div>
    </article>:<div className="admin-panel admin-mail-list">
      <div className="admin-mail-list-heading"><h2>{folder[0].toUpperCase()+folder.slice(1)}</h2><span>{unread} unread</span></div>
      <div className="admin-mail-bulk-toolbar">
        <label>Show<select value={readFilter} onChange={e=>{setReadFilter(e.target.value);setSelectedIds([]);}}><option value="all">All messages</option><option value="unread">Unread messages</option><option value="read">Read messages</option></select></label>
        <label className="admin-mail-select-all"><input type="checkbox" checked={allVisibleSelected} onChange={e=>setSelectedIds(e.target.checked?items.map(item=>item._id):[])}/> Select visible ({items.length})</label>
        <label>Selected action<select value={bulkAction} onChange={e=>setBulkAction(e.target.value)}><option value="">Choose action…</option><option value="read">Mark selected as read</option><option value="unread">Mark selected as unread</option><option value="archive">Archive selected</option><option value="trash">Delete selected (move to Trash)</option></select></label>
        <button type="button" className="button button-outline" disabled={busy||!selectedIds.length||!bulkAction} onClick={()=>applyBulk(bulkAction,false)}>Apply to selected</button>
        <details className="admin-mail-all-actions"><summary>All messages</summary><div><button type="button" disabled={busy} onClick={()=>applyBulk('read',true)}>Mark all as read</button><button type="button" disabled={busy} onClick={()=>applyBulk('unread',true)}>Mark all as unread</button><button type="button" disabled={busy} onClick={()=>applyBulk('archive',true)}>Archive all</button><button type="button" disabled={busy} onClick={()=>applyBulk('trash',true)}>Delete all (move to Trash)</button></div></details>
      </div>
      {items.length?items.map(item=><div className="admin-mail-row-wrap" key={item._id}><input className="admin-mail-row-check" type="checkbox" aria-label={'Select message '+(item.subject||item.from)} checked={selectedIds.includes(item._id)} onChange={e=>toggleSelected(item._id,e.target.checked)}/><button type="button" className={'admin-mail-row '+(!item.isRead?'unread':'')} onClick={()=>openMessage(item)}><span className="admin-mail-row-from">{item.from}</span><span className="admin-mail-row-subject">{item.subject||'(no subject)'}</span><span className="admin-mail-row-preview">{item.preview||''}</span><time>{new Date(item.receivedAt||item.sentAt||item.createdAt).toLocaleString()}</time></button></div>):<p className="admin-empty">No messages match this view.</p>}
    </div>}
  </div>;
}
const ADMIN_TABS = [ ['overview','Overview'], ['products','Products'], ['categories','Categories'], ['advertisements','Advertisements'], ['tickers','Ticker messages'], ['media','Media library'], ['services','Services'], ['orders','Quote orders'], ['enquiries','Enquiries'], ['bookings','Bookings'], ['payments','Payments'], ['users','Staff & roles'], ['audit-logs','Audit log'], ['settings','Website settings'], ['sheets-sync','Google Sheets sync'], ['mail','Rashid Mail'] ];
function AdminRouteGuard() {
  const location = useLocation();
  const [state,setState] = useState('checking');
  useEffect(()=>{
    let active=true;
    setState('checking');
    api('/auth/session').then(({user})=>{
      if(!active)return;
      setState(user && user.role !== 'customer' && user.id ? 'allowed' : 'denied');
    }).catch(error=>{if(active)setState(error.status===401?'guest':'error');});
    return()=>{active=false;};
  },[location.pathname]);
  if(state==='guest')return <ClientRedirect to="/login" state={{from:location.pathname}} message="Redirecting to sign in…"/>;
  if(state==='denied')return <main className="login-page"><section className="login-card"><h1>You don't have access.</h1><p>Administration is available only to authorised staff.</p><Link to="/">Back to shopping</Link></section></main>;
  if(state==='error')return <main className="login-page"><section className="login-card"><p>Unable to verify your access. Please try again.</p><button onClick={()=>window.location.reload()}>Try again</button></section></main>;
  if(state!=='allowed')return <main className="login-page"><section className="login-card"><p role="status">Verifying staff access…</p></section></main>;
  return <AdminPage/>;
}

function AdminPage() {
  const navigate = useNavigate(); const [me, setMe] = useState(null); const [tab, setTab] = useState('overview'); const [data, setData] = useState([]); const [counts, setCounts] = useState({}); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(true); const [categories, setCategories] = useState([]); const [panelProducts,setPanelProducts]=useState([]); const [adOpen,setAdOpen]=useState(false); const [mailUnread,setMailUnread]=useState(0);
  const load = async (currentTab = tab) => { setBusy(true); setMessage(''); try { const user = await api('/auth/session'); if(user.user?.role==='customer'){setMe(null);setMessage("You don't have access.");setBusy(false);return;} setMe(user.user); const stats = await api('/admin/dashboard'); setCounts(stats.counts || {}); const panelKey = ({'panel-live':'liveBanner','panel-flip':'flipBanner','panel-planner':'shopPlanner'})[currentTab]; const path = { products: '/admin/products', categories: '/admin/categories?limit=100', advertisements: '/admin/advertisements', tickers: '/admin/tickers', media: '/admin/media', services: '/admin/services', orders: '/admin/orders', enquiries: '/admin/enquiries', bookings: '/admin/bookings', payments: '/admin/payments', users: '/admin/users', 'audit-logs': '/admin/audit-logs', settings: '/admin/settings', 'sheets-sync': '/admin/sheets-sync/status' }[currentTab]; if (panelKey) { const result = await api('/admin/home-panels/' + panelKey); setData([result.config || {}]); const productResult = await api('/products?limit=100'); setPanelProducts(productResult.items || []); const categoryResult = await api('/categories'); setCategories(categoryResult.items || []); } else if (path) { const result = await api(path); if(currentTab==='categories'){const all=[...(result.items||[])];const total=Number(result.total??result.pagination?.total??all.length);for(let page=2;all.length<total&&page<=100;page++){const next=await api('/admin/categories?limit=100&page='+page);const rows=next.items||[];if(!rows.length)break;all.push(...rows);}setData(all);setCategories(all);}else setData(currentTab === 'settings' ? [result.settings] : currentTab === 'sheets-sync' ? [result.sync] : result.items || []); } else setData([]); if (currentTab === 'products') { const result = await api('/categories'); setCategories(result.items || []); } } catch (error) { if (error.status === 401) navigate('/login', {replace:true}); else setMessage(error.message); } finally { setBusy(false); } };
  useEffect(() => { load(tab); }, [tab]);
  const logout = async () => { try { await api('/auth/logout', { method: 'POST' }); } finally { navigate('/login'); } };
  const has = (permission) => me?.role === 'super-admin' || me?.permissions?.includes(permission) || me?.permissions?.includes('*') || (permission.endsWith('.view') && me?.permissions?.includes(permission.slice(0,-5)+'.edit')) || (permission.startsWith('home.categories.') && me?.permissions?.includes('categories.manage'));
  const save = async (event) => { event.preventDefault(); const form = event.currentTarget; const formData = new FormData(form); const body = Object.fromEntries(formData); for (const name of ['priceOnRequest','featured','published','enabled']) { const input = form.elements.namedItem(name); if (input?.type === 'checkbox') body[name] = input.checked; } for (const name of ['offerPrice','originalPrice']) if (Object.hasOwn(body,name)) body[name]=body[name]===''?null:Number(body[name]); if(body.offerPrice!==null&&body.offerPrice!==undefined&&body.offerPrice<=0){setMessage('Offer price must be greater than zero.');return;} if(tab==='advertisements'&&body.originalPrice&&(!body.offerPrice||body.originalPrice<=body.offerPrice)){setMessage('Original price must be higher than the offer price.');return;} if(tab==='products'){if(body.price!==''){body.price=Number(body.price);if(!Number.isFinite(body.price)||body.price<=0){setMessage('Selling price must be greater than zero.');return;}body.priceOnRequest=false;}if(body.originalPrice===null&&body._id)delete body.originalPrice;if(body.originalPrice!=null&&body.price>0&&body.originalPrice<body.price){setMessage('Original price cannot be lower than selling price.');return;}} for (const name of ['startsAt','endsAt']) { if (body[name] === '') delete body[name]; else if (body[name]) body[name] = new Date(body[name]).toISOString(); } try { if (body.specifications) { const raw=body.specifications.trim(); body.specifications=raw.startsWith('{')?JSON.parse(raw):Object.fromEntries(raw.split(/\r?\n/).filter(Boolean).map(line=>{const i=line.indexOf(':');if(i<1||!line.slice(i+1).trim())throw Error('Use one specification per line: Label: value');return [line.slice(0,i).trim(),line.slice(i+1).trim()];})); } } catch { setMessage('Invalid product JSON.'); return; } if (body.keyFeatures) body.keyFeatures = body.keyFeatures.split(/\r?\n/).map(x=>x.trim()).filter(Boolean); if(tab==='categories'){const imageUrl=String(body.categoryImageUrl||'').trim();const imageAlt=String(body.categoryImageAlt||body.name||'').trim();delete body.categoryImageUrl;delete body.categoryImageAlt;body.image={...(data.find(category=>category._id===body._id)?.image||{}),url:imageUrl,alt:imageAlt};} const id = body._id; delete body._id; const toggleFeatured = async (item) => { try { await api('/admin/products/'+item._id,{method:'PATCH',body:JSON.stringify({featured:!item.featured})}); setSelected(current=>current?._id===item._id?{...current,featured:!item.featured}:current); setMessage(item.featured?'Removed from featured products.':'Added to featured products.'); load(tab); } catch(error) { setMessage(error.message); } };
  const endpoint = { products: '/admin/products', categories: '/admin/categories', advertisements: '/admin/advertisements', tickers: '/admin/tickers', services: '/admin/services' }[tab]; if (!endpoint) return; try { await api(id ? `${endpoint}/${id}` : endpoint, { method: id ? 'PATCH' : 'POST', body: JSON.stringify(body) }); setMessage('Saved.'); load(tab); } catch (error) { setMessage(error.message); } };
  const remove = async (endpoint, id) => { if (!window.confirm('Delete this item? This action may not be reversible.')) return; try { await api(`${endpoint}/${id}`, { method: 'DELETE' }); setMessage('Item deleted.'); load(tab); } catch (error) { setMessage(error.message); } };
  const permissionByTab = { products: 'products.view', 'panel-live': 'home.live.view', 'panel-flip': 'home.flip.view', 'panel-planner': 'home.planner.view', categories: 'home.categories.view', advertisements: 'ads.view', tickers: 'ads.view', media: 'media.manage', orders: 'orders.view', enquiries: 'enquiries.view', bookings: 'bookings.manage', payments: 'payments.view', users: 'users.manage', 'audit-logs': 'users.manage', settings: 'settings.manage', services: 'settings.manage', 'sheets-sync': 'sheets.sync', mail: 'mail.view' };
  const permittedTabs = ADMIN_TABS.filter(([id]) => id === 'overview' || has(permissionByTab[id] || 'reports.view'));
  const refreshMailUnread=async()=>{try{const result=await api('/admin/mail/messages?mailbox='+encodeURIComponent('admin@rashidgolo.co.ke')+'&folder=inbox&limit=1');setMailUnread(Number(result.unread)||0);}catch{}};
  useEffect(()=>{if(!me||!has('mail.view'))return;let active=true;const poll=async()=>{try{const result=await api('/admin/mail/messages?mailbox='+encodeURIComponent('admin@rashidgolo.co.ke')+'&folder=inbox&limit=1');if(active)setMailUnread(Number(result.unread)||0);}catch{}};poll();const timer=window.setInterval(poll,30000);return()=>{active=false;window.clearInterval(timer);};},[me]);
  const [bannerOpen,setBannerOpen]=useState(false);
  const panelTabs=[['panel-live','01 · Main banner'],['panel-flip','02 · Spotlight banner'],['panel-planner','03 · Shop planner banner']].filter(([id])=>has(permissionByTab[id]));
  if (!me) return <main className="login-page"><section className="login-card"><p role="status">{message || 'Verifying staff access…'}</p>{message && <><button className="button button-orange" onClick={()=>load(tab)}>Try again</button><Link to="/">Back to shopping</Link></>}</section></main>;
  return <main className="admin-shell"><Seo title="Administration | Rashid Golo" path="/admin/dashboard"/><aside className="admin-sidebar"><Link className="brand" to="/"><span className="brand-logo brand-logo-placeholder" aria-label="Business logo not supplied">Logo</span><span>Rashid Golo<small>ADMIN</small></span></Link><div className="admin-user"><span>{me?.name?.slice(0,1) || 'R'}</span><div><b>{me?.name || 'Staff'}</b><small>{me?.role || 'Loading account'}</small></div></div><nav>{permittedTabs.filter(([id])=>id!=='tickers').map(([id,label])=>id==='advertisements'?<div key={id} className="admin-promotion-nav"><button type="button" className={'admin-promotion-heading '+(tab===id?'active':'')} onClick={()=>{setTab(id);setAdOpen(true);}}><span>Advertisements</span></button><button type="button" className="admin-promotion-toggle" aria-expanded={adOpen} aria-label={adOpen?'Collapse advertisement menu':'Expand advertisement menu'} onClick={()=>setAdOpen(v=>!v)}>{adOpen?'−':'+'}</button>{adOpen&&<div className="admin-promotion-links"><button type="button" className="admin-promotion-heading" aria-expanded={bannerOpen} onClick={()=>setBannerOpen(v=>!v)}>Banners <span>{bannerOpen?'−':'+'}</span></button>{bannerOpen&&panelTabs.map(([key,name])=><button key={key} className={tab===key?'active':''} onClick={()=>setTab(key)}>{name}</button>)}{has(permissionByTab.tickers)&&<button className={tab==='tickers'?'active':''} onClick={()=>setTab('tickers')}>Moving announcements</button>}</div>}</div>:<div key={id}><button className={tab===id?'active':''} onClick={()=>setTab(id)}>{label}{id==='mail'&&mailUnread>0&&<span className="admin-mail-unread-dot" role="status" aria-label={mailUnread+' unread mail'} title={mailUnread+' unread mail'}/>}</button></div>)}</nav><button className="admin-logout" onClick={logout}>Sign out</button></aside><section className="admin-main"><header className="admin-topbar"><div><span className="eyebrow">Management workspace</span><h1>{ADMIN_TABS.find(([id]) => id === tab)?.[1]||panelTabs.find(([id])=>id===tab)?.[1]}</h1></div><div className="admin-topbar-actions"><a className="button button-outline admin-manual-link" href="/docs/Rashid_Golo_Admin_and_Customer_User_Manual.pdf" target="_blank" rel="noopener noreferrer" download><CircleHelp size={15}/> Admin manual (PDF)</a><Link className="button button-outline" to="/" target="_blank">View website <ArrowUpRight size={15}/></Link></div></header>{message && <div className="admin-message">{message}</div>}{busy ? <div className="admin-loading">Loading administration data…</div> : tab === 'overview' ? <div className="admin-content"><div className="stats-grid">{[['Products', counts.products || 0], ['Active products', counts.activeProducts || 0], ['Featured', counts.featured || 0], ['New enquiries', counts.newEnquiries || 0], ['Enquiries', counts.enquiries || 0], ['Quote orders', counts.orders || 0], ['Booking requests', counts.bookings || 0], ['Active ads', counts.ads || 0], ['WhatsApp clicks', counts.whatsappClicks || 0], ['Call clicks', counts.callClicks || 0], ['Payment records', counts.payments || 0], ['Tracked events · 30 days', counts.events30d || 0]].map(([label, value]) => <div className="stat-card" key={label}><span>{label}</span><b>{value}</b></div>)}</div><div className="admin-panel"><h2>Recent enquiries</h2><DataTable items={counts.recentEnquiries || []} fields={['name', 'phone', 'product', 'status']} empty="No enquiries yet." /></div><p className="admin-disclaimer">Activity metrics count tracked website events. They are not confirmed sales.</p></div> : tab === 'mail' ? <AdminMail onMailActivity={refreshMailUnread}/> : tab.startsWith('panel-') ? <HomePanelEditor key={tab} panel={({'panel-live':'liveBanner','panel-flip':'flipBanner','panel-planner':'shopPlanner'})[tab]} config={data[0] || {}} products={panelProducts} categories={categories} has={has} /> : <AdminEditor tab={tab} items={data} categories={categories} save={save} remove={remove} has={has} busy={busy} setBusy={setBusy} setMessage={setMessage} setData={setData} setCategories={setCategories} />}</section></main>;
}


function HomePanelEditor({ panel, config, products, categories, has }) {
 const [enabled,setEnabled]=useState(config.enabled!==false);
 const [selected,setSelected]=useState(config.productIds||config.categoryIds||[]);
 const [selectionMode,setSelectionMode]=useState(config.selectionMode||((config.productIds||[]).length?'selected':'all'));
 const [interval,setIntervalMs]=useState(config.intervalMs||(panel==='flipBanner'?9000:6000));
 const [sortOrder,setSortOrder]=useState(config.sortOrder||1),[startsAt,setStartsAt]=useState(config.startsAt?String(config.startsAt).slice(0,16):''),[endsAt,setEndsAt]=useState(config.endsAt?String(config.endsAt).slice(0,16):'');
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 const isCategory=panel==='categories';
 const permission=isCategory?'home.categories.edit':panel==='liveBanner'?'home.live.edit':panel==='flipBanner'?'home.flip.edit':'home.planner.edit';
 useEffect(()=>{setEnabled(config.enabled!==false);setSelected(config.productIds||config.categoryIds||[]);setSelectionMode(config.selectionMode||((config.productIds||[]).length?'selected':'all'));setIntervalMs(config.intervalMs||(panel==='flipBanner'?9000:6000));setSortOrder(config.sortOrder||1);setStartsAt(config.startsAt?String(config.startsAt).slice(0,16):'');setEndsAt(config.endsAt?String(config.endsAt).slice(0,16):'');},[config,panel]);
 const choices=isCategory?categories:products;
 const save=async()=>{setBusy(true);setMessage('');try{const body={enabled,sortOrder,startsAt:startsAt?new Date(startsAt).toISOString():null,endsAt:endsAt?new Date(endsAt).toISOString():null};if(isCategory)body.categoryIds=selected;else {body.productIds=selected;body.selectionMode=selectionMode;}if(!isCategory&&panel!=='shopPlanner')body.intervalMs=Number(interval);await api('/admin/home-panels/'+panel,{method:'PATCH',body:JSON.stringify(body)});setMessage('Section settings saved. Refresh the homepage to see the changes.');}catch(error){setMessage(error.message);}finally{setBusy(false);}};
 const titles={liveBanner:'Panel 1 · Live product banner',flipBanner:'Panel 2 · Flipping product banner',shopPlanner:'Panel 3 · Plan your shop',categories:'Shop by category'};
 return <div className="admin-content"><div className="admin-panel"><div className="admin-toolbar"><div><h2>{titles[panel]||'Homepage section'}</h2><p className="admin-disclaimer">Choose content, visibility and display order for this section only. Saving does not change the other banners.</p></div><Link className="button button-outline" to="/" target="_blank">Preview website <ArrowUpRight size={15}/></Link></div><div className="admin-form">
 <label><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/> Show this section</label>
 <label>Display order<input type="number" min="0" max="100" value={sortOrder} onChange={e=>setSortOrder(Number(e.target.value)||0)}/></label><label>Schedule start (optional)<input type="datetime-local" value={startsAt} onChange={e=>setStartsAt(e.target.value)}/></label><label>Schedule end (optional)<input type="datetime-local" value={endsAt} onChange={e=>setEndsAt(e.target.value)}/></label>
 {!isCategory&&<fieldset className="permission-picker"><legend>Product source for this section only</legend><label><input type="radio" name={'product-source-'+panel} checked={selectionMode==='all'} onChange={()=>setSelectionMode('all')}/> Show all published products</label><label><input type="radio" name={'product-source-'+panel} checked={selectionMode==='selected'} onChange={()=>setSelectionMode('selected')}/> Show only selected products</label></fieldset>}
 {!isCategory&&panel!=='shopPlanner'&&<label>Rotation interval (milliseconds)<input type="number" min="3000" max="60000" step="500" value={interval} onChange={e=>setIntervalMs(Number(e.target.value)||6000)}/></label>}
 {(isCategory||selectionMode==='selected')&&<fieldset className="permission-picker"><legend>{isCategory?'Select visible categories':'Choose products for this panel'}</legend>{choices.map(item=>{const id=item._id||item.slug;return <label key={id}><input type="checkbox" checked={selected.includes(id)} onChange={e=>setSelected(old=>e.target.checked?[...old,id]:old.filter(x=>x!==id))}/>{item.name}</label>;})}{!choices.length&&<p>No content is available yet.</p>}</fieldset>}
 {has(permission)&&<button className="button button-orange" type="button" onClick={save} disabled={busy}>{busy?'Saving…':'Save section settings'}</button>}<p className="form-status" role="status">{message}</p></div></div></div>;
}

function DataTable({ items, fields, empty }) { if (!items.length) return <p className="empty-admin">{empty}</p>; return <div className="table-scroll"><table><thead><tr>{fields.map((field) => <th key={field}>{field.replace(/[A-Z]/g, (letter) => ` ${letter}`).replace(/^./, (letter) => letter.toUpperCase())}</th>)}</tr></thead><tbody>{items.map((item) => <tr key={item._id}>{fields.map((field) => <td key={field}>{typeof item[field] === 'object' ? item[field]?.name || '' : String(item[field] ?? '—')}</td>)}</tr>)}</tbody></table></div>; }

const INVITABLE_PERMISSIONS = ['home.live.view','home.live.edit','home.flip.view','home.flip.edit','home.planner.view','home.planner.edit','home.categories.view','home.categories.edit','products.view','products.create','products.edit','products.delete','categories.manage','media.manage','ads.view','ads.create','ads.edit','ads.delete','enquiries.view','enquiries.manage','bookings.manage','orders.view','orders.manage','payments.view','payments.manage','settings.manage','users.manage','reports.view','mail.view','mail.send','mail.manage'];



function StaffManager({ items, has }) {
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false),[drafts,setDrafts]=useState({});
 useEffect(()=>{const next={};items.forEach(user=>{next[user._id]={permissions:user.permissions||[],active:user.active!==false};});setDrafts(next);},[items]);
 const invite=async event=>{event.preventDefault();const form=event.currentTarget,formData=new FormData(form),body={name:formData.get('name'),email:formData.get('email'),role:formData.get('role'),permissions:formData.getAll('permissions')};setBusy(true);try{const response=await api('/admin/users/invitations',{method:'POST',body:JSON.stringify(body)});setMessage(response.message);form.reset();}catch(error){setMessage(error.message);}finally{setBusy(false);}};
 const update=async id=>{setBusy(true);setMessage('');try{await api('/admin/users/'+id,{method:'PATCH',body:JSON.stringify(drafts[id])});setMessage('Staff permissions updated. Changes take effect immediately on the next request.');}catch(error){setMessage(error.message);}finally{setBusy(false);}};
 const isSuperAdmin=has('users.manage')&&has('*');
 return <div className="admin-content"><div className="admin-panel"><h2>Staff access by section</h2><p className="admin-disclaimer">Grant view or edit access independently. Removing a permission revokes access at the API as well as the dashboard.</p>{items.map(user=><article className="staff-permission-card" key={user._id}><header><b>{user.name}</b><span>{user.email} · {user.role}</span></header><label className="staff-active-toggle"><input type="checkbox" checked={drafts[user._id]?.active!==false} onChange={e=>setDrafts(d=>({...d,[user._id]:{...d[user._id],active:e.target.checked}}))}/> Account active</label><div className="staff-permission-grid">{INVITABLE_PERMISSIONS.map(permission=><label key={permission}><input type="checkbox" checked={drafts[user._id]?.permissions?.includes(permission)||false} onChange={e=>setDrafts(d=>({...d,[user._id]:{...d[user._id],permissions:e.target.checked?[...(d[user._id]?.permissions||[]),permission]:(d[user._id]?.permissions||[]).filter(p=>p!==permission)}}))}/>{permission}</label>)}</div><button className="button button-orange" type="button" disabled={busy||!isSuperAdmin} onClick={()=>update(user._id)}>Save access</button></article>)}{!items.length&&<p className="empty-admin">No staff accounts yet.</p>}<p className="form-status" role="status">{message}</p></div>{isSuperAdmin&&<div className="admin-panel invite-panel"><h2>Invite a staff member</h2><p className="admin-disclaimer">Invitation links expire after 48 hours. Only a Super Administrator can send invites and grant custom permissions.</p><form className="admin-form" onSubmit={invite}><label>Full name<input name="name" required maxLength="100"/></label><label>Email address<input name="email" type="email" required maxLength="150"/></label><label>Base role<select name="role"><option value="administrator">Administrator (custom permissions)</option><option value="product-manager">Product manager</option><option value="marketing-manager">Marketing manager</option><option value="enquiry-manager">Enquiry and booking manager</option></select></label><fieldset className="permission-picker"><legend>Additional permissions</legend>{INVITABLE_PERMISSIONS.map(permission=><label key={permission}><input type="checkbox" name="permissions" value={permission}/>{permission}</label>)}</fieldset><button className="button button-orange" disabled={busy}>{busy?'Sending invitation…':'Send invitation'}</button><p className="form-status" role="status">{message}</p></form></div>}</div>;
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

const taxonomyId = value => typeof value === 'object' ? value?._id || '' : value || '';
const taxonomySort = (a,b) => (a.sortOrder||0)-(b.sortOrder||0)||a.name.localeCompare(b.name);
function ProductTaxonomy({item,categories,products,onReady}) {
 const [category,setCategory]=useState(taxonomyId(item.category));
 const [subcategory,setSubcategory]=useState(taxonomyId(item.subcategory));
 const [brand,setBrand]=useState(item.brand||'');
 useEffect(()=>{onReady(Boolean(category));},[category]);
 const children=categories.filter(c=>taxonomyId(c.parent)===category&&c.parent).sort(taxonomySort);
 const brands=[...new Set(products.filter(p=>taxonomyId(p.category)===category&&(!subcategory||taxonomyId(p.subcategory)===subcategory)).map(p=>p.brand?.trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 return <><label>Category<select name="category" value={category} required onChange={e=>{setCategory(e.target.value);setSubcategory('');setBrand('');}}><option value="">Select category</option>{categories.filter(c=>!taxonomyId(c.parent)).sort(taxonomySort).map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select></label>{category&&<><label>Subcategory (optional)<select name="subcategory" value={subcategory} onChange={e=>{setSubcategory(e.target.value);setBrand('');}}><option value="">No subcategory</option>{children.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select>{!children.length&&<small>No subcategories are configured for this category.</small>}</label><label>Brand (optional)<input name="brand" value={brand} onChange={e=>setBrand(e.target.value)} list="product-taxonomy-brands" placeholder={brands.length?'Choose or enter a brand':'Enter a brand if applicable'}/><datalist id="product-taxonomy-brands">{brands.map(b=><option key={b} value={b}/>)}</datalist></label></>}</>;
}
function CategoryTreeList({items,setSelected,remove,canDelete}) {
 const parents=items.filter(c=>!taxonomyId(c.parent)).sort(taxonomySort);
 const row=item=>{const count=items.filter(c=>taxonomyId(c.parent)===item._id).length;return <div className="record-row category-tree-row" key={item._id}><button type="button" onClick={()=>setSelected(item)}><strong>{item.name}</strong><small>{count} {count===1?'subcategory':'subcategories'} · Edit category</small></button><span className={'category-status '+(item.published?'is-published':'is-draft')}>{item.published?'Published':'Draft'}</span>{canDelete&&<button type="button" className="delete-button" onClick={()=>remove('/admin/categories',item._id)} aria-label={'Delete '+item.name}>Delete</button>}</div>;};
 return <section className="admin-panel record-list category-tree-panel"><div className="category-tree-heading"><div><h2>Main categories</h2><p>{parents.length} main categories · Manage subcategories inside each category</p></div></div>{parents.map(row)}{!parents.length&&<p>No main categories yet.</p>}</section>;
}
function AdminEditor({ tab, items, categories, save, remove, has, busy, setBusy, setMessage, setData, setCategories }) {
  const [productSearch,setProductSearch] = useState('');
  const [productPage,setProductPage] = useState(1);
  const [productAction,setProductAction] = useState('');

  const [categoryPublishBusy,setCategoryPublishBusy]=useState(false);
  const publishAllCategories=async()=>{
    if(categoryPublishBusy)return;
    const drafts=items.filter(item=>item.published!==true);
    if(!drafts.length){setMessage('All loaded categories are already published.');return;}
    setCategoryPublishBusy(true);
    const updated=[];const failed=[];
    try{
      for(const item of drafts){
        try{
          const result=await api('/admin/categories/'+item._id,{method:'PATCH',body:JSON.stringify({published:true})});
          updated.push(result.item||{...item,published:true});
        }catch(error){failed.push(item.name+': '+error.message);}
      }
      const byId=new Map(updated.map(item=>[item._id,item]));
      const merge=list=>list.map(item=>byId.get(item._id)||item);
      setData(merge);setCategories(merge);
      setMessage(failed.length?'Published '+updated.length+' categories. Failed: '+failed.join('; '):'Published '+updated.length+' categories successfully.');
    }finally{setCategoryPublishBusy(false);}
  };
  const [productSyncBusy, setProductSyncBusy] = useState(false);
  const [productSyncResult, setProductSyncResult] = useState(null);
  const runProductSync = async () => {
    if (productSyncBusy) return;
    setProductSyncBusy(true); setProductSyncResult(null); setMessage('');
    try {
      const result = await api('/admin/sheets-sync/run', { method: 'POST' });
      const sync = result.sync || {};
      setProductSyncResult(sync);
      const [products, updatedCategories] = await Promise.all([api('/admin/products'), api('/categories')]);
      setData(products.items || []); setCategories(updatedCategories.items || []);
      setMessage(`Google Sheets sync: ${sync.imported || 0} imported, ${sync.archived || 0} archived, ${(sync.errors || []).length} errors.`);
    } catch (error) { setMessage(error.message || 'Google Sheets sync failed.'); }
    finally { setProductSyncBusy(false); }
  };
  const [selected, setSelected] = useState(null);
  const [taxonomyReady,setTaxonomyReady]=useState(false);
  const [productCategory, setProductCategory] = useState('');
  const [productBrand, setProductBrand] = useState('');
  const [raw, setRaw] = useState('');
  useEffect(() => { setSelected(null); setTaxonomyReady(false); setRaw(items[0] && tab === 'settings' ? JSON.stringify(items[0], null, 2) : ''); }, [tab, items]);
  const endpoint = { products: '/admin/products', categories: '/admin/categories', advertisements: '/admin/advertisements', tickers: '/admin/tickers', services: '/admin/services', enquiries: '/admin/enquiries', bookings: '/admin/bookings', settings: '/admin/settings' }[tab];
  const names = { products: 'Product', categories: 'Category', advertisements: 'Advertisement', tickers: 'Ticker message', services: 'Service' };
  if (tab === 'enquiries' || tab === 'bookings') return <RequestManager tab={tab} items={items}/>;
  if (tab === 'orders') return <OrderManager items={items}/>;
  if (tab === 'media') return <MediaManager items={items}/>;
  if (tab === 'users') return <StaffManager items={items} has={has}/>;
  if (tab === 'audit-logs') return <div className="admin-content"><div className="admin-panel"><h2>Administrator activity</h2><DataTable items={items} fields={['actor','action','resource','resourceId','ip','createdAt']} empty="No audit records."/></div></div>;
  if (tab === 'payments') return <div className="admin-content"><div className="admin-panel"><h2>Payment records</h2><p className="admin-disclaimer">No payment provider has been selected or configured. Online checkout and payment confirmation remain disabled; the public payment plan is enquiry-only.</p><DataTable items={items} fields={['reference','provider','amount','currency','status','providerReference','createdAt']} empty="No payment records."/></div></div>;
  if (tab === 'sheets-sync') { const sync = items[0] || {}; return <div className="admin-content"><div className="admin-panel"><h2>Google Sheets product catalogue</h2><p className="admin-disclaimer">The connected Google Sheet is the catalogue master. Product details are managed in the connected sheet. Use separate Category and Subcategory columns: Category must match a published main category, and Subcategory must match a published child under that parent. Leave Subcategory blank for main-category-only products. Valid new products are published automatically unless publish is no. Blank publish values preserve existing visibility. Featured selections made here take priority over the sheet.</p><div className="stats-grid"><div className="stat-card"><span>Connection</span><b>{sync.configured ? 'Configured' : 'Not configured'}</b></div><div className="stat-card"><span>Last status</span><b>{sync.status || 'Never run'}</b></div><div className="stat-card"><span>Imported</span><b>{sync.imported || 0}</b></div><div className="stat-card"><span>Exported</span><b>{sync.exported || 0}</b></div><div className="stat-card"><span>Archived</span><b>{sync.archived || 0}</b></div></div><p>Last attempt: {sync.lastAttemptAt ? new Date(sync.lastAttemptAt).toLocaleString() : 'Not yet run'}</p><p>Last successful sync: {sync.lastSuccessAt ? new Date(sync.lastSuccessAt).toLocaleString() : 'Not yet successful'}</p><button className="button button-orange" disabled={!sync.configured} onClick={async()=>{setBusy(true);setMessage('');try{const result=await api('/admin/sheets-sync/run',{method:'POST'});setData([result.sync]);setMessage('Google Sheets sync finished. Review any row errors below.');}catch(error){setMessage(error.message);}finally{setBusy(false);}}}>Run sync now</button>{sync.errors?.length>0&&<div role="alert"><h3>Recent sync errors</h3><ul>{sync.errors.map((error,index)=><li key={index}>{error.code ? error.code+': ' : ''}{error.message}</li>)}</ul></div>}</div></div>; }
  if (tab === 'settings') return <div className="admin-content"><div className="admin-panel"><h2>Edit public website settings</h2><p className="admin-disclaimer">Business contact, homepage content, section visibility/order, payment plan, logo, and colours are saved here. Keep payment secrets in server environment variables only.</p><form className="admin-form settings-form" onSubmit={async (event) => { event.preventDefault(); try { const response = await api('/admin/settings', { method: 'PATCH', body: raw }); setRaw(JSON.stringify(response.settings, null, 2)); window.alert('Settings saved. The public website will use the new values on its next refresh.'); } catch (error) { window.alert(error.message); } }}><textarea value={raw} onChange={(e) => setRaw(e.target.value)} rows="24" aria-label="Website settings JSON" required/><button type="submit" className="button button-orange">Save website settings</button></form></div></div>;
  const canCreate = tab === 'products' ? has('products.create') : tab === 'advertisements' || tab === 'tickers' ? has('ads.create') : tab === 'categories' ? has('home.categories.edit') : has('settings.manage');
  const canApproveAds=has('*');
  const canDelete = tab === 'products' ? has('products.delete') : tab === 'advertisements' || tab === 'tickers' ? has('ads.delete') : has('home.categories.edit');
  const form = (item = {}) => {
    const fields = tab === 'products' ? [['taxonomy','Product category','taxonomy'],['code','Product code','text'],['name','Product name','text'],['slug','URL slug','text'],['keyFeatures','Key features (one per line)','textarea'],['shortDescription','Short description','text'],['description','Long description','textarea'],['specifications','Specifications (one Label: value per line)','spec-lines'],['deliveryTerms','Delivery terms','textarea'],['warranty','Warranty information','textarea'],['images','Product image links (1–5)','image-urls'],['price','Selling price KSh','number'],['originalPrice','Original price KSh (optional)','number'],['priceOnRequest','Price on request','checkbox'],['availability','Availability','availability'],['status','Status','product-status'],['featured','Featured','checkbox'],['seoTitle','SEO title','text'],['seoDescription','SEO description','text']]
      : tab === 'categories' ? [['name','Category name','text'],['slug','URL slug','text'],['parent','Parent category','parent-select'],['categoryImageUrl','Category image','category-image'],['categoryImageAlt','Image alternative text','text'],['description','Description','text'],['sortOrder','Display order','number'],['startsAt','Schedule start','datetime-local'],['endsAt','Schedule end','datetime-local'],['published','Published','checkbox']]
      : tab === 'advertisements' ? [['title','Title','text'],['description','Subtitle','text'],['desktopImage','Desktop image URL','banner-image'],['mobileImage','Mobile image URL (optional)','banner-image'],['offerPrice','Offer price (KSh)','number'],['originalPrice','Original price (KSh, optional)','number'],['offerMessage','Offer message (optional)','text'],['buttonText','Button text','text'],['destinationUrl','Destination URL','text'],['placement','Placement','placement'],['priority','Priority','number'],['status','Status','ad-status'],['startsAt','Start date/time','datetime-local'],['endsAt','End date/time','datetime-local']]
      : tab === 'tickers' ? [['text','Message','text'],['url','Destination URL (optional)','text'],['enabled','Enabled','checkbox'],['startsAt','Start date/time','datetime-local'],['endsAt','End date/time','datetime-local'],['backgroundColor','Brand background','ticker-color'],['textColor','Brand text color','ticker-color'],['speedSeconds','Scroll duration seconds','number'],['sortOrder','Display order','number']]
      : [['title','Service title','text'],['description','Description','textarea'],['published','Published','checkbox'],['sortOrder','Display order','number']];
    const val = (key) => (key === 'status' && tab === 'products' ? (item.status === 'archived' ? 'archived' : 'published') : (key==='categoryImageAlt'?item.image?.alt:item[key])) ?? (key === 'priceOnRequest' ? true : key === 'status' ? 'draft' : key === 'placement' ? 'home-hero' : '');
    const renderField = ([key, label, type]) => {
      let control;
      if (type === 'taxonomy') return <ProductTaxonomy key={key} item={item} categories={categories} products={items} onReady={setTaxonomyReady}/>;
      if (type === 'banner-image') {
        control = <BannerImageInput name={key} label={label} initial={val(key)} />;
      } else if (type === 'category-image') {
        control = <BannerImageInput name={key} label={label+' (optional)'} initial={item.image?.url||''} endpoint="/admin/category-images" />;
      } else if (type === 'checkbox') {
        control = <input type="checkbox" name={key} defaultChecked={Boolean(val(key))} value="true" />;
      } else if (type === 'spec-lines') {
        const value=typeof val(key)==='object'?Object.entries(val(key)).map(([label,value])=>`${label}: ${value}`).join('\n'):val(key);
        control=<textarea name={key} defaultValue={value} rows={5} placeholder={'Height: Adjustable\nMaterial: PU leather\nBase: Chrome'} />;
      } else if (type === 'image-urls') {
        const value = Array.isArray(val(key)) ? val(key).map(image => typeof image === 'string' ? image : image.url).join('\n') : val(key);
        control = <textarea name={key} defaultValue={value} rows={4} required placeholder={'https://example.com/image.jpg\nhttps://res.cloudinary.com/...'} />;
      } else if (type === 'textarea' || type === 'json') {
        const rawValue = key === 'keyFeatures' && Array.isArray(val(key)) ? val(key).join('\n') : val(key);
        const value = type === 'json' && typeof rawValue !== 'string' ? JSON.stringify(rawValue || (key === 'images' ? [] : {}), null, 2) : rawValue;
        control = <textarea name={key} defaultValue={value} rows={type === 'json' ? '7' : '4'} placeholder={type === 'json' ? (key === 'images' ? '[{"url":"https://...","alt":"...","isPrimary":true}]' : '{"key":"verified value"}') : ''} />;
      } else if (type === 'select') {
        const selectedCategory = typeof val(key) === 'object' ? val(key)?._id : val(key);
        control = <select name={key} defaultValue={selectedCategory} required><option value="">Select category</option>{categories.filter(category=>!category.parent).map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select>;
      } else if (type === 'parent-select') {
        control = <><select name={key} defaultValue={typeof val(key)==='object'?val(key)?._id:val(key)}><option value="">Main category (no parent)</option>{categories.filter(c=>!c.parent&&c._id!==item._id).map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select><small className="category-parent-help">Leave as Main category to create a top-level category. Choose a main category to save this item as its subcategory.</small></>;
      } else if (type === 'subcategory-select') {
        const currentId = typeof item.category === 'object' ? item.category?._id : item.category;
        const children = categories.filter(c => c.parent && (!currentId || (c.parent?._id || c.parent) === currentId));
        control = <select name={key} defaultValue={typeof val(key)==='object'?val(key)?._id:val(key)}><option value="">No subcategory</option>{children.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select>;
      } else if (type === 'availability' || type === 'product-status' || type === 'ad-status' || type === 'placement') {
        const choices = {
          availability: ['in_stock', 'low_stock', 'out_of_stock'],
          'product-status': ['draft', 'published', 'archived'],
          'ad-status': canApproveAds ? ['draft', 'scheduled', 'active', 'inactive'] : ['draft','scheduled','inactive'],
          placement: ['home-hero', 'home-spotlight', 'home-planner', 'below-hero', 'catalogue', 'services', 'footer']
        }[type];
        control = <select name={key} defaultValue={type==='ad-status'&&!canApproveAds&&val(key)==='active'?'draft':val(key)} required>{choices.map((choice) => <option key={choice} value={choice}>{choice}</option>)}</select>;
      } else if (type === 'ticker-color') {
        const colors = ['#121212','#1E1E1E','#D4AF37','#F97316','#F5F5F5','#B0B0B0','#221f17'];
        control = <select name={key} defaultValue={val(key) || (key === 'backgroundColor' ? '#221f17' : '#D4AF37')}>{colors.map((color) => <option key={color} value={color}>{color}</option>)}</select>;
      } else {
        const value = type === 'datetime-local' && val(key) ? new Date(val(key)).toISOString().slice(0, 16) : val(key);
        control = <input type={type} name={key} defaultValue={value} />;
      }
      if (type === 'datetime-local' && val(key)) control = <input type={type} name={key} defaultValue={new Date(val(key)).toISOString().slice(0,16)} />;
      return type==='category-image'?<div key={key}>{control}</div>:<label key={key}>{label}{control}</label>;
    };
    const canEditRecord = tab === 'products' ? has('products.edit') : tab === 'categories' ? has('home.categories.edit') : tab === 'advertisements' || tab === 'tickers' ? (item._id ? has('ads.edit') : has('ads.create')) : has('settings.manage');
    return <form className="admin-form" key={item._id || 'new'} onSubmit={save}><input type="hidden" name="_id" value={item._id || ''}/>{tab==='products'?<>{fields.slice(0,1).map(renderField)}{taxonomyReady&&<fieldset style={{border:0,padding:0,margin:0,minWidth:0}}>{fields.slice(1).map(renderField)}</fieldset>}</>:fields.map(renderField)}{canEditRecord && <button className="button button-orange">Save {names[tab]}</button>}</form>;
  };
  if (tab === 'products') {
    const filtered = items.filter((p) =>
      (!productCategory || [p.category?._id || p.category, p.subcategory?._id || p.subcategory].includes(productCategory)) &&
      (!productBrand || p.brand === productBrand) &&
      [p.name, p.code, p.brand].join(' ').toLowerCase().includes(productSearch.trim().toLowerCase())
    );
    const pages = Math.max(1, Math.ceil(filtered.length / 20));
    const page = Math.min(productPage, pages);
    const toggle = async (product) => {
      if (productAction) return;
      setProductAction(product._id);
      try {
        const result = await api('/admin/products/' + product._id, {
          method: 'PATCH',
          body: JSON.stringify({ featured: !product.featured })
        });
        setData((old) => old.map((item) => item._id === product._id
          ? { ...item, featured: result.product?.featured ?? !product.featured }
          : item
        ));
      } catch (error) {
        setMessage(error.message);
      } finally {
        setProductAction('');
      }
    };

    return (
      <div className="admin-content">
        <section className="admin-panel">
          <div className="admin-toolbar">
            <div>
              <h2>Product catalogue</h2>
              <p>{items.length} products · Google Sheets connected catalogue</p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="button button-orange product-sync-button"
                disabled={productSyncBusy}
                onClick={runProductSync}
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  minHeight: 48, minWidth: 190, backgroundColor: '#f97316', color: '#111',
                  border: '2px solid #111', fontWeight: 800, visibility: 'visible', opacity: 1
                }}
              >
                <RefreshCw size={20} aria-hidden="true" />
                {productSyncBusy ? 'Syncing products…' : 'Sync Products'}
              </button>
              {canCreate && (
                <button type="button" className="button button-orange" onClick={() => setSelected({})}>
                  + Add Product
                </button>
              )}
            </div>
          </div>
          <p role="status">
            {productSyncBusy ? 'Importing products from Google Sheets…' : 'Sync now to import the latest catalogue changes.'}
          </p>
          {productSyncResult && (
            <div>
              <strong>{productSyncResult.status}</strong> · {productSyncResult.imported || 0} imported · {productSyncResult.archived || 0} archived
              {productSyncResult.errors?.length > 0 && (
                <ul role="alert">
                  {productSyncResult.errors.map((error, index) => (
                    <li key={index}>{error.code ? error.code + ': ' : ''}{error.message}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <div className="admin-form">
            <label>
              Search products
              <input
                placeholder="Name, product code or brand"
                value={productSearch}
                onChange={(event) => { setProductSearch(event.target.value); setProductPage(1); }}
              />
            </label>
            <label>
              Category
              <select
                value={productCategory}
                onChange={(event) => { setProductCategory(event.target.value); setProductBrand(''); setProductPage(1); }}
              >
                <option value="">All categories</option>
                {categories.filter((category) => category.published !== false).map((category) => (
                  <option key={category._id} value={category._id}>{category.parent ? '↳ ' : ''}{category.name}</option>
                ))}
              </select>
            </label>
            <label>
              Brand
              <select value={productBrand} onChange={(event) => { setProductBrand(event.target.value); setProductPage(1); }}>
                <option value="">All brands</option>
                {[...new Set(items.map((product) => product.brand).filter(Boolean))].sort().map((brand) => (
                  <option key={brand}>{brand}</option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <div className="admin-manage-grid">
          <section className="admin-panel">
            <h3>Products ({filtered.length})</h3>
            {filtered.slice((page - 1) * 20, page * 20).map((product) => (
              <article key={product._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid #ddd' }}>
                {product.images?.[0]?.url
                  ? <img src={product.images[0].url} alt="" style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6 }} />
                  : <div aria-hidden="true" style={{ width: 60, height: 60, background: '#eee', borderRadius: 6, display: 'grid', placeItems: 'center' }}>□</div>}
                <button type="button" onClick={() => setSelected(product)} style={{ flex: 1, textAlign: 'left', background: 'none', border: 0, cursor: 'pointer' }}>
                  <strong>{product.name}</strong>
                  <small style={{ display: 'block' }}>
                    {product.code || 'Missing product code'} · {product.category?.name || 'No category'} ·
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: product.status === 'draft' ? '#dc2626' : product.status === 'archived' ? '#6b7280' : '#15803d', fontWeight: 700 }}>
                      <span aria-hidden="true" style={{ fontSize: 11 }}>●</span>
                      {product.status === 'draft' ? 'DRAFT' : product.status === 'archived' ? 'ARCHIVED' : 'PUBLISHED'}
                    </span>
                  </small>
                  <small>
                    {product.price != null ? 'KSh ' + Number(product.price).toLocaleString() : 'Price on request'}
                    {product.brand ? ' · ' + product.brand : ''}
                  </small>
                </button>
                {has('products.edit') && (
                  <button type="button" disabled={!!productAction} onClick={() => toggle(product)} aria-label={product.featured ? 'Remove from featured' : 'Add to featured'}>
                    {product.featured ? '★' : '☆'}
                  </button>
                )}
                {canDelete && (
                  <button type="button" onClick={() => remove(endpoint, product._id)} aria-label={'Delete ' + product.name}>
                    <Trash2 size={17} />
                  </button>
                )}
              </article>
            ))}
            {!filtered.length && <p>No matching products. Sync your sheet or add a product.</p>}
            <div className="admin-toolbar">
              <button type="button" disabled={page <= 1} onClick={() => setProductPage(page - 1)}>Previous</button>
              <span>Page {page} of {pages}</span>
              <button type="button" disabled={page >= pages} onClick={() => setProductPage(page + 1)}>Next</button>
            </div>
          </section>
          <section className="admin-panel">
            <h3>{selected?._id ? 'Edit product' : selected ? 'Add product' : 'Product details'}</h3>
            {selected
              ? <><button type="button" onClick={() => setSelected(null)}>Close</button>{form(selected)}</>
              : <p>Select a product to edit its details.</p>}
          </section>
        </div>
      </div>
    );
  }
  return (
    <div className="admin-content">
      <div className="admin-toolbar">
        {tab === 'advertisements' && (
          <div className="admin-promotion-guide">
            <strong>Homepage promotion placements</strong>
            <p>Choose a placement when creating an advertisement. Active banners appear on the public homepage.</p>
            <div>
              <span>01 · Main banner — home-hero</span>
              <span>02 · Spotlight — home-spotlight</span>
              <span>03 · Shop planner — home-planner</span>
            </div>
          </div>
        )}
        <p>
          {items.length} records · {tab === 'advertisements'
            ? 'Save as draft or submit for review. Only the super administrator can publish.'
            : 'Changes publish to the connected website'}
        </p>
        {canCreate && (
          <button
            className="button button-orange"
            onClick={() => {
              setSelected({});
              if (tab === 'categories') {
                window.requestAnimationFrame(() => document.getElementById('category-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
              }
            }}
          >
            Add {names[tab]}
          </button>
        )}
      </div>

      {tab === 'categories' && selected && (
        <div id="category-editor" className="admin-panel" role="region" aria-label="Category editor">
          <h2>{selected._id ? 'Edit ' + selected.name : 'Add category'}</h2>
          <button type="button" onClick={() => setSelected(null)}>Close editor</button>
          {form(selected)}
          {selected._id && !taxonomyId(selected.parent) && (
            <section className="record-list">
              <div className="admin-toolbar">
                <h3>Subcategories</h3>
                <button type="button" className="button button-outline" onClick={() => setSelected({ parent: selected._id })}>
                  + Add subcategory
                </button>
              </div>
              {items
                .filter((category) => taxonomyId(category.parent) === selected._id)
                .sort(taxonomySort)
                .map((category) => (
                  <div className="record-row" key={category._id}>
                    <button type="button" onClick={() => setSelected(category)}>{category.name}</button>
                    {canDelete && (
                      <button type="button" className="delete-button" onClick={() => remove('/admin/categories', category._id)}>
                        Delete
                      </button>
                    )}
                  </div>
                ))}
              <button type="button" onClick={() => setSelected({})}>Back to main category creation</button>
            </section>
          )}
          {taxonomyId(selected.parent) && (
            <button
              type="button"
              onClick={() => setSelected(items.find((category) => category._id === taxonomyId(selected.parent)) || null)}
            >
              Back to parent category
            </button>
          )}
        </div>
      )}

      {tab === 'categories' && canCreate && (
        <button
          type="button"
          className="button button-orange"
          disabled={categoryPublishBusy || !items.some((item) => item.published !== true)}
          onClick={publishAllCategories}
        >
          {categoryPublishBusy
            ? 'Publishing categories…'
            : 'Publish all draft categories (' + items.filter((item) => item.published !== true).length + ')'}
        </button>
      )}

      <div className="admin-manage-grid">
        {tab === 'categories' ? (
          <CategoryTreeList
            items={items}
            selected={selected}
            setSelected={(item) => {
              setSelected(item);
              setRaw('');
              window.requestAnimationFrame(() => document.getElementById('category-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
            }}
            remove={remove}
            canDelete={canDelete}
          />
        ) : (
          <>
            <div className="admin-panel record-list">
              <h2>{names[tab]} list</h2>
              {items.map((item) => (
                <div className="record-row" key={item._id}>
                  <button type="button" onClick={() => { setSelected(item); setRaw(''); }}>
                    {item.name || item.title || item.text || item.businessName || 'Untitled'}
                    {item.brand && <small>{item.brand}</small>}
                    <small>{item.status || (item.published ? 'Published' : 'Draft')}</small>
                  </button>
                  {canDelete && item._id && (
                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => remove(endpoint, item._id)}
                      aria-label={'Delete ' + (item.name || item.title || 'item')}
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
              {!items.length && <p className="empty-admin">No records yet.</p>}
            </div>

            <div className="admin-panel" hidden={tab === 'categories'}>
              <h2>{selected ? 'Edit ' + names[tab] : 'Select or add ' + names[tab]}</h2>
              {tab === 'advertisements' && selected && (
                <div style={{ marginBottom: 16 }}>
                  <h3>Advertisement preview</h3>
                  {selected.desktopImage && (
                    <img
                      src={selected.desktopImage}
                      alt={selected.title || 'Advertisement preview'}
                      style={{ maxWidth: '100%', maxHeight: 220, objectFit: 'contain' }}
                    />
                  )}
                  <p>{selected.title}</p>
                  <p>{selected.description}</p>
                  {selected.destinationUrl && (
                    <p>{selected.buttonText || 'Visit'}: {selected.destinationUrl}</p>
                  )}
                </div>
              )}
              {selected
                ? form(selected)
                : <p className="empty-admin">Choose an item from the list, or add a new one.</p>}
            </div>
          </>
        )}
      </div>
    </div>
  );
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
      return [...current, { slug: product.slug, name: product.name, category: categoryName(product), quantity: 1, price: product.price ?? null, priceOnRequest: product.priceOnRequest !== false || product.price == null, description: product.shortDescription || product.description || product.keyFeatures?.slice(0, 2).join(' · ') || '', image: (product.images?.find((image) => image.isPrimary) || product.images?.[0])?.url || '' }];
    });
  };
  const setQuantity = (slug, quantity) => setCartItems((current) => current.map((item) => item.slug === slug ? { ...item, quantity: Math.max(1, Math.min(100, Number(quantity) || 1)) } : item));
  const removeItem = (slug) => setCartItems((current) => current.filter((item) => item.slug !== slug));
  const clearCart = () => setCartItems([]);
  const cart = { items: cartItems, addItem, setQuantity, removeItem, clearCart };
  useEffect(() => {
    let alive = true;

    const fetchAll = async () => {
      try {
        const results = await Promise.allSettled([
          api('/products?limit=100'),
          api('/categories'),
          api('/services'),
          api('/advertisements'),
          api('/tickers'),
          api('/settings')
        ]);

        const [p, c, s, a, t, w] = results.map((result) =>
          result.status === 'fulfilled' ? result.value : {}
        );

        if (!alive) return;

        setStoreError(
          results[0].status === 'rejected'
            ? 'We could not load the catalogue. Please try again.'
            : ''
        );
        setProducts(p.items || []);
        setCategories(c.items || []);
        setServices(s.items || []);
        setAds(a.items || []);
        setTicker(t.items || []);
        setSettings(w.settings || null);

        // WhatsApp destinations remain controlled by VITE_WHATSAPP_NUMBER.
        if (w.settings?.phone) {
          currentPhone = String(w.settings.phone).replace(/[^+\d]/g, '');
        }
      } catch (error) {
        if (alive) {
          setStoreError('We could not load the catalogue. Please try again.');
          setProducts([]);
          setCategories([]);
        }
      } finally {
        if (alive) setLoading(false);
      }
    };

    fetchAll();
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    let active=true;
    const refresh=async()=>{if(document.hidden)return;const results=await Promise.allSettled([api('/advertisements'),api('/tickers')]);if(!active)return;if(results[0].status==='fulfilled')setAds(results[0].value.items||[]);if(results[1].status==='fulfilled')setTicker(results[1].value.items||[]);};
    const timer=window.setInterval(refresh,60000);document.addEventListener('visibilitychange',refresh);return()=>{active=false;window.clearInterval(timer);document.removeEventListener('visibilitychange',refresh);};
  }, []);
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
  const storeLd = { '@context': 'https://schema.org', '@type': 'Store', name: settings?.businessName || 'Rashid Golo Beauty Company', description: 'Barber, salon and spa equipment supplier in Nairobi, Kenya.', telephone: settings?.phone || '+254 208 264 705', email: 'info@rashidgolo.co.ke', image: settings?.logoUrl || undefined, address: { '@type': 'PostalAddress', streetAddress: SHOWROOM_ADDRESS, addressLocality: 'Nairobi', addressRegion: 'Nairobi County', addressCountry: 'KE' }, areaServed: { '@type': 'Country', name: 'Kenya' }, openingHours: 'Mo-Sa 08:00-18:00' };
  const theme = settings?.theme || {};
  const themeStyle = Object.fromEntries(['background','surface','gold','orange','text','muted'].filter((key) => /^#[0-9a-fA-F]{6}$/.test(theme[key] || '')).map((key) => [`--${key === 'background' ? 'bg' : key}`, theme[key]]));
  if (location.pathname === '/admin' || location.pathname.startsWith('/admin/')) return <Routes><Route path="/admin" element={<ClientRedirect to="/admin/dashboard" message="Opening staff dashboard…"/>}/><Route path="/admin/login" element={<ClientRedirect to="/login" message="Opening sign in…"/>}/><Route path="/admin/forgot-password" element={<ForgotPasswordPage/>}/><Route path="/admin/accept-invitation" element={<AdminTokenPage mode="invite"/>}/><Route path="/admin/reset-password" element={<AdminTokenPage mode="reset"/>}/><Route path="/admin/*" element={<AdminRouteGuard/>}/></Routes>;
  return <CartContext.Provider value={cart}><><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeLd) }}/><div className="public-site" style={themeStyle}><Header ticker={ticker} settings={settings} categories={categories}/>{storeError && <div role="alert" className="container customer-error">{storeError} <button type="button" onClick={()=>window.location.reload()}>Retry</button></div>}<Routes><Route path="/" element={<HomePage products={products} categories={categories} services={services} ads={ads} settings={settings} loading={loading}/>}/><Route path="/products" element={<CatalogPage products={products} categories={categories} loading={loading}/>}/><Route path="/products/:slug" element={<ProductPage products={products} loading={loading}/>}/><Route path="/categories/:slug" element={<CategoryPage products={products} categories={categories}/>}/><Route path="/cart" element={<CartPage cart={cart}/>}/><Route path="/login" element={<CustomerPage mode="login"/>}/><Route path="/staff/continue" element={<StaffContinuePage/>}/><Route path="/register" element={<CustomerPage mode="register"/>}/><Route path="/verify-email" element={<CustomerPage mode="verify"/>}/><Route path="/account/*" element={<CustomerPage/>}/><Route path="/services" element={<ServicesPage services={services}/>}/><Route path="/lipa-mdogo-mdogo" element={<PaymentPage settings={settings}/>}/><Route path="/contact" element={<ContactPage settings={settings}/>}/><Route path="/booking" element={<BookingPage/>}/><Route path="/about" element={<AboutPage/>}/><Route path="/sitemap" element={<SitemapPage/>}/><Route path="/privacy-policy" element={<PolicyPage title="Privacy policy" path="/privacy-policy"><h2>Introduction</h2><p>Rashid Golo Beauty Company respects your privacy when you browse our website, register an account, request a quotation, place an order or contact our team. This policy explains what information we collect, how we use it and the choices available to you. It should be read together with our Terms and Conditions. We aim to handle personal information responsibly and in accordance with applicable Kenyan data protection requirements. If you have questions, email info@rashidgolo.co.ke or visit our showroom in Nairobi. We do not sell personal information for unrelated advertising purposes.</p><h2>Information we collect</h2><p>We may collect your name, telephone number, email address, delivery address, account details, order history and information you provide in messages or booking requests. We may also receive technical information such as device type, browser details, IP address and website usage information. Payment information should be submitted only through approved payment channels. Avoid sharing passwords, card security codes or unnecessary sensitive information through WhatsApp, email or enquiry forms. You are responsible for providing accurate contact and delivery information. Where information is required to complete an order or respond to your request, we will explain its purpose where reasonably necessary.</p><h2>How we use information</h2><p>We use information to respond to enquiries, prepare quotations, process orders, arrange delivery, manage accounts, provide customer support and maintain website security. We may use contact details to send information about your existing order or booking. Marketing messages should be sent only where permitted by law, and you may ask us to stop receiving them. We may use aggregated or non identifying information to understand website performance and improve our services. If you provide information about another person, ensure you have permission to share it. We will not use your information for unrelated purposes without an appropriate legal basis.</p><h2>Sharing and security</h2><p>We may share relevant information with delivery providers, payment processors, hosting providers and technical service providers where necessary to fulfil your request or operate our website. We may disclose information where required by law or to protect legitimate rights. Third parties should receive only information reasonably necessary for their role. Our website may link to WhatsApp, Google Maps and other external services. Their privacy practices are governed by their own policies. We take reasonable measures to protect information against unauthorised access, loss or misuse, but no online system can guarantee absolute security. We retain information only as reasonably necessary for business, legal and recordkeeping purposes.</p><h2>Your rights and contact</h2><p>Subject to applicable law, you may request access to your personal information, correction of inaccurate details, deletion of information where appropriate, or restriction of certain processing. You may also withdraw consent where processing relies on consent. We may need to verify your identity before responding. To exercise these rights or raise a concern, email info@rashidgolo.co.ke. You may also contact the Office of the Data Protection Commissioner in Kenya if your concern remains unresolved. We may update this policy when our services or legal requirements change. The latest version will be available on this page. Please review it periodically for changes. Contact our team whenever you need clarification.</p></PolicyPage>}/><Route path="/terms-and-conditions" element={<PolicyPage title="Terms and conditions" path="/terms-and-conditions"><h2>Using our website</h2><p>These Terms and Conditions govern your use of the Rashid Golo Beauty Company website and enquiries about products and services. By using this website, you agree to use it lawfully and provide accurate information. If you do not agree, please do not use the website. These terms should be read together with our Privacy Policy and any written quotation or agreement we provide. Nothing in these terms is intended to limit rights that cannot lawfully be excluded. You are responsible for maintaining the confidentiality of your account credentials and notifying us promptly if you suspect unauthorised access.</p><h2>Products and prices</h2><p>Product descriptions, photographs and prices are provided for general information and may change. Availability must be confirmed by our team before payment. Adding an item to the cart or sending an enquiry does not create a confirmed purchase. We will confirm the price, quantity, stock status and delivery arrangements before proceeding. A quotation may have a limited validity period. We may decline or cancel a request where information is inaccurate, stock is unavailable or we cannot fulfil the order. If an error affects a confirmed transaction, we will contact you to agree an appropriate solution.</p><h2>Payment arrangements</h2><p>Payment must be made through channels confirmed by our team. Keep your receipts and confirm the amount before transferring funds. The Lipa Mdogo Mdogo plan is advertised with a 10% initial deposit and KSh 300 daily payments. Eligibility, total price, repayment duration, delivery or collection, late payment arrangements, cancellation and refund conditions must be agreed in writing before you commit. Advertised amounts do not guarantee approval or a particular repayment period. Ask for the complete agreement before paying a deposit. Contact our team promptly if you experience payment difficulties so that available options can be discussed.</p><h2>Delivery and returns</h2><p>Delivery charges and timelines depend on the destination, product and transport arrangements. Our team will confirm the agreed details before dispatch. Please provide an accurate delivery address and contact number. Inspect items on receipt and notify us promptly of any damage, defect or discrepancy, providing photographs where appropriate. Returns, exchanges and refunds are subject to applicable law and the agreed purchase terms. Do not return equipment without contacting us first so that we can explain the appropriate process. Where installation or setup is requested, confirm the scope, location and any additional charges before work begins.</p><h2 id="bookings">Bookings and showroom visits</h2><p>Any booking request is an enquiry only and is not a confirmed appointment until our team confirms it directly. Please contact us to change or cancel a visit. Confirm the appointment time, location and any applicable service charges before attending.</p><h2>Website responsibility and contact</h2><p>You must not misuse the website, interfere with its security or submit unlawful content. We aim to keep information accurate and the website available, but cannot guarantee uninterrupted access or that every description is error free. We are not responsible for delays caused by events outside our reasonable control, subject to your legal rights. These terms are governed by applicable Kenyan law. We may update them when our services change, and the latest version will appear on this page. For questions, email info@rashidgolo.co.ke or visit our showroom in Nairobi. Please review the terms before placing an order. Confirm specifications, quantities, delivery dates and payment details with our team before committing to a purchase or making a payment.</p></PolicyPage>}/><Route path="/booking-policy" element={<ClientRedirect to="/terms-and-conditions#bookings" message="Opening booking terms…"/>}/><Route path="*" element={<NotFound/>}/></Routes>{location.pathname !== '/cart' && !location.pathname.startsWith('/account') && !['/login', '/register', '/verify-email'].includes(location.pathname) && <GoogleAdUnit key={location.pathname} placement="bottom"/>}<Footer settings={settings}/><FloatingActions/><Golo whatsappUrl={WA_LINK()}/></div></></CartContext.Provider>;
}

// Trigger a fresh Cloudflare preview build for the category summary update.
