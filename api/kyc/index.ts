/**
 * GET /api/kyc - Get all users/KYC data
 * POST /api/kyc/upload - Upload KYC document
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore, addAuditLog, sendEmailNotification } from '../_shared.js';
import { User } from '../../src/types.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const dataStore = getDataStore();

  if (req.method === 'GET') {
    return res.status(200).json(dataStore.users);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
