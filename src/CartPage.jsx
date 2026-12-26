import { Link } from 'react-router';
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2, MessageCircle } from 'lucide-react';
import { Seo } from './Seo.jsx';

const WHATSAPP_NUMBER = '254208264705';

export default function CartPage({ cart }) {
  const { items, setQuantity, removeItem, clearCart } = cart;

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  const allPricesKnown = items.length > 0 &&
    items.every((item) => !item.priceOnRequest && item.price != null);

  const knownTotal = allPricesKnown
    ? items.reduce((total, item) => total + Number(item.price) * item.quantity, 0)
    : null;

  const formatPrice = (price) =>
    `KSh ${Number(price).toLocaleString('en-KE')}`;

  const whatsappMessage = () => {
    const lines = [
      'Hello Rashid Golo Beauty Company,',
      '',
      'I would like to order the following equipment:',
      ''
    ];

    items.forEach((item, index) => {
      const price = item.priceOnRequest || item.price == null
        ? 'Price to be confirmed'
        : formatPrice(item.price);

      lines.push(`${index + 1}. ${item.name}`);
      lines.push(`Category: ${item.category}`);
      lines.push(`Quantity: ${item.quantity}`);
      lines.push(`Unit price: ${price}`);

      if (!item.priceOnRequest && item.price != null) {
        lines.push(`Line total: ${formatPrice(Number(item.price) * item.quantity)}`);
      }

      lines.push('');
    });

    if (knownTotal !== null) {
      lines.push(`Listed total: ${formatPrice(knownTotal)}`);
    } else {
      lines.push('Please confirm the current prices and availability.');
    }

    lines.push('');
    lines.push('Please let me know the next steps for completing this order.');
    lines.push('');
    lines.push('Thank you.');

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <>
      <Seo
        title="Shopping Cart | Rashid Golo Beauty Company"
        description="Review your selected barber, salon and spa equipment and send your order to Rashid Golo Beauty Company on WhatsApp."
        path="/cart"
        noIndex
      />

      <main className="page-main">
        <div className="container">
          <div className="breadcrumbs">
            <Link to="/">Home</Link>
            <span>/</span>
            <b>Shopping cart</b>
          </div>

          <div className="page-title-row">
            <div>
              <span className="eyebrow">Your selected equipment</span>
              <h1>Shopping cart</h1>
              <p>Review your items and send your order directly to our team on WhatsApp.</p>
            </div>
            <span className="result-count">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          {!items.length ? (
            <div className="empty-state cart-empty">
              <ShoppingCart size={34} />
              <h2>Your cart is empty</h2>
              <p>Explore our barber, salon and spa equipment catalogue.</p>
              <Link className="button button-orange" to="/products">
                Browse products <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              <section className="cart-items" aria-label="Products in your shopping cart">
                {items.map((item) => (
                  <article className="cart-item" key={item.slug}>
                    <Link className="cart-thumb" to={`/products/${item.slug}`}>
                      {item.image
                        ? <img src={item.image} alt={item.name} loading="lazy" />
                        : <span aria-hidden="true">✦</span>}
                    </Link>

                    <div className="cart-item-copy">
                      <span>{item.category}</span>
                      <Link to={`/products/${item.slug}`}>
                        <h2>{item.name}</h2>
                      </Link>
                      <strong>
                        {item.priceOnRequest || item.price == null
                          ? 'Price on request'
                          : formatPrice(item.price)}
                      </strong>
                    </div>

                    <div className="quantity-control" aria-label={`Quantity for ${item.name}`}>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.slug, item.quantity - 1)}
                        aria-label={`Reduce ${item.name} quantity`}
                      >
                        <Minus size={15} />
                      </button>
                      <output>{item.quantity}</output>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.slug, item.quantity + 1)}
                        aria-label={`Add one ${item.name}`}
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <button
                      className="remove-item"
                      type="button"
                      onClick={() => removeItem(item.slug)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </article>
                ))}

                <button className="text-link clear-cart" type="button" onClick={clearCart}>
                  Clear cart
                </button>
              </section>

              <aside className="cart-summary">
                <span className="eyebrow">Order summary</span>
                <h2>Ready to order?</h2>
                <div className="cart-summary-row">
                  <span>Selected products</span>
                  <strong>{itemCount}</strong>
                </div>
                <div className="cart-summary-total">
                  <span>{knownTotal === null ? 'Total' : 'Listed total'}</span>
                  <strong>
                    {knownTotal === null ? 'Price confirmation required' : formatPrice(knownTotal)}
                  </strong>
                </div>

                <a
                  className="button button-orange whatsapp-order-button"
                  href={whatsappMessage()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={19} />
                  Order via WhatsApp
                  <ArrowRight size={17} />
                </a>

                <p className="cart-summary-note">
                  Your selected products and quantities will be included in your WhatsApp message.
                  Our team will confirm availability, final pricing and delivery arrangements.
                  No online payment is taken on this page.
                </p>

                <Link className="continue-shopping" to="/products">
                  Continue shopping
                </Link>
              </aside>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

