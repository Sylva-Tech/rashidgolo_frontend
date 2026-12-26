import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { Seo } from './Seo.jsx';
import { api } from './lib/api.js';

export default function CartPage({ cart }) {
  const { items, setQuantity, removeItem, clearCart } = cart;
  const [status, setStatus] = useState('');
  const [reference, setReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const knownTotal = items.length && items.every((item) => !item.priceOnRequest && item.price != null)
    ? items.reduce((total, item) => total + Number(item.price) * item.quantity, 0)
    : null;
  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || submitting || !items.length) return;
    const body = Object.fromEntries(new FormData(form));
    if (body.website) return;
    body.items = items.map(({ slug, quantity }) => ({ slug, quantity }));
    setSubmitting(true);
    setStatus('');
    try {
      const result = await api('/orders/quote', { method: 'POST', body: JSON.stringify(body) });
      setStatus(result.message);
      setReference(result.reference || '');
      clearCart();
      form.reset();
    } catch (error) {
      setStatus(error.message || 'Unable to submit the quote request. Please contact us by phone or WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return <><Seo title="Quote Cart | Rashid Golo Beauty Company" description="Review selected barber, salon and spa equipment and request a quote from Rashid Golo Beauty Company." path="/cart" noIndex/><main className="page-main"><div className="container"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Quote cart</b></div><div className="page-title-row"><div><span className="eyebrow">Your equipment list</span><h1>Quote cart</h1><p>Send the selected items to our team. This is a quote request, not an online payment.</p></div><span className="result-count">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span></div>
    {status && <div className={`quote-feedback ${reference ? 'quote-success' : ''}`} role="status">{status}{reference && <strong>Reference: {reference}</strong>}</div>}
    {!items.length ? <div className="empty-state cart-empty"><ShoppingCart size={30}/><h2>Your quote cart is empty</h2><p>Browse equipment and add items to request availability and pricing.</p><Link className="button button-orange" to="/products">Browse equipment <ArrowRight size={16}/></Link></div> : <div className="cart-layout"><section className="cart-items" aria-label="Products in your quote cart">{items.map((item) => <article className="cart-item" key={item.slug}><Link className="cart-thumb" to={`/products/${item.slug}`}>{item.image ? <img src={item.image} alt={item.name} loading="lazy"/> : <span aria-hidden="true">✦</span>}</Link><div className="cart-item-copy"><span>{item.category}</span><Link to={`/products/${item.slug}`}><h2>{item.name}</h2></Link><strong>{item.priceOnRequest || item.price == null ? 'Price on request' : `KSh ${Number(item.price).toLocaleString('en-KE')}`}</strong></div><div className="quantity-control" aria-label={`Quantity for ${item.name}`}><button type="button" onClick={() => setQuantity(item.slug, item.quantity - 1)} aria-label={`Reduce ${item.name} quantity`}><Minus size={15}/></button><output>{item.quantity}</output><button type="button" onClick={() => setQuantity(item.slug, item.quantity + 1)} aria-label={`Add one ${item.name}`}><Plus size={15}/></button></div><button className="remove-item" type="button" onClick={() => removeItem(item.slug)} aria-label={`Remove ${item.name}`}><Trash2 size={17}/></button></article>)}<button className="text-link clear-cart" type="button" onClick={clearCart}>Clear list</button></section>
      <aside className="quote-panel"><h2>Request product details</h2><p>{knownTotal == null ? 'Prices are confirmed by our team. No payment is taken on this page.' : `Current listed item total: KSh ${knownTotal.toLocaleString('en-KE')}. Final confirmation is provided by our team.`}</p><form className="quote-form" onSubmit={submit}><label>Full name<input name="name" required maxLength="100" autoComplete="name" placeholder="Your name"/></label><label>Phone number<input name="phone" type="tel" required maxLength="30" autoComplete="tel" placeholder="Your phone number"/></label><label>Email address<input name="email" type="email" maxLength="150" autoComplete="email" placeholder="you@example.com"/></label><label>Note (optional)<textarea name="note" rows="3" maxLength="2000" placeholder="Anything we should know?"/></label><label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off"/></label><button className="button button-orange" disabled={submitting}>{submitting ? 'Sending request…' : 'Request a quote'} <ArrowRight size={17}/></button><small>Our team will contact you to confirm product details, availability and pricing. Requesting a quote does not reserve items.</small></form></aside></div>}</div></main></>;
}
