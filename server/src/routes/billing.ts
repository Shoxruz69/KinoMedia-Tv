import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import { store, Payment } from '../store';

export const billingRouter = Router();

export const PLANS = [
  {
    id: 'monthly' as const,
    name: 'Oylik obuna',
    durationMonths: 1,
    priceUzs: 39000,
    formattedPrice: "39 000 so'm / oy",
  },
  {
    id: 'quarterly' as const,
    name: '3 oylik obuna',
    durationMonths: 3,
    priceUzs: 99000,
    formattedPrice: "99 000 so'm / 3 oy",
    popular: true,
  },
  {
    id: 'annual' as const,
    name: 'Yillik obuna',
    durationMonths: 12,
    priceUzs: 349000,
    formattedPrice: "349 000 so'm / yil",
  },
];

// GET /plans
billingRouter.get('/plans', (_req: Request, res: Response) => {
  return res.json({ plans: PLANS });
});

// POST /billing/checkout
billingRouter.post('/billing/checkout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const { planId, provider } = req.body;

  const plan = PLANS.find(p => p.id === planId);
  if (!plan) {
    return res.status(400).json({
      error: { code: 'INVALID_PLAN', message: 'Tanlangan tarif mavjud emas' },
    });
  }

  if (provider !== 'click' && provider !== 'payme') {
    return res.status(400).json({
      error: { code: 'INVALID_PROVIDER', message: 'To‘lov tizimi (click yoki payme) tanlanishi lozim' },
    });
  }

  const paymentId = `pay_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const payment: Payment = {
    id: paymentId,
    userId,
    planId: plan.id,
    provider,
    amountUzs: plan.priceUzs,
    status: 'pending',
    createdAt: Date.now(),
  };

  store.payments.set(paymentId, payment);

  const host = req.get('host') || 'localhost:4000';
  const protocol = req.protocol || 'http';
  const checkoutUrl = `${protocol}://${host}/dev/mock-pay/${paymentId}`;

  return res.json({
    paymentId,
    checkoutUrl,
    amountUzs: plan.priceUzs,
  });
});

// GET /billing/status/:paymentId
billingRouter.get('/billing/status/:paymentId', (req: Request, res: Response) => {
  const paymentId = req.params.paymentId as string;
  const payment = store.payments.get(paymentId);

  if (!payment) {
    return res.status(404).json({
      error: { code: 'PAYMENT_NOT_FOUND', message: 'To‘lov topilmadi' },
    });
  }

  // If paid, ensure user has premium status updated
  if (payment.status === 'paid') {
    const user = store.users.get(payment.userId);
    if (user) {
      user.isPremium = true;
      const plan = PLANS.find(p => p.id === payment.planId);
      const days = (plan?.durationMonths || 1) * 30;
      user.premiumExpiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    }
  }

  return res.json({ payment });
});

// GET /dev/mock-pay/:paymentId (HTML checkout simulator page)
billingRouter.get('/dev/mock-pay/:paymentId', (req: Request, res: Response) => {
  const paymentId = req.params.paymentId as string;
  const payment = store.payments.get(paymentId);

  if (!payment) {
    return res.status(404).send('To‘lov topilmadi.');
  }

  const plan = PLANS.find(p => p.id === payment.planId);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kadr To'lov: ${payment.provider.toUpperCase()}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #150509; color: #FFF3DC; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
    .card { background: #2A0F19; border: 1px solid #4A1A2A; border-radius: 20px; padding: 32px; max-width: 400px; width: 90%; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    h2 { color: #FFC21A; margin-top: 0; }
    .price { font-size: 28px; font-weight: 800; color: #FFF3DC; margin: 20px 0; }
    .btn { background: linear-gradient(135deg, #FFD35C, #FFA800); color: #1A0A0E; font-weight: 700; border: none; padding: 14px 28px; border-radius: 12px; font-size: 16px; cursor: pointer; width: 100%; margin-top: 10px; }
    .btn-cancel { background: transparent; color: #BF9F92; border: 1px solid #4A1A2A; margin-top: 12px; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Kadr: ${payment.provider.toUpperCase()} To'lov</h2>
    <p>Tarif: <b>${plan?.name || payment.planId}</b></p>
    <div class="price">${payment.amountUzs.toLocaleString()} UZS</div>
    <form method="POST" action="/dev/mock-pay/${paymentId}/confirm">
      <button type="submit" class="btn">To'lash (Tasdiqlash)</button>
    </form>
    <form method="POST" action="/dev/mock-pay/${paymentId}/cancel">
      <button type="submit" class="btn btn-cancel">Bekor qilish</button>
    </form>
  </div>
</body>
</html>`;

  return res.send(html);
});

// POST /dev/mock-pay/:paymentId/confirm
billingRouter.post('/dev/mock-pay/:paymentId/confirm', (req: Request, res: Response) => {
  const paymentId = req.params.paymentId as string;
  const payment = store.payments.get(paymentId);
  if (payment) {
    payment.status = 'paid';
    const user = store.users.get(payment.userId);
    if (user) {
      user.isPremium = true;
      const plan = PLANS.find(p => p.id === payment.planId);
      const days = (plan?.durationMonths || 1) * 30;
      user.premiumExpiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    }
  }
  return res.redirect(`kadr://billing/return?paymentId=${paymentId}&status=success`);
});

// POST /dev/mock-pay/:paymentId/cancel
billingRouter.post('/dev/mock-pay/:paymentId/cancel', (req: Request, res: Response) => {
  const paymentId = req.params.paymentId as string;
  const payment = store.payments.get(paymentId);
  if (payment) {
    payment.status = 'cancelled';
  }
  return res.redirect(`kadr://billing/return?paymentId=${paymentId}&status=cancelled`);
});
