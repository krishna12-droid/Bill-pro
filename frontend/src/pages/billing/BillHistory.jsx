import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../AuthContext';
import { useToast } from '../../ToastContext';
import { Download, Search, FileText, Eye, X } from 'lucide-react';
import { generateBillPDF } from '../../generateBillPDF';

function InvoicePreviewModal({ invoice, settings, onClose }) {
  if (!invoice) return null;
  const sym = settings?.currencySymbol || '₹';
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: '100%', maxWidth: 600 }}>
        <div className="modal-header">
          <h2 className="modal-title">{invoice.invoiceNumber}</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-success btn-sm" onClick={() => generateBillPDF(invoice, settings)}>
              <Download size={14} /> Download PDF
            </button>
            <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
          </div>
        </div>
        <div className="modal-body">
          {/* Customer + Meta */}
          <div className="grid-2 mb-16">
            {[
              { l: 'Bill To', v: invoice.clientName || 'Guest' },
              { l: 'Date', v: new Date(invoice.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) },
              { l: 'Phone', v: invoice.clientPhone || '—' },
              { l: 'Payment', v: invoice.paymentMode },
            ].map(({ l, v }) => (
              <div key={l} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{l}</div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{v}</div>
              </div>
            ))}
          </div>

          {/* Items */}
          <div className="table-container glass-sm mb-16">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>GST%</th>
                  <th>GST</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {(invoice.items || []).map(item => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 500 }}>{item.productName}</td>
                    <td>{item.quantity}</td>
                    <td>{sym}{item.price.toFixed(2)}</td>
                    <td><span className="badge badge-accent" style={{ fontSize: 10 }}>{item.gstRate}%</span></td>
                    <td style={{ color: 'var(--warning)' }}>{sym}{item.gstAmount.toFixed(2)}</td>
                    <td style={{ fontWeight: 700 }}>{sym}{item.totalAmount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div style={{ maxWidth: 280, marginLeft: 'auto' }}>
            <div className="gst-summary-row">
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <span>{sym}{(invoice.subtotal || 0).toFixed(2)}</span>
            </div>
            <div className="gst-summary-row">
              <span style={{ color: 'var(--text-muted)' }}>GST</span>
              <span style={{ color: 'var(--warning)' }}>{sym}{(invoice.gstAmount || 0).toFixed(2)}</span>
            </div>
            <div className="gst-summary-row total">
              <span>Grand Total</span>
              <span style={{ color: 'var(--accent)' }}>{sym}{(invoice.totalAmount || 0).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BillHistory() {
  const { settings } = useAuth();
  const { error } = useToast();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewInvoice, setViewInvoice] = useState(null);
  const sym = settings?.currencySymbol || '₹';

  const load = () => {
    setLoading(true);
    api.get('/invoices', { search: search || undefined })
      .then(setInvoices)
      .catch(() => error('Failed to load invoices'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const filtered = invoices.filter(i => i.createdBy === 'billing' || true); // show all, admin sees all

  return (
    <div className="anim-fade-in">
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Bill History</h1>
          <p className="page-subtitle">{filtered.length} bills generated</p>
        </div>
      </div>

      <div className="glass mb-20 p-20">
        <div className="search-bar" style={{ maxWidth: '100%' }}>
          <Search size={15} className="search-icon" />
          <input
            id="history-search"
            placeholder="Search by customer name, invoice number..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="glass table-container">
        <table>
          <thead>
            <tr>
              <th>Invoice No</th>
              <th>Customer</th>
              <th>Date & Time</th>
              <th>Items</th>
              <th>Subtotal</th>
              <th>GST</th>
              <th>Total</th>
              <th>Payment</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40 }}>
                <div className="spinner" style={{ margin: '0 auto' }} />
              </td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={9}>
                <div className="empty-state">
                  <div className="empty-state-icon"><FileText size={28} /></div>
                  <h3 className="empty-state-title">No bills yet</h3>
                  <p className="empty-state-desc">Create a new bill to see history here</p>
                </div>
              </td></tr>
            ) : (
              filtered.map(inv => (
                <tr key={inv.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 13, color: 'var(--primary-light)' }}>{inv.invoiceNumber}</td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{inv.clientName || 'Guest'}</div>
                    {inv.clientPhone && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{inv.clientPhone}</div>}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {new Date(inv.date).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{inv.items?.length || 0}</td>
                  <td>{sym}{(inv.subtotal || 0).toFixed(2)}</td>
                  <td style={{ color: 'var(--warning)' }}>{sym}{(inv.gstAmount || 0).toFixed(2)}</td>
                  <td style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 15 }}>{sym}{(inv.totalAmount || 0).toFixed(2)}</td>
                  <td><span className="badge badge-primary" style={{ fontSize: 10 }}>{inv.paymentMode || 'Cash'}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setViewInvoice(inv)} title="View">
                        <Eye size={14} />
                      </button>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => generateBillPDF(inv, settings)} title="Download PDF">
                        <Download size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {viewInvoice && (
        <InvoicePreviewModal
          invoice={viewInvoice}
          settings={settings}
          onClose={() => setViewInvoice(null)}
        />
      )}
    </div>
  );
}
