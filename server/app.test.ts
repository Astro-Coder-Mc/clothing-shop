import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

test('Vercel serverless API entry responds 200 to storefront & order endpoints under VERCEL=1', async () => {
  const prevVercel = process.env.VERCEL;
  process.env.VERCEL = '1';

  // Ensure clean tmp state for this test run
  const tmpDataDir = path.join(os.tmpdir(), 'naqsh-data');
  fs.rmSync(tmpDataDir, { recursive: true, force: true });

  const { default: app } = await import('../api/index.ts');
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as { ok: boolean };
    assert.equal(healthJson.ok, true);

    const bootstrapRes = await fetch(`${baseUrl}/api/bootstrap`);
    assert.equal(bootstrapRes.status, 200);
    const bootstrapJson = (await bootstrapRes.json()) as {
      products: { id: string; slug: string }[];
      settings: { brandName: string };
      paymentStatus: Record<string, unknown>;
    };
    assert.equal(bootstrapJson.settings.brandName, 'NAQSH');
    assert.equal(bootstrapJson.products.length, 9);

    const productRes = await fetch(`${baseUrl}/api/products/${bootstrapJson.products[0].slug}`);
    assert.equal(productRes.status, 200);

    const orderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Jamshidbek',
        customerPhone: '+998 90 123 45 67',
        regionId: 'tashkent',
        address: 'Amir Temur 15',
        deliveryMethod: 'home',
        paymentMethod: 'cash_on_delivery',
        items: [
          {
            productId: bootstrapJson.products[0].id,
            size: 'M',
            colorName: 'Burgundy',
            quantity: 1,
          },
        ],
      }),
    });
    assert.equal(orderRes.status, 201);
    const orderJson = (await orderRes.json()) as { order: { orderNumber: string } };
    assert.ok(orderJson.order.orderNumber.startsWith('NQ-'));

    const trackRes = await fetch(`${baseUrl}/api/orders/track/${orderJson.order.orderNumber}`);
    assert.equal(trackRes.status, 200);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
    fs.rmSync(tmpDataDir, { recursive: true, force: true });
    if (prevVercel === undefined) {
      delete process.env.VERCEL;
    } else {
      process.env.VERCEL = prevVercel;
    }
  }
});
