import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const CATEGORIES = ['All', 'Seed Pencils', 'Return Gifts', 'Combos', 'Personalised', 'School & College'];

export default function App() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [customName, setCustomName] = useState('');
  const [fontStyle, setFontStyle] = useState('Playful Kids');
  const [tagMessage, setTagMessage] = useState('');
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderStatus, setOrderStatus] = useState('');

  // Fetch products from Express API -> Supabase
  useEffect(() => {
    setLoading(true);
    fetch(`${API_URL}/api/products?category=${encodeURIComponent(category)}`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [category]);

  const addToCart = (product, tier = null) => {
    const qty = tier ? tier.qty : 1;
    const unitPrice = tier ? tier.price_per_unit : Number(product.base_price);

    setCart((prev) => [
      ...prev,
      {
        id: `${product.id}-${Date.now()}`,
        product_id: product.id,
        name: product.name,
        qty,
        unit_price: unitPrice,
        subtotal: qty * unitPrice,
        printed_name: product.details?.supports_custom_name && customName ? `${customName} (${fontStyle})` : null,
        birthday_tag: product.details?.supports_custom_tag && tagMessage ? tagMessage : null,
      },
    ]);
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((item) => item.id !== id));

  const totalAmount = cart.reduce((sum, item) => sum + item.subtotal, 0);

  // Send order JSON to Express API -> Supabase 'orders' table
  const handleCheckout = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);

    const payload = {
      customer_name: form.get('customer_name'),
      phone: form.get('phone'),
      needed_by_date: form.get('needed_by_date') || null,
      total_amount: totalAmount,
      items: cart,
    };

    const res = await fetch(`${API_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setOrderStatus('Thank you! Your order has been placed. We will contact you shortly to confirm your customisation details.');
      setCart([]);
      e.target.reset();
    } else {
      setOrderStatus('Failed to submit order. Make sure your Express backend is running on port 5000.');
    }
  };

  return (
    <div style={{ background: '#FAF8F5', minHeight: '100vh', color: '#1F2937', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ background: '#2D6A4F', color: '#fff', textAlign: 'center', padding: '8px', fontSize: 13 }}>
        ST Stationary Boutique • Seed Pencils, Birthday Return Gifts & Custom Name-Printed Stationery
      </div>

      <div style={{ maxWidth: 1080, margin: '0 auto', padding: '24px 16px' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, color: '#2D6A4F', fontSize: 28 }}>ST Stationary Boutique</h1>
            <p style={{ margin: '4px 0 0', color: '#555' }}>Curated School, College, Eco Seed Pencils & Custom Gift Combos</p>
          </div>
          <div style={{ background: '#E76F51', color: '#fff', padding: '8px 16px', borderRadius: 20, fontWeight: 600 }}>
            Cart: {cart.length} item(s) • ₹{totalAmount}
          </div>
        </header>

        {/* Live Personalisation Studio */}
        <section style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, padding: 16, marginBottom: 24 }}>
          <h3 style={{ margin: '0 0 10px', color: '#2D6A4F' }}>✨ Personalise Your Pencils, Notebooks & Return Gift Tags</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Name to print (e.g., Aarav K)"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc', flex: '1 1 220px' }}
            />
            <select
              value={fontStyle}
              onChange={(e) => setFontStyle(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc' }}
            >
              <option>Playful Kids</option>
              <option>Elegant Cursive</option>
              <option>Bold Modern</option>
            </select>
            <input
              type="text"
              placeholder="Birthday return gift tag note (optional)"
              value={tagMessage}
              onChange={(e) => setTagMessage(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc', flex: '1 1 260px' }}
            />
          </div>
          {customName && (
            <p style={{ margin: '10px 0 0', fontSize: 14, color: '#2D6A4F' }}>
              Live Print Preview ({fontStyle}): <strong>✏️ {customName}</strong>
            </p>
          )}
        </section>

        {/* Category Filter Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: '8px 16px',
                borderRadius: 20,
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                background: category === cat ? '#2D6A4F' : '#E5E7EB',
                color: category === cat ? '#fff' : '#1F2937',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {loading ? (
          <p>Loading curated stationery collections...</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 18 }}>
            {products.map((p) => (
              <div key={p.id} style={{ background: '#fff', borderRadius: 12, padding: 18, border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#2D6A4F', background: '#E2ECE9', padding: '4px 10px', borderRadius: 12 }}>
                    {p.stock_status}
                  </span>
                  <h3 style={{ margin: '10px 0 6px' }}>{p.name}</h3>
                  <p style={{ fontSize: 14, color: '#555', margin: '0 0 10px' }}>{p.details?.description}</p>

                  {p.details?.includes && (
                    <ul style={{ paddingLeft: 18, fontSize: 13, color: '#444', margin: '0 0 12px' }}>
                      {p.details.includes.map((inc, idx) => <li key={idx}>{inc}</li>)}
                    </ul>
                  )}

                  {p.details?.seeds && (
                    <p style={{ fontSize: 12, color: '#2D6A4F' }}>🌱 Seeds: {p.details.seeds.join(', ')}</p>
                  )}
                </div>

                <div style={{ marginTop: 12 }}>
                  {p.details?.pack_tiers ? (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {p.details.pack_tiers.map((tier) => (
                        <button
                          key={tier.qty}
                          onClick={() => addToCart(p, tier)}
                          style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #2D6A4F', background: '#FAF8F5', color: '#2D6A4F', fontWeight: 600, cursor: 'pointer', fontSize: 12 }}
                        >
                          Pack of {tier.qty} (₹{tier.price_per_unit}/pc)
                        </button>
                      ))}
                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart(p)}
                      style={{ width: '100%', padding: '10px', borderRadius: 8, border: 'none', background: '#2D6A4F', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Add to Cart — ₹{p.base_price}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Order Checkout Section */}
        {cart.length > 0 && (
          <section style={{ marginTop: 32, background: '#fff', border: '2px solid #E76F51', borderRadius: 12, padding: 20 }}>
            <h2 style={{ marginTop: 0 }}>Your Order Summary (₹{totalAmount})</h2>
            {cart.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee' }}>
                <div>
                  <strong>{item.name}</strong> × {item.qty} (₹{item.unit_price}/pc)
                  {item.printed_name && <div style={{ fontSize: 13, color: '#2D6A4F' }}>Print Name: {item.printed_name}</div>}
                  {item.birthday_tag && <div style={{ fontSize: 13, color: '#E76F51' }}>Tag Note: "{item.birthday_tag}"</div>}
                </div>
                <div>
                  <strong>₹{item.subtotal}</strong>{' '}
                  <button onClick={() => removeFromCart(item.id)} style={{ marginLeft: 8, color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>✕</button>
                </div>
              </div>
            ))}

            <form onSubmit={handleCheckout} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
              <input name="customer_name" placeholder="Your Full Name" required style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc', flex: '1 1 180px' }} />
              <input name="phone" placeholder="WhatsApp Number" required style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc', flex: '1 1 160px' }} />
              <input name="needed_by_date" type="date" title="Needed By Date" style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc' }} />
              <button type="submit" style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: '#E76F51', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                Place Online Order
              </button>
            </form>
          </section>
        )}

        {orderStatus && (
          <p style={{ marginTop: 16, padding: 12, background: '#E2ECE9', color: '#2D6A4F', borderRadius: 8, fontWeight: 600 }}>
            {orderStatus}
          </p>
        )}
      </div>
    </div>
  );
}
