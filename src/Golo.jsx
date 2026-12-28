import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Bot, MessageCircle, Send, X } from 'lucide-react';

const topics = [
  ['Sign in', '/login', 'Open the sign-in page. Enter your email and password. Never share your password in chat.'],
  ['Create account', '/register', 'Open the registration page and complete the form. Use a strong password and keep it private.'],
  ['Find products', '/products', 'Browse the catalogue or use search to find equipment.'],
  ['View cart', '/cart', 'Open your cart to review items, change quantities or remove products.'],
  ['Checkout and payment', '/cart', 'There is no online checkout or payment processing on this website yet. Open your cart and send your order to our team on WhatsApp. They will confirm availability, final price, delivery and payment arrangements before you pay.'],
  ['Close an order', '/account', 'For an existing order, check your account or contact our team on WhatsApp to confirm its status. Do not assume an order is completed until the team confirms it.']
];

export default function Golo({ whatsappUrl }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Hello! I’m Golo. I can guide you through shopping, accounts and orders. What would you like help with?' }]);
  const [input, setInput] = useState('');
  const end = useRef(null);
  const location = useLocation();
  useEffect(() => { if (open) end.current?.scrollIntoView({ block: 'nearest' }); }, [open, messages]);
  useEffect(() => { setOpen(false); }, [location.pathname]);
  const ask = (topic) => {
    setMessages(current => [...current, { role: 'user', text: topic[0] }, { role: 'assistant', text: topic[2], path: topic[1] }]);
  };
  const submit = event => {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput('');
    const value = text.toLowerCase();
    const index = /register|sign up|create account/.test(value) ? 1 : /login|log in|sign in|password/.test(value) ? 0 : /cart|basket/.test(value) ? 3 : /pay|checkout|secure/.test(value) ? 4 : /close|complete|status|order/.test(value) ? 5 : /product|shop|price|find/.test(value) ? 2 : -1;
    if (index >= 0) {
      setMessages(current => [...current, { role: 'user', text }, { role: 'assistant', text: topics[index][2], path: topics[index][1] }]);
    } else {
      setMessages(current => [...current, { role: 'user', text }, { role: 'assistant', text: 'I can guide you through accounts, products, cart and WhatsApp orders. Choose a topic below or contact our team for personal assistance.' }]);
    }
  };
  return <div className="golo-widget">
    {open && <section className="golo-panel" id="golo-panel" aria-label="Golo shopping assistant">
      <header><Bot size={22}/><div><strong>Golo</strong><small>Shopping assistant</small></div><button type="button" aria-label="Close Golo" onClick={() => setOpen(false)}><X size={21}/></button></header>
      <div className="golo-messages" aria-live="polite">{messages.map((message, i) => <div key={i} className={'golo-message '+message.role}><p>{message.text}</p>{message.path && <Link to={message.path}>Open page →</Link>}</div>)}<div ref={end}/></div>
      <div className="golo-topics">{topics.map(topic => <button type="button" key={topic[0]} onClick={() => ask(topic)}>{topic[0]}</button>)}</div>
      <form onSubmit={submit}><input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask Golo…" aria-label="Ask Golo" maxLength={300}/><button type="submit" aria-label="Send message"><Send size={19}/></button></form>
      <a className="golo-human" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Need a person? Contact us on WhatsApp</a>
    </section>}
    <button type="button" className="golo-toggle" aria-expanded={open} aria-controls={open ? 'golo-panel' : undefined} onClick={() => setOpen(value => !value)}>{open ? <X size={22}/> : <MessageCircle size={22}/>}<span>Golo · WhatsApp</span></button>
  </div>;
}
