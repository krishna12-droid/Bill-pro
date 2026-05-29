require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL ? [process.env.FRONTEND_URL, /\.vercel\.app$/] : '*',
  credentials: true
}));
app.use(express.json());

// ============================================================
// HELPER: Generate Invoice Number
// ============================================================
async function generateInvoiceNumber() {
  const count = await prisma.invoice.count();
  const num = (count + 1).toString().padStart(5, '0');
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `INV-${year}${month}-${num}`;
}

// ============================================================
// SETTINGS API
// ============================================================
app.get('/api/settings', async (req, res) => {
  try {
    const settings = await prisma.setting.findMany();
    const obj = {};
    settings.forEach(s => { obj[s.key] = s.value; });
    // Default values
    const defaults = {
      shopName: 'BillPro Store',
      shopAddress: '123 Main Street, City, State - 000000',
      shopPhone: '+91 98765 43210',
      shopEmail: 'store@billpro.com',
      gstin: 'GSTIN000000000',
      stateCode: '27',
      adminPassword: 'admin123',
      billingPassword: 'billing123',
      currency: 'INR',
      currencySymbol: '₹'
    };
    res.json({ ...defaults, ...obj });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/settings', async (req, res) => {
  try {
    const data = req.body;
    const promises = Object.entries(data).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) }
      })
    );
    await Promise.all(promises);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// PRODUCT API
// ============================================================
app.get('/api/products', async (req, res) => {
  try {
    const { search, activeOnly } = req.query;
    const where = {};
    if (activeOnly === 'true') where.isActive = true;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { category: { contains: search } },
        { hsnCode: { contains: search } }
      ];
    }
    const products = await prisma.product.findMany({
      where,
      orderBy: { name: 'asc' }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const data = req.body;
    if (typeof data.price === 'string') data.price = parseFloat(data.price);
    if (typeof data.gstRate === 'string') data.gstRate = parseFloat(data.gstRate);
    const product = await prisma.product.create({ data });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = req.body;
    if (typeof data.price === 'string') data.price = parseFloat(data.price);
    if (typeof data.gstRate === 'string') data.gstRate = parseFloat(data.gstRate);
    // Remove fields that shouldn't be updated
    delete data.id;
    delete data.createdAt;
    delete data.items;
    const product = await prisma.product.update({ where: { id }, data });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    // Soft delete - set inactive
    const product = await prisma.product.update({
      where: { id },
      data: { isActive: false }
    });
    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/products/:id/permanent', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.product.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// INVOICE API
// ============================================================
app.get('/api/invoices', async (req, res) => {
  try {
    const { status, from, to, search } = req.query;
    const where = {};
    if (status) where.status = status;
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to + 'T23:59:59.999Z');
    }
    if (search) {
      where.OR = [
        { clientName: { contains: search } },
        { invoiceNumber: { contains: search } },
        { clientPhone: { contains: search } }
      ];
    }
    const invoices = await prisma.invoice.findMany({
      where,
      include: { items: { include: { product: true } } },
      orderBy: { date: 'desc' }
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/invoices/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { items: { include: { product: true } } }
    });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/invoices', async (req, res) => {
  try {
    const { clientName, clientPhone, clientEmail, clientAddress, paymentMode, notes, createdBy, items } = req.body;

    // Calculate totals with GST
    let subtotal = 0;
    let totalGst = 0;

    const processedItems = items.map(item => {
      const itemSubtotal = item.price * item.quantity;
      const itemGst = (itemSubtotal * item.gstRate) / 100;
      subtotal += itemSubtotal;
      totalGst += itemGst;
      return {
        productId: parseInt(item.productId),
        productName: item.productName,
        quantity: parseInt(item.quantity),
        price: parseFloat(item.price),
        gstRate: parseFloat(item.gstRate),
        gstAmount: parseFloat(itemGst.toFixed(2)),
        totalAmount: parseFloat((itemSubtotal + itemGst).toFixed(2))
      };
    });

    const totalAmount = subtotal + totalGst;
    const invoiceNumber = await generateInvoiceNumber();

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        clientName: clientName || 'Guest',
        clientPhone: clientPhone || null,
        clientEmail: clientEmail || null,
        clientAddress: clientAddress || null,
        status: 'Paid',
        subtotal: parseFloat(subtotal.toFixed(2)),
        gstAmount: parseFloat(totalGst.toFixed(2)),
        totalAmount: parseFloat(totalAmount.toFixed(2)),
        paymentMode: paymentMode || 'Cash',
        notes: notes || null,
        createdBy: createdBy || 'billing',
        items: { create: processedItems }
      },
      include: { items: { include: { product: true } } }
    });
    res.json(invoice);
  } catch (error) {
    console.error('Invoice create error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/invoices/:id/status', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const invoice = await prisma.invoice.update({
      where: { id },
      data: { status }
    });
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/invoices/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.invoice.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// ANALYTICS API
// ============================================================
app.get('/api/analytics', async (req, res) => {
  try {
    const { from, to } = req.query;
    const dateFilter = {};
    if (from || to) {
      dateFilter.date = {};
      if (from) dateFilter.date.gte = new Date(from);
      if (to) dateFilter.date.lte = new Date(to + 'T23:59:59.999Z');
    }

    const totalInvoices = await prisma.invoice.count({ where: dateFilter });
    const paidInvoices = await prisma.invoice.count({ where: { ...dateFilter, status: 'Paid' } });
    const pendingInvoices = await prisma.invoice.count({ where: { ...dateFilter, status: 'Pending' } });

    const invoices = await prisma.invoice.findMany({ where: dateFilter });
    const revenue = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.totalAmount, 0);
    const outstanding = invoices.filter(i => i.status === 'Pending').reduce((s, i) => s + i.totalAmount, 0);
    const totalGstCollected = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.gstAmount, 0);
    const totalSubtotal = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.subtotal, 0);

    // Top products
    const allItems = await prisma.invoiceItem.findMany({
      include: { product: true, invoice: true }
    });
    const productSales = {};
    allItems.forEach(item => {
      if (!productSales[item.productId]) {
        productSales[item.productId] = {
          id: item.productId,
          name: item.productName,
          quantity: 0,
          revenue: 0
        };
      }
      productSales[item.productId].quantity += item.quantity;
      productSales[item.productId].revenue += item.totalAmount;
    });
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    // Monthly revenue (last 12 months)
    const monthlyData = {};
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[key] = { month: key, revenue: 0, invoices: 0, gst: 0 };
    }
    invoices.forEach(inv => {
      const d = new Date(inv.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyData[key] && inv.status === 'Paid') {
        monthlyData[key].revenue += inv.totalAmount;
        monthlyData[key].invoices += 1;
        monthlyData[key].gst += inv.gstAmount;
      }
    });

    // Payment mode breakdown
    const paymentModes = {};
    invoices.forEach(inv => {
      paymentModes[inv.paymentMode] = (paymentModes[inv.paymentMode] || 0) + 1;
    });

    const productCount = await prisma.product.count({ where: { isActive: true } });
    const recentInvoices = await prisma.invoice.findMany({
      take: 5,
      orderBy: { date: 'desc' },
      include: { items: true }
    });

    res.json({
      totalInvoices,
      paidInvoices,
      pendingInvoices,
      revenue,
      outstanding,
      totalGstCollected,
      totalSubtotal,
      productCount,
      topProducts,
      monthlyData: Object.values(monthlyData),
      paymentModes,
      recentInvoices
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// Serve frontend statically in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`✅ Server listening on port ${PORT}`);
});
