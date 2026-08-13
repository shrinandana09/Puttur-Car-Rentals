/**
 * GET /api/email-logs - Get all email notification logs
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore } from '../_shared.js';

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
    return res.status(200).json(dataStore.emailLogs);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}