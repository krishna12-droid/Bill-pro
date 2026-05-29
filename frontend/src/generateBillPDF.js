// PDF Bill Generator using jsPDF
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function generateBillPDF(invoice, settings) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const margin = 15;
  const contentW = pageW - margin * 2;
  const sym = settings?.currencySymbol || '₹';
  const shopName = settings?.shopName || 'BillPro Store';
  const shopAddress = settings?.shopAddress || '';
  const shopPhone = settings?.shopPhone || '';
  const shopEmail = settings?.shopEmail || '';
  const gstin = settings?.gstin || '';

  // ─── BACKGROUND ────────────────────────────────────────────
  doc.setFillColor(6, 8, 24);
  doc.rect(0, 0, 210, 297, 'F');

  // Header gradient bar
  doc.setFillColor(108, 99, 255);
  doc.rect(0, 0, 210, 38, 'F');
  doc.setFillColor(0, 212, 255);
  doc.rect(0, 34, 210, 4, 'F');

  // ─── SHOP NAME ─────────────────────────────────────────────
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(shopName.toUpperCase(), margin, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(210, 210, 255);
  doc.text(`GSTIN: ${gstin}`, margin, 26);
  doc.text(shopAddress, margin, 31);
  doc.text(`${shopPhone}  |  ${shopEmail}`, margin, 36);

  // TAX INVOICE label
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('TAX INVOICE', pageW - margin, 18, { align: 'right' });

  // ─── INVOICE META PANEL ────────────────────────────────────
  const metaY = 48;
  doc.setFillColor(15, 23, 50);
  doc.roundedRect(margin, metaY, contentW, 36, 4, 4, 'F');
  doc.setDrawColor(60, 60, 100);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, metaY, contentW, 36, 4, 4, 'S');

  // Left: invoice info
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('INVOICE NO', margin + 8, metaY + 8);
  doc.text('DATE', margin + 8, metaY + 18);
  doc.text('PAYMENT MODE', margin + 8, metaY + 28);

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(invoice.invoiceNumber || 'N/A', margin + 40, metaY + 8);
  doc.text(new Date(invoice.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), margin + 40, metaY + 18);
  doc.text(invoice.paymentMode || 'Cash', margin + 40, metaY + 28);

  // Center divider
  doc.setDrawColor(40, 40, 80);
  doc.setLineWidth(0.3);
  doc.line(pageW / 2, metaY + 4, pageW / 2, metaY + 32);

  // Right: customer info
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('BILLED TO', pageW / 2 + 8, metaY + 8);
  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(invoice.clientName || 'Guest', pageW / 2 + 8, metaY + 17);

  if (invoice.clientPhone) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(invoice.clientPhone, pageW / 2 + 8, metaY + 25);
  }
  if (invoice.clientAddress) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const addrLines = doc.splitTextToSize(invoice.clientAddress, 70);
    doc.text(addrLines[0], pageW / 2 + 8, metaY + 31);
  }

  // ─── ITEMS TABLE ───────────────────────────────────────────
  const tableY = metaY + 44;
  const rows = (invoice.items || []).map((item, i) => {
    const subtotal = item.price * item.quantity;
    const gst = item.gstAmount || (subtotal * (item.gstRate || 0) / 100);
    const total = item.totalAmount || (subtotal + gst);
    return [
      i + 1,
      item.productName || 'Item',
      item.quantity,
      `${sym}${parseFloat(item.price).toFixed(2)}`,
      `${item.gstRate || 0}%`,
      `${sym}${parseFloat(gst).toFixed(2)}`,
      `${sym}${parseFloat(total).toFixed(2)}`
    ];
  });

  autoTable(doc, {
    startY: tableY,
    head: [['#', 'Product / Service', 'Qty', `Rate (${sym})`, 'GST%', `GST (${sym})`, `Total (${sym})`]],
    body: rows,
    margin: { left: margin, right: margin },
    styles: {
      fontSize: 8.5,
      cellPadding: { top: 5, bottom: 5, left: 5, right: 5 },
      textColor: [226, 232, 240],
      fillColor: [15, 23, 50],
      lineColor: [40, 50, 90],
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: [108, 99, 255],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    alternateRowStyles: { fillColor: [20, 30, 60] },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      1: { cellWidth: 60 },
      2: { halign: 'center', cellWidth: 14 },
      3: { halign: 'right', cellWidth: 25 },
      4: { halign: 'center', cellWidth: 16 },
      5: { halign: 'right', cellWidth: 22 },
      6: { halign: 'right', cellWidth: 28 },
    },
    theme: 'grid',
  });

  // ─── TOTALS SECTION ────────────────────────────────────────
  const finalY = doc.lastAutoTable.finalY + 8;
  const summW = 90;
  const summX = pageW - margin - summW;

  doc.setFillColor(15, 23, 50);
  doc.roundedRect(summX, finalY, summW, 52, 3, 3, 'F');
  doc.setDrawColor(60, 60, 100);
  doc.setLineWidth(0.3);
  doc.roundedRect(summX, finalY, summW, 52, 3, 3, 'S');

  const drawRow = (label, value, y, bold = false, highlight = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 9.5 : 8.5);
    doc.setTextColor(highlight ? [0, 212, 255] : bold ? [226, 232, 240] : [100, 116, 139]);
    doc.text(label, summX + 6, y);
    doc.setTextColor(bold ? [255, 255, 255] : [226, 232, 240]);
    doc.text(value, summX + summW - 6, y, { align: 'right' });
  };

  const subtotalAmt = invoice.subtotal || 0;
  const gstAmt = invoice.gstAmount || 0;
  const totalAmt = invoice.totalAmount || 0;

  drawRow('Subtotal (Excl. GST)', `${sym}${subtotalAmt.toFixed(2)}`, finalY + 10);
  drawRow('GST Amount', `${sym}${gstAmt.toFixed(2)}`, finalY + 20);

  // Divider
  doc.setDrawColor(60, 60, 100);
  doc.setLineWidth(0.3);
  doc.line(summX + 4, finalY + 25, summX + summW - 4, finalY + 25);

  // Grand total
  doc.setFillColor(108, 99, 255);
  doc.roundedRect(summX + 2, finalY + 29, summW - 4, 18, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('GRAND TOTAL', summX + 8, finalY + 41);
  doc.text(`${sym}${totalAmt.toFixed(2)}`, summX + summW - 8, finalY + 41, { align: 'right' });

  // ─── NOTES ─────────────────────────────────────────────────
  if (invoice.notes) {
    const noteY = finalY + 8;
    doc.setFillColor(10, 15, 40);
    doc.roundedRect(margin, noteY, summX - margin - 8, 52, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(108, 99, 255);
    doc.text('NOTES', margin + 5, noteY + 10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8);
    const noteLines = doc.splitTextToSize(invoice.notes, summX - margin - 22);
    doc.text(noteLines, margin + 5, noteY + 18);
  }

  // ─── GST BREAK TABLE ───────────────────────────────────────
  const gstBreakY = finalY + 70;

  // Group by GST rate
  const gstGroups = {};
  (invoice.items || []).forEach(item => {
    const rate = item.gstRate || 0;
    if (!gstGroups[rate]) gstGroups[rate] = { taxable: 0, cgst: 0, sgst: 0, total: 0 };
    const sub = item.price * item.quantity;
    const gst = item.gstAmount || (sub * rate / 100);
    gstGroups[rate].taxable += sub;
    gstGroups[rate].cgst += gst / 2;
    gstGroups[rate].sgst += gst / 2;
    gstGroups[rate].total += gst;
  });

  const gstRows = Object.entries(gstGroups).map(([rate, v]) => [
    `${rate}%`,
    `${sym}${v.taxable.toFixed(2)}`,
    `${(parseFloat(rate)/2).toFixed(1)}%`,
    `${sym}${v.cgst.toFixed(2)}`,
    `${(parseFloat(rate)/2).toFixed(1)}%`,
    `${sym}${v.sgst.toFixed(2)}`,
    `${sym}${v.total.toFixed(2)}`
  ]);

  if (gstRows.length > 0 && gstBreakY < 270) {
    autoTable(doc, {
      startY: gstBreakY,
      head: [['GST Rate', 'Taxable Amt', 'CGST%', 'CGST', 'SGST%', 'SGST', 'Total GST']],
      body: gstRows,
      margin: { left: margin, right: margin },
      styles: {
        fontSize: 7.5,
        cellPadding: { top: 4, bottom: 4, left: 4, right: 4 },
        textColor: [226, 232, 240],
        fillColor: [10, 15, 40],
        lineColor: [40, 50, 90],
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [20, 30, 60],
        textColor: [100, 116, 139],
        fontStyle: 'bold',
        fontSize: 7,
      },
      theme: 'grid',
    });
  }

  // ─── FOOTER ────────────────────────────────────────────────
  const footerY = 280;
  doc.setFillColor(108, 99, 255);
  doc.rect(0, footerY, 210, 17, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(210, 210, 255);
  doc.text('Thank you for your business!', margin, footerY + 6);
  doc.text('This is a computer generated invoice.', margin, footerY + 12);
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, pageW - margin, footerY + 6, { align: 'right' });

  // Status stamp
  if (invoice.status === 'Paid') {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(36);
    doc.setTextColor(0, 230, 118);
    doc.setGState(doc.GState({ opacity: 0.12 }));
    doc.text('PAID', pageW / 2, 160, { align: 'center', angle: -30 });
    doc.setGState(doc.GState({ opacity: 1 }));
  }

  doc.save(`${invoice.invoiceNumber || 'Invoice'}.pdf`);
}
