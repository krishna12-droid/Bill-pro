import React, { useEffect, useState, useRef, useCallback } from 'react';
import { api } from '../../api';
import { useAuth } from '../../AuthContext';
import { useToast } from '../../ToastContext';
import { Search, Plus, Minus, Trash2, ShoppingCart, Receipt, X, Download, CreditCard, User } from 'lucide-react';
import { generateBillPDF } from '../../generateBillPDF';

const PAYMENT_MODES = ['Cash', 'UPI', 'Card', 'Net Banking', 'Cheque', 'NEFT/RTGS'];

function ProductSearchBox({ onAdd }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef();

  const search = useCallback(async (q) => {
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    try {
      const r = await api.get('/products', { search: q, activeOnly: 'true' });
      setResults(r);
    } catch { setResults([]); }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => search(query), 250);
    return () => clearTimeout(timer);
  }, [query, search]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleAdd = (product) => {
    onAdd(product);
    setQuery('');
    setResults([]);
    setOpen(false);
  };

  return (
    <div ref={ref} className="product-search-wrap">
      <div className="search-bar" style={{ maxWidth: '100%' }}>
        <Search size={15} className="search-icon" />
        <input
          id="billing-product-search"
          placeholder="Search product by name..."
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          autoComplete="off"
          style={{
            padding: '14px 16px 14px 44px',
            fontSize: 15,
            background: 'var(--bg-input)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text)',
            width: '100%',
            outline: 'none',
          }}
          onFocus2={e => e.target.style.borderColor = 'var(--primary)'}
        />
      </div>
      {open && query && (
        <div className="product-dropdown">
          {loading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div className="spinner" style={{ margin: '0 auto' }} />
            </div>
          ) : results.length === 0 ? (
            <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              No products found for "{query}"
            </div>
          ) : (
            results.map(p => (
              <div
                key={p.id}
                className="product-dropdown-item"
                onClick={() => handleAdd(p)}
                id={`product-option-${p.id}`}
              >
                <div>
                  <div className="product-dropdown-name">{p.name}</div>
                  <div className="product-dropdown-meta">
                    {p.category && <span style={{ marginRight: 8 }}>{p.category}</span>}
                    <span>HSN: {p.hsnCode || '—'}</span>
                    <span style={{ marginLeft: 8 }}>GST: {p.gstRate}%</span>
                    <span style={{ marginLeft: 8 }}>per {p.unit}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="product-dropdown-price">₹{p.price.toFixed(2)}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>excl. GST</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function NewBill() {
  const { settings } = useAuth();
  const { success, error } = useToast();
  const sym = settings?.currencySymbol || '₹';

  const [cartItems, setCartItems] = useState([]); // { product, quantity }
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastBill, setLastBill] = useState(null);

  const addProduct = (product) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (productId, qty) => {
    const newQty = Math.max(1, parseInt(qty) || 1);
    setCartItems(prev => prev.map(i => i.product.id === productId ? { ...i, quantity: newQty } : i));
  };

  const removeItem = (productId) => {
    setCartItems(prev => prev.filter(i => i.product.id !== productId));
  };

  const clearCart = () => setCartItems([]);

  // Calculations
  const cartTotals = cartItems.map(({ product, quantity }) => {
    const subtotal = product.price * quantity;
    const gstAmt = (subtotal * product.gstRate) / 100;
    return { product, quantity, subtotal, gstAmt, total: subtotal + gstAmt };
  });

  const totalSubtotal = cartTotals.reduce((s, i) => s + i.subtotal, 0);
  const totalGst = cartTotals.reduce((s, i) => s + i.gstAmt, 0);
  const grandTotal = totalSubtotal + totalGst;

  // GST group breakdown
  const gstGroups = {};
  cartTotals.forEach(({ product, subtotal, gstAmt }) => {
    const rate = product.gstRate;
    if (!gstGroups[rate]) gstGroups[rate] = { rate, taxable: 0, cgst: 0, sgst: 0, total: 0 };
    gstGroups[rate].taxable += subtotal;
    gstGroups[rate].cgst += gstAmt / 2;
    gstGroups[rate].sgst += gstAmt / 2;
    gstGroups[rate].total += gstAmt;
  });

  const handleSubmit = async () => {
    if (cartItems.length === 0) { error('Add at least one item to the cart'); return; }
    setSubmitting(true);
    try {
      const payload = {
        clientName: clientName || 'Guest',
        clientPhone: clientPhone || null,
        clientEmail: clientEmail || null,
        clientAddress: clientAddress || null,
        paymentMode,
        notes: notes || null,
        createdBy: 'billing',
        items: cartItems.map(({ product, quantity }) => ({
          productId: product.id,
          productName: product.name,
          price: product.price,
          quantity,
          gstRate: product.gstRate,
        })),
      };
      const invoice = await api.post('/invoices', payload);
      setLastBill(invoice);
      success(`Bill ${invoice.invoiceNumber} created successfully!`);
      clearCart();
      setClientName('');
      setClientPhone('');
      setClientEmail('');
      setClientAddress('');
      setNotes('');
    } catch (e) {
      error('Failed to create bill. Please try again.');
    }
    setSubmitting(false);
  };

  const handleDownloadLastBill = () => {
    if (!lastBill) return;
    generateBillPDF(lastBill, settings);
    success('Bill PDF downloaded!');
  };

  return (
    <div className="anim-fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">New Bill</h1>
          <p className="page-subtitle">Search products, add to cart, and generate invoice</p>
        </div>
        {lastBill && (
          <button id="download-last-bill-btn" className="btn btn-success" onClick={handleDownloadLastBill}>
            <Download size={16} /> Download Last Bill ({lastBill.invoiceNumber})
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, alignItems: 'start' }}>
        {/* LEFT: Cart */}
        <div>
          {/* Product Search */}
          <div className="glass mb-20 p-24">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <ShoppingCart size={18} color="var(--primary-light)" />
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Add Products</h2>
              {cartItems.length > 0 && (
                <span className="badge badge-primary" style={{ marginLeft: 'auto' }}>{cartItems.length} item{cartItems.length !== 1 ? 's' : ''}</span>
              )}
            </div>
            <ProductSearchBox onAdd={addProduct} />
          </div>

          {/* Cart Items */}
          {cartItems.length === 0 ? (
            <div className="glass">
              <div className="empty-state">
                <div className="empty-state-icon"><ShoppingCart size={28} /></div>
                <h3 className="empty-state-title">Cart is empty</h3>
                <p className="empty-state-desc">Search for products above and add them to the cart</p>
              </div>
            </div>
          ) : (
            <div className="glass">
              {/* Cart Header */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>Cart Items</span>
                <button className="btn btn-danger btn-sm" onClick={clearCart}>
                  <X size={13} /> Clear All
                </button>
              </div>

              {/* Headers */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 90px 80px 100px 40px', gap: 8, padding: '10px 20px', background: 'rgba(0,0,0,0.1)' }}>
                {['Product', 'Qty', 'Rate', 'GST', 'Total', ''].map(h => (
                  <div key={h} style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--text-muted)' }}>{h}</div>
                ))}
              </div>

              {/* Items */}
              {cartTotals.map(({ product, quantity, subtotal, gstAmt, total }) => (
                <div
                  key={product.id}
                  style={{ display: 'grid', gridTemplateColumns: '1fr 90px 90px 80px 100px 40px', gap: 8, padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)', alignItems: 'center' }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{product.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {product.category && <span style={{ marginRight: 8 }}>{product.category}</span>}
                      HSN: {product.hsnCode || '—'}
                    </div>
                  </div>

                  {/* Qty */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <button
                      className="btn btn-ghost btn-icon btn-sm"
                      style={{ padding: 4 }}
                      onClick={() => updateQty(product.id, quantity - 1)}
                    >
                      <Minus size={12} />
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={e => updateQty(product.id, e.target.value)}
                      style={{
                        width: 38, textAlign: 'center', padding: '4px 2px', fontSize: 13,
                        background: 'var(--bg-input)', border: '1px solid var(--border)',
                        borderRadius: 6, color: 'var(--text)'
                      }}
                    />
                    <button
                      className="btn btn-ghost btn-icon btn-sm"
                      style={{ padding: 4 }}
                      onClick={() => updateQty(product.id, quantity + 1)}
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  <div style={{ fontSize: 14 }}>{sym}{product.price.toFixed(2)}</div>

                  <div>
                    <span className="badge badge-warning" style={{ fontSize: 10 }}>{product.gstRate}%</span>
                    <div style={{ fontSize: 11, color: 'var(--warning)', marginTop: 2 }}>+{sym}{gstAmt.toFixed(2)}</div>
                  </div>

                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--accent)' }}>
                    {sym}{total.toFixed(2)}
                  </div>

                  <button
                    className="btn btn-danger btn-icon btn-sm"
                    onClick={() => removeItem(product.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}

              {/* GST Breakdown */}
              {Object.values(gstGroups).length > 0 && (
                <div style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.05)', borderTop: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text-muted)', marginBottom: 10 }}>
                    GST Breakdown
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
                    {Object.values(gstGroups).map(g => (
                      <div key={g.rate} style={{ padding: '10px 12px', background: 'var(--warning-bg)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,215,64,0.15)' }}>
                        <div style={{ fontSize: 12, color: 'var(--warning)', fontWeight: 700 }}>GST {g.rate}%</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                          Taxable: {sym}{g.taxable.toFixed(2)}<br />
                          CGST ({g.rate / 2}%): {sym}{g.cgst.toFixed(2)}<br />
                          SGST ({g.rate / 2}%): {sym}{g.sgst.toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Customer Details */}
          <div className="glass mt-20 p-24">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <User size={18} color="var(--accent)" />
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Customer Details</h2>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>(Optional)</span>
            </div>
            <div className="grid-2">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Customer Name</label>
                <input id="customer-name" className="form-input" placeholder="Leave blank for Guest" value={clientName} onChange={e => setClientName(e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Phone Number</label>
                <input id="customer-phone" className="form-input" placeholder="+91 98765 43210" value={clientPhone} onChange={e => setClientPhone(e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Email</label>
                <input id="customer-email" type="email" className="form-input" placeholder="customer@email.com" value={clientEmail} onChange={e => setClientEmail(e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Payment Mode</label>
                <select id="payment-mode" className="form-select" value={paymentMode} onChange={e => setPaymentMode(e.target.value)}>
                  {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                <label className="form-label">Address</label>
                <textarea id="customer-address" className="form-textarea" rows={2} placeholder="Customer address..." value={clientAddress} onChange={e => setClientAddress(e.target.value)} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                <label className="form-label">Notes</label>
                <textarea id="bill-notes" className="form-textarea" rows={2} placeholder="Additional notes for the bill..." value={notes} onChange={e => setNotes(e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Summary + Generate */}
        <div style={{ position: 'sticky', top: 24 }}>
          <div className="glass p-24">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <Receipt size={18} color="var(--primary-light)" />
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Bill Summary</h2>
            </div>

            {cartItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <Receipt size={36} style={{ opacity: 0.3, marginBottom: 12 }} />
                <p style={{ fontSize: 13 }}>Add items to see summary</p>
              </div>
            ) : (
              <>
                {/* Item Summary */}
                <div style={{ marginBottom: 16 }}>
                  {cartTotals.map(({ product, quantity, total }) => (
                    <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{product.name} × {quantity}</span>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{sym}{total.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div style={{ background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: 20 }}>
                  <div className="gst-summary-row">
                    <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Subtotal (excl. GST)</span>
                    <span style={{ fontSize: 14 }}>{sym}{totalSubtotal.toFixed(2)}</span>
                  </div>
                  {Object.values(gstGroups).map(g => (
                    <div key={g.rate} className="gst-summary-row">
                      <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>GST @ {g.rate}%</span>
                      <span style={{ fontSize: 13, color: 'var(--warning)' }}>{sym}{g.total.toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="gst-summary-row total" style={{ marginTop: 12, paddingTop: 14, borderTop: '2px solid var(--border)' }}>
                    <span style={{ fontSize: 16 }}>Grand Total</span>
                    <span style={{ fontSize: 22, color: 'var(--accent)' }}>{sym}{grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Payment Mode Display */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, padding: '10px 14px', background: 'var(--primary-bg)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(108,99,255,0.2)' }}>
                  <CreditCard size={15} color="var(--primary-light)" />
                  <span style={{ fontSize: 13, color: 'var(--primary-light)' }}>Payment: {paymentMode}</span>
                </div>

                {/* Generate Button */}
                <button
                  id="generate-bill-btn"
                  className="btn btn-primary w-full btn-lg"
                  onClick={handleSubmit}
                  disabled={submitting || cartItems.length === 0}
                  style={{ marginBottom: 12 }}
                >
                  {submitting
                    ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Generating...</>
                    : <><Receipt size={18} /> Generate Bill</>
                  }
                </button>

                {lastBill && (
                  <button
                    id="download-bill-btn"
                    className="btn btn-success w-full"
                    onClick={handleDownloadLastBill}
                  >
                    <Download size={16} /> Download PDF ({lastBill.invoiceNumber})
                  </button>
                )}
              </>
            )}
          </div>

          {/* GST Info Card */}
          <div className="glass mt-16 p-20" style={{ fontSize: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', fontSize: 11 }}>
              GST Rules Applied
            </div>
            <div style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
              • GST calculated per item as per product's rate<br />
              • Bill amount = Subtotal + CGST + SGST<br />
              • CGST & SGST each = GST Rate ÷ 2<br />
              • IGST applies for inter-state transactions
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
