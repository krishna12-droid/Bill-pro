import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../AuthContext';
import { useToast } from '../../ToastContext';
import { Search, Download, Trash2, CheckCircle, Clock, Eye, X, FileText } from 'lucide-react';
import { generateBillPDF } from '../../generateBillPDF';

function InvoiceDetailModal({ invoice, settings, onClose }) {
  if (!invoice) return null;
  const sym = settings?.currencySymbol || '₹';

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: '100%', maxWidth: 680 }}>
        <div className="modal-header">
          <h2 className="modal-title">
            Invoice: {invoice.invoiceNumber}
          </h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => generateBillPDF(invoice, settings)}
            >
              <Download size={14} /> Download PDF
            </button>
            <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
          </div>
        </div>
        <div className="modal-body" style={{ overflowY: 'auto', maxHeight: '70vh' }}>
          {/* Meta */}
          <div className="grid-2 mb-20">
            {[
              { label: 'Client', value: invoice.clientName || 'Guest' },
              { label: 'Phone', value: invoice.clientPhone || '—' },
              { label: 'Date', value: new Date(invoice.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) },
              { label: 'Payment', value: invoice.paymentMode || 'Cash' },
              { label: 'Status', value: <span className={`badge ${invoice.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>{invoice.status}</span> },
              { label: 'Created By', value: invoice.createdBy || '—' },
            ].map(item => (
              <div key={item.label} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{item.label}</div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{item.value}</div>
              </div>
            ))}
          </div>
          {invoice.clientAddress && (
            <div style={{ marginBottom: 16, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Address</div>
              <div style={{ fontSize: 14 }}>{invoice.clientAddress}</div>
            </div>
          )}

          {/* Items Table */}
          <div className="table-container glass-sm mb-20">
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
          <div style={{ maxWidth: 320, marginLeft: 'auto' }}>
            {[
              { label: 'Subtotal (Excl. GST)', value: `${sym}${(invoice.subtotal || 0).toFixed(2)}` },
              { label: 'Total GST', value: `${sym}${(invoice.gstAmount || 0).toFixed(2)}`, color: 'var(--warning)' },
            ].map(r => (
              <div key={r.label} className="gst-summary-row">
                <span style={{ color: 'var(--text-muted)' }}>{r.label}</span>
                <span style={{ color: r.color }}>{r.value}</span>
              </div>
            ))}
            <div className="gst-summary-row total">
              <span>Grand Total</span>
              <span style={{ color: 'var(--accent)' }}>{sym}{(invoice.totalAmount || 0).toFixed(2)}</span>
            </div>
          </div>

          {invoice.notes && (
            <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>NOTES</div>
              <div style={{ fontSize: 13 }}>{invoice.notes}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminBills() {
  const { settings } = useAuth();
  const { success, error } = useToast();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewInvoice, setViewInvoice] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/invoices', { search: search || undefined, status: statusFilter || undefined })
      .then(setInvoices)
      .catch(() => error('Failed to load invoices'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, statusFilter]);

  const handleStatusToggle = async (inv) => {
    const newStatus = inv.status === 'Paid' ? 'Pending' : 'Paid';
    try {
      await api.put(`/invoices/${inv.id}/status`, { status: newStatus });
      success(`Invoice marked as ${newStatus}`);
      load();
    } catch {
      error('Failed to update status');
    }
  };

  const handleDelete = async (inv) => {
    if (!confirm(`Delete invoice ${inv.invoiceNumber}? This cannot be undone.`)) return;
    try {
      await api.delete(`/invoices/${inv.id}`);
      success('Invoice deleted');
      load();
    } catch {
      error('Failed to delete invoice');
    }
  };

  const sym = settings?.currencySymbol || '₹';
  const totalRevenue = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.totalAmount, 0);
  const totalGst = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.gstAmount, 0);

  return (
    <div className="anim-fade-in">
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">All Invoices</h1>
          <p className="page-subtitle">{invoices.length} invoice{invoices.length !== 1 ? 's' : ''} found</p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid-3 mb-20">
        {[
          { label: 'Total Revenue', value: `${sym}${totalRevenue.toFixed(2)}`, color: 'var(--success)' },
          { label: 'GST Collected', value: `${sym}${totalGst.toFixed(2)}`, color: 'var(--warning)' },
          { label: 'Outstanding', value: `${sym}${invoices.filter(i => i.status === 'Pending').reduce((s, i) => s + i.totalAmount, 0).toFixed(2)}`, color: 'var(--danger)' },
        ].map(s => (
          <div key={s.label} className="glass p-20" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass mb-20 p-20" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-bar" style={{ flex: '1 1 200px' }}>
          <Search size={15} className="search-icon" />
          <input
            id="invoice-search"
            placeholder="Search by name, invoice no, phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select id="invoice-status-filter" className="form-select" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass table-container">
        <table>
          <thead>
            <tr>
              <th>Invoice No</th>
              <th>Client</th>
              <th>Date</th>
              <th>Items</th>
              <th>Subtotal</th>
              <th>GST</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={10} style={{ textAlign: 'center', padding: 40 }}>
                <div className="spinner" style={{ margin: '0 auto' }} />
              </td></tr>
            ) : invoices.length === 0 ? (
              <tr><td colSpan={10}>
                <div className="empty-state">
                  <div className="empty-state-icon"><FileText size={28} /></div>
                  <h3 className="empty-state-title">No invoices found</h3>
                  <p className="empty-state-desc">Bills created will appear here.</p>
                </div>
              </td></tr>
            ) : (
              invoices.map(inv => (
                <tr key={inv.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 13, color: 'var(--primary-light)' }}>{inv.invoiceNumber}</td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{inv.clientName || 'Guest'}</div>
                    {inv.clientPhone && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{inv.clientPhone}</div>}
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {new Date(inv.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{inv.items?.length || 0} item{inv.items?.length !== 1 ? 's' : ''}</td>
                  <td style={{ fontSize: 13 }}>{sym}{(inv.subtotal || 0).toFixed(2)}</td>
                  <td style={{ fontSize: 13, color: 'var(--warning)' }}>{sym}{(inv.gstAmount || 0).toFixed(2)}</td>
                  <td style={{ fontWeight: 700, fontSize: 15, color: 'var(--accent)' }}>{sym}{(inv.totalAmount || 0).toFixed(2)}</td>
                  <td><span className="badge badge-primary" style={{ fontSize: 10 }}>{inv.paymentMode || 'Cash'}</span></td>
                  <td>
                    <button
                      className={`badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}
                      style={{ cursor: 'pointer', border: 'none', background: 'inherit', fontSize: 11 }}
                      onClick={() => handleStatusToggle(inv)}
                      title="Click to toggle status"
                    >
                      {inv.status === 'Paid' ? <CheckCircle size={10} /> : <Clock size={10} />}
                      {inv.status}
                    </button>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setViewInvoice(inv)} title="View Details">
                        <Eye size={14} />
                      </button>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => generateBillPDF(inv, settings)} title="Download PDF">
                        <Download size={14} />
                      </button>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(inv)} title="Delete">
                        <Trash2 size={14} />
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
        <InvoiceDetailModal
          invoice={viewInvoice}
          settings={settings}
          onClose={() => setViewInvoice(null)}
        />
      )}
    </div>
  );
}
