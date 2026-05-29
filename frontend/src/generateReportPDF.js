// PDF Report Generator using jsPDF
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function generateReportPDF(analytics, settings, dateRange) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const margin = 15;
  const contentW = pageW - margin * 2;
  const sym = settings?.currencySymbol || '₹';
  const shopName = settings?.shopName || 'BillPro Store';

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
  const periodStr = dateRange ? `${dateRange.from || 'All'} to ${dateRange.to || 'Today'}` : 'All Time';

  // ─── HEADER ────────────────────────────────────────────────
  doc.setFillColor(6, 8, 24);
  doc.rect(0, 0, 210, 297, 'F');

  doc.setFillColor(108, 99, 255);
  doc.rect(0, 0, 210, 42, 'F');
  doc.setFillColor(0, 212, 255);
  doc.rect(0, 38, 210, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('SALES & ANALYTICS REPORT', margin, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(210, 210, 255);
  doc.text(shopName, margin, 25);
  doc.text(`Period: ${periodStr}`, margin, 32);
  doc.text(`Generated: ${dateStr}`, margin, 38);

  // ─── SUMMARY CARDS ─────────────────────────────────────────
  const cardY = 52;
  const cardW = (contentW - 12) / 4;

  const cards = [
    { label: 'Total Revenue', value: `${sym}${(analytics.revenue || 0).toFixed(2)}`, color: [108, 99, 255] },
    { label: 'Total Invoices', value: String(analytics.totalInvoices || 0), color: [0, 212, 255] },
    { label: 'GST Collected', value: `${sym}${(analytics.totalGstCollected || 0).toFixed(2)}`, color: [0, 230, 118] },
    { label: 'Pending', value: `${sym}${(analytics.outstanding || 0).toFixed(2)}`, color: [255, 215, 64] },
  ];

  cards.forEach((card, i) => {
    const x = margin + i * (cardW + 4);
    doc.setFillColor(15, 23, 50);
    doc.roundedRect(x, cardY, cardW, 28, 3, 3, 'F');
    doc.setFillColor(...card.color);
    doc.roundedRect(x, cardY, cardW, 2, 1, 1, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...card.color);
    doc.text(card.value, x + cardW / 2, cardY + 15, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(card.label.toUpperCase(), x + cardW / 2, cardY + 22, { align: 'center' });
  });

  // ─── MONTHLY REVENUE TABLE ─────────────────────────────────
  const tableY = cardY + 38;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(108, 99, 255);
  doc.text('MONTHLY REVENUE SUMMARY', margin, tableY);

  const monthlyRows = (analytics.monthlyData || []).map(m => {
    const [y, mo] = m.month.split('-');
    const label = new Date(parseInt(y), parseInt(mo) - 1).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    return [
      label,
      String(m.invoices || 0),
      `${sym}${(m.revenue || 0).toFixed(2)}`,
      `${sym}${(m.gst || 0).toFixed(2)}`,
      `${sym}${((m.revenue || 0) - (m.gst || 0)).toFixed(2)}`
    ];
  });

  autoTable(doc, {
    startY: tableY + 6,
    head: [['Month', 'Invoices', 'Total Revenue', 'GST Collected', 'Net Revenue']],
    body: monthlyRows,
    margin: { left: margin, right: margin },
    styles: { fontSize: 8, cellPadding: 4, textColor: [226, 232, 240], fillColor: [15, 23, 50], lineColor: [40, 50, 90], lineWidth: 0.1 },
    headStyles: { fillColor: [108, 99, 255], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.5 },
    alternateRowStyles: { fillColor: [20, 30, 60] },
    columnStyles: {
      0: { cellWidth: 28 },
      1: { halign: 'center' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' }
    },
    theme: 'grid',
  });

  // ─── TOP PRODUCTS ──────────────────────────────────────────
  const tpY = doc.lastAutoTable.finalY + 14;
  if (tpY < 240) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(0, 212, 255);
    doc.text('TOP SELLING PRODUCTS', margin, tpY);

    const topRows = (analytics.topProducts || []).slice(0, 10).map((p, i) => [
      i + 1,
      p.name,
      String(p.quantity || 0),
      `${sym}${(p.revenue || 0).toFixed(2)}`
    ]);

    autoTable(doc, {
      startY: tpY + 6,
      head: [['#', 'Product Name', 'Units Sold', 'Total Revenue']],
      body: topRows,
      margin: { left: margin, right: margin },
      styles: { fontSize: 8, cellPadding: 4, textColor: [226, 232, 240], fillColor: [15, 23, 50], lineColor: [40, 50, 90], lineWidth: 0.1 },
      headStyles: { fillColor: [0, 140, 180], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.5 },
      alternateRowStyles: { fillColor: [20, 30, 60] },
      columnStyles: {
        0: { halign: 'center', cellWidth: 12 },
        1: { cellWidth: 90 },
        2: { halign: 'center' },
        3: { halign: 'right' }
      },
      theme: 'grid',
    });
  }

  // ─── PAYMENT MODES ─────────────────────────────────────────
  const pmY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 14 : tpY + 20;
  if (pmY < 250 && analytics.paymentModes) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(0, 230, 118);
    doc.text('PAYMENT MODE BREAKDOWN', margin, pmY);

    const pmRows = Object.entries(analytics.paymentModes).map(([mode, count]) => [mode, String(count)]);

    autoTable(doc, {
      startY: pmY + 6,
      head: [['Payment Mode', 'Count']],
      body: pmRows,
      margin: { left: margin, right: margin },
      tableWidth: 80,
      styles: { fontSize: 8, cellPadding: 4, textColor: [226, 232, 240], fillColor: [15, 23, 50], lineColor: [40, 50, 90], lineWidth: 0.1 },
      headStyles: { fillColor: [0, 100, 60], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.5 },
      theme: 'grid',
    });
  }

  // ─── FOOTER ────────────────────────────────────────────────
  doc.setFillColor(108, 99, 255);
  doc.rect(0, 280, 210, 17, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(210, 210, 255);
  doc.text(`${shopName} - Confidential Report`, margin, 289);
  doc.text(`Page 1 | Generated on ${now.toLocaleString('en-IN')}`, pageW - margin, 289, { align: 'right' });

  doc.save(`Sales-Report-${now.toISOString().slice(0, 10)}.pdf`);
}
