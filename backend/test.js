async function test() {
    try {
        console.log('Seeding Customer...');
        const cRes = await fetch('http://localhost:5000/api/customers', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Acme Corp', email: 'contact@acme.com' })
        });
        const customer = await cRes.json();

        console.log('Seeding Product...');
        const pRes = await fetch('http://localhost:5000/api/products', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Web Dev Services', price: 1500.00 })
        });
        const product = await pRes.json();

        console.log('Seeding Invoice...');
        const iRes = await fetch('http://localhost:5000/api/invoices', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                customerId: customer.id,
                items: [{ productId: product.id, quantity: 2, price: product.price }]
            })
        });
        const invoice = await iRes.json();

        console.log('Fetching Analytics...');
        const aRes = await fetch('http://localhost:5000/api/analytics');
        const analytics = await aRes.json();

        console.log('Test OK! Analytics:', analytics);
    } catch (e) {
        console.error('Test Failed:', e);
    }
}
test();
