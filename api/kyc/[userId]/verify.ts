/**
 * PUT /api/kyc/[userId]/verify - Verify user KYC status
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore, addAuditLog } from '../../_shared.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const dataStore = getDataStore();
  const userId = req.query.userId as string;

  if (req.method === 'PUT') {
    const { status } = req.body;

    const user = dataStore.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.kyc_status = status;

    addAuditLog(
      dataStore,
      "admin@putturcarrentals.com",
      "admin",
      "KYC_VERIFIED_ADMIN",
      "KYC",
      `Admin updated user ${user.email} KYC status to ${status}.`
    );

    return res.status(200).json(user);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
