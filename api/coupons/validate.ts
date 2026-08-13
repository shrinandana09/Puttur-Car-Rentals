/**
 * POST /api/coupons/validate - Validate a coupon code
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore } from '../_shared.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const dataStore = getDataStore();

  if (req.method === 'POST') {
    const { code, amount } = req.body;
    const coupon = dataStore.coupons.find(c => c.code.toUpperCase() === String(code).toUpperCase() && c.active);
    if (!coupon) {
      return res.status(404).json({ valid: false, error: "Invalid or expired promo code" });
    }
    if (amount && amount < coupon.min_amount) {
      return res.status(400).json({ valid: false, error: `Minimum rental amount of ₹${coupon.min_amount} required for this coupon` });
    }
    return res.status(200).json({ valid: true, coupon });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}