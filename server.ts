import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

// Integration status check (never exposes secrets)
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/integrations/status', (_req, res) => {
  const razorpayConfigured = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  const googleMapsConfigured = Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY);
  res.json({
    razorpayConfigured,
    googleMapsConfigured,
    smsWhatsappConfigured: false,
    pushConfigured: false,
    demoPasscodeConfigured: Boolean(process.env.DEMO_STAFF_PASSCODE),
  });
});

// Server-side UPI / Razorpay signature verification
app.post('/api/payments/verify-upi', (req, res) => {
  const {
    sessionId,
    amount,
    upiId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    demoMode,
  } = req.body ?? {};

  if (typeof sessionId !== 'string' || !sessionId || typeof amount !== 'number' || amount <= 0) {
    res.status(400).json({ verified: false, error: 'Invalid sessionId or payment amount.' });
    return;
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (secret && razorpay_order_id && razorpay_payment_id && razorpay_signature) {
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
    const valid =
      expected.length === String(razorpay_signature).length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(razorpay_signature)));

    if (!valid) {
      res.status(400).json({ verified: false, error: 'Payment signature verification failed.' });
      return;
    }

    res.json({
      verified: true,
      mode: 'live',
      gateway: 'Razorpay Verified',
      transactionRef: String(razorpay_payment_id),
      verifiedAt: new Date().toISOString(),
    });
    return;
  }

  if (demoMode === true) {
    const cleanUpi = typeof upiId === 'string' && upiId.includes('@') ? upiId.trim() : 'guest@demo-upi';
    const ref = `SIM-UPI-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    res.json({
      verified: true,
      mode: 'simulation',
      gateway: `Demo Simulation (${cleanUpi})`,
      transactionRef: ref,
      verifiedAt: new Date().toISOString(),
    });
    return;
  }

  res.status(503).json({
    verified: false,
    error: 'Live Razorpay gateway keys are not configured. Use Demo Simulation mode or configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.',
  });
});

// Notification dispatch status (honest about external provider availability)
app.post('/api/notifications/dispatch', (req, res) => {
  const { channel, recipient, eventType } = req.body ?? {};
  res.json({
    inAppDelivered: true,
    externalDelivered: false,
    channel: typeof channel === 'string' ? channel : 'in_app',
    recipient: typeof recipient === 'string' ? recipient : '',
    eventType: typeof eventType === 'string' ? eventType : 'update',
    mode: 'simulation',
    message: 'In-app notification synced. External SMS/WhatsApp provider is not configured.',
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RestaurantOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
