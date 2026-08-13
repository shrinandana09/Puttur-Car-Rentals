/**
 * GET /api/coupons - Get all coupons
 * POST /api/coupons - Create a new coupon
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore, addAuditLog } from '../_shared.js';
import { Coupon } from '../../src/types.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const dataStore = getDataStore();

  if (req.method === 'GET') {
    return res.status(200).json(dataStore.coupons);
  }

  if (req.method === 'POST') {
    const { code, discount_percentage, fixed_discount, min_amount } = req.body;
    if (!code) {
      return res.status(400).json({ error: "Coupon code is required" });
    }

    const newCoupon: Coupon = {
      id: `CPN-${Date.now().toString().slice(-4)}`,
      code: code.toUpperCase(),
      discount_percentage: discount_percentage ? Number(discount_percentage) : undefined,
      fixed_discount: fixed_discount ? Number(fixed_discount) : undefined,
      min_amount: Number(min_amount) || 1000,
      active: true,
      max_uses: 100,
      current_uses: 0,
      expiry_date: "2026-12-31"
    };

    dataStore.coupons.push(newCoupon);

    addAuditLog(
      dataStore,
      "admin@putturcarrentals.com",
      "admin",
      "COUPON_CREATED",
      "Coupon",
      `Created discount coupon ${newCoupon.code}.`
    );

    return res.status(201).json(newCoupon);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}