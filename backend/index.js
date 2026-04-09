const express = require('express');
const path = require('path');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// =======================
// CUSTOMER API
// =======================
app.get('/api/customers', async (req, res) => {
  try {
    const customers = await prisma.customer.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.post('/api/customers', async (req, res) => {
  try {
    const customer = await prisma.customer.create({ data: req.body });
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.put('/api/customers/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const customer = await prisma.customer.update({ where: { id }, data: req.body });
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.delete('/api/customers/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.customer.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =======================
// PRODUCT API
// =======================
app.get('/api/products', async (req, res) => {
  try {
    const products = await prisma.product.findMany({ orderBy: { name: 'asc' } });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.post('/api/products', async (req, res) => {
  try {
    const data = req.body;
    if(typeof data.price === 'string') data.price = parseFloat(data.price);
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
    if(typeof data.price === 'string') data.price = parseFloat(data.price);
    const product = await prisma.product.update({ where: { id }, data });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.delete('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.product.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =======================
// INVOICE API
// =======================
app.get('/api/invoices', async (req, res) => {
  try {
    const invoices = await prisma.invoice.findMany({
      include: { customer: true, items: { include: { product: true } } },
      orderBy: { date: 'desc' }
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/invoices', async (req, res) => {
  try {
    const { customerId, dueDate, status, items } = req.body;
    
    // Calculate total amount
    let totalAmount = 0;
    for (const item of items) {
      totalAmount += item.price * item.quantity;
    }

    const invoice = await prisma.invoice.create({
      data: {
        customerId: parseInt(customerId),
        dueDate: dueDate ? new Date(dueDate) : null,
        status: status || 'Pending',
        totalAmount,
        items: {
          create: items.map(item => ({
            productId: parseInt(item.productId),
            quantity: parseInt(item.quantity),
            price: parseFloat(item.price)
          }))
        }
      },
      include: { customer: true, items: true }
    });
    res.json(invoice);
  } catch (error) {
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

// =======================
// ANALYTICS API
// =======================
app.get('/api/analytics', async (req, res) => {
  try {
    const totalInvoices = await prisma.invoice.count();
    const invoices = await prisma.invoice.findMany();
    
    const revenue = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.totalAmount, 0);
    const outstanding = invoices.filter(i => i.status === 'Pending').reduce((sum, i) => sum + i.totalAmount, 0);
    
    const recentInvoices = await prisma.invoice.findMany({
      take: 5,
      orderBy: { date: 'desc' },
      include: { customer: true }
    });

    const customerCount = await prisma.customer.count();
    const productCount = await prisma.product.count();

    res.json({
      totalInvoices,
      revenue,
      outstanding,
      customerCount,
      productCount,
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
  console.log(`Server listening on port ${PORT}`);
});
