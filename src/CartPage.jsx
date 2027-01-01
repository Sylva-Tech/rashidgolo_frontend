import { useState } from 'react';
import { countyOptions, constituencyOptions, wardOptions } from 'kenya-regions';
import { Link } from 'react-router';
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2, MessageCircle, MapPin, Truck } from 'lucide-react';
import { Seo } from './Seo.jsx';

const WHATSAPP_NUMBER = String(import.meta.env.VITE_WHATSAPP_NUMBER || '+254102219894').replace(/\\D/g, '');

export default function CartPage({ cart }) {
  const { items, setQuantity, removeItem, clearCart } = cart;
  const [delivery, setDelivery] = useState({ name: '', phone: '', email: '', county: '', constituency: '', ward: '', location: '', sublocation: '', village: '', landmark: '', note: '' });
  const counties = countyOptions();
  const constituencies = delivery.county ? constituencyOptions({ county: Number(delivery.county) }) : [];
  const wards = delivery.constituency ? wardOptions({ constituency: Number(delivery.constituency) }) : [];
  const selectedCounty = counties.find((option) => option.value === delivery.county)?.label || delivery.county;
  const selectedConstituency = constituencies.find((option) => option.value === delivery.constituency)?.label || delivery.constituency;
  const selectedWard = wards.find((option) => option.value === delivery.ward)?.label || delivery.ward;
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const allPricesKnown = items.length > 0 && items.every((item) => !item.priceOnRequest && item.price != null);
  const knownTotal = allPricesKnown ? items.reduce((total, item) => total + Number(item.price) * item.quantity, 0) : null;
  const formatPrice = (price) => `KSh ${Number(price).toLocaleString('en-KE')}`;
  const update = (field) => (event) => setDelivery((current) => ({ ...current, [field]: event.target.value }));
  const whatsappOrder = (event) => {
    event.preventDefault();
    if (!items.length) return;
    const lines = [
      'Hello Rashid Golo Beauty Company,',
      '',
      'I would like to request an order quotation for:',
      '',
      ...items.flatMap((item, index) => [
        `${index + 1}. ${item.name}`,
        `Category: ${item.category}`,
        `Quantity: ${item.quantity}`,
        `Unit price: ${item.priceOnRequest || item.price == null ? 'Price to be confirmed' : formatPrice(item.price)}`,
        ''
      ]),
      knownTotal === null ? 'Please confirm the current prices and availability.' : `Listed total: ${formatPrice(knownTotal)}`,
      '',
      'CUSTOMER DETAILS',
      `Name: ${delivery.name}`,
      `Phone: ${delivery.phone}`,
      `Email: ${delivery.email || 'Not provided'}`,
      '',
      'DELIVERY ADDRESS',
      `County: ${selectedCounty}`,
      `Constituency: ${selectedConstituency}`,
      `Ward: ${selectedWard}`,
      `Location: ${delivery.location}`,
      `Sublocation: ${delivery.sublocation}`,
      `Village/Estate: ${delivery.village || 'Not provided'}`,
      `Landmark: ${delivery.landmark}`,
      delivery.note ? `Additional instructions: ${delivery.note}` : '',
      '',
      'Please confirm delivery availability, charges, final pricing and the next steps. Thank you.'
    ].filter(Boolean);
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <Seo title="Shopping Cart | Rashid Golo Beauty Company" description="Review your selected barber, salon and spa equipment and request an order quotation with delivery details." path="/cart" noIndex />
      <main className="page-main cart-page">
        <div className="container">
          <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><b>Shopping cart</b></div>
          <div className="page-title-row"><div><span className="eyebrow">Your selected equipment</span><h1>Shopping cart</h1><p>Review your products and share your delivery details to request a quotation.</p></div><span className="result-count">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span></div>
          {!items.length ? (
            <div className="empty-state cart-empty"><ShoppingCart size={34}/><h2>Your cart is empty</h2><p>Explore our barber, salon and spa equipment catalogue.</p><Link className="button button-orange" to="/products">Browse products <ArrowRight size={16}/></Link></div>
          ) : (
            <div className="cart-layout">
              <section className="cart-items" aria-label="Products in your shopping cart">
                {items.map((item) => (
                  <article className="cart-item" key={item.slug}>
                    <Link className="cart-thumb" to={`/products/${item.slug}`}>{item.image ? <img src={item.image} alt={item.name} loading="lazy"/> : <span aria-hidden="true">✦</span>}</Link>
                    <div className="cart-item-copy"><span>{item.category}</span><Link className="cart-item-title-link" to={`/products/${item.slug}`}><h2>{item.name}</h2></Link>{item.description && <p className="cart-item-description">{item.description}</p>}<strong>{item.priceOnRequest || item.price == null ? 'Price on request' : formatPrice(item.price)}</strong><Link className="cart-item-view-link" to={`/products/${item.slug}`}>View full product details <ArrowRight size={14}/></Link></div>
                    <div className="quantity-control" aria-label={`Quantity for ${item.name}`}><button type="button" onClick={() => setQuantity(item.slug, item.quantity - 1)} aria-label={`Reduce ${item.name} quantity`}><Minus size={15}/></button><output>{item.quantity}</output><button type="button" onClick={() => setQuantity(item.slug, item.quantity + 1)} aria-label={`Add one ${item.name}`}><Plus size={15}/></button></div>
                    <button className="remove-item" type="button" onClick={() => removeItem(item.slug)} aria-label={`Remove ${item.name}`}><Trash2 size={17}/></button>
                  </article>
                ))}
                <button className="text-link clear-cart" type="button" onClick={clearCart}>Clear cart</button>
              </section>
              <aside className="cart-summary">
                <span className="eyebrow">Order summary</span><h2>Ready to request a quote?</h2>
                <div className="cart-summary-row"><span>Selected products</span><strong>{itemCount}</strong></div>
                <div className="cart-summary-total"><span>{knownTotal === null ? 'Total' : 'Listed total'}</span><strong>{knownTotal === null ? 'Price confirmation required' : formatPrice(knownTotal)}</strong></div>
                <p className="cart-summary-note">This is a quotation request. Our team will confirm stock, final pricing and delivery charges before you make payment.</p>
              </aside>
              <form className="delivery-form" onSubmit={whatsappOrder}>
                <div className="delivery-form-heading"><span className="eyebrow">Delivery information</span><h2><MapPin size={21}/> Where should we deliver?</h2><p>Choose your county, then complete the local address details. A clear landmark helps the rider or transporter find you.</p></div>
                <div className="delivery-fields">
                  <label>Full name<input value={delivery.name} onChange={update('name')} autoComplete="name" required maxLength="100" placeholder="Customer name"/></label>
                  <label>Phone number<input value={delivery.phone} onChange={update('phone')} autoComplete="tel" type="tel" required maxLength="30" placeholder="+254…"/></label>
                  <label>Email address <span>(optional)</span><input value={delivery.email} onChange={update('email')} autoComplete="email" type="email" maxLength="150" placeholder="you@example.com"/></label>
                  <label className="delivery-wide">County<select value={delivery.county} onChange={event=>setDelivery(current=>({...current,county:event.target.value,constituency:'',ward:'',location:'',sublocation:'',village:''}))} required><option value="">Select county</option>{counties.map(option=><option key={option.value} value={option.value}>{option.label} County</option>)}</select></label>
                  <label>Constituency<select value={delivery.constituency} onChange={event=>setDelivery(current=>({...current,constituency:event.target.value,ward:'',location:'',sublocation:'',village:''}))} required disabled={!delivery.county}><option value="">Select constituency</option>{constituencies.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                  <label>Ward<select value={delivery.ward} onChange={event=>setDelivery(current=>({...current,ward:event.target.value,location:'',sublocation:'',village:''}))} required disabled={!delivery.constituency}><option value="">Select ward</option>{wards.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                  <label>Location<input value={delivery.location} onChange={update('location')} required disabled={!delivery.ward.trim()} placeholder="Enter location"/></label>
                  <label>Sublocation<input value={delivery.sublocation} onChange={update('sublocation')} required disabled={!delivery.location.trim()} placeholder="Enter sublocation"/></label>
                  <label>Village / Estate <span>(optional)</span><input value={delivery.village} onChange={update('village')} disabled={!delivery.sublocation.trim()} placeholder="Village, estate or neighbourhood"/></label>
                  <label>Nearest landmark<input value={delivery.landmark} onChange={update('landmark')} required placeholder="School, church, market, building or road"/></label>
                  <label className="delivery-wide">Additional delivery instructions <span>(optional)</span><textarea value={delivery.note} onChange={update('note')} rows="3" maxLength="1000" placeholder="Gate details, directions or preferred delivery time"/></label>
                </div>
                <div className="delivery-form-footer"><p><Truck size={17}/> Delivery fees and timelines are confirmed by our team based on your destination and the products ordered.</p><button className="button button-orange whatsapp-order-button" type="submit"><MessageCircle size={19}/> Send order and address via WhatsApp <ArrowRight size={17}/></button><small>No online payment is taken on this page. Do not send payment details in WhatsApp.</small></div>
              </form>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
