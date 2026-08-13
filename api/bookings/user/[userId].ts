/**
 * GET /api/bookings/user/[userId] - Get bookings for a specific user
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore } from '../../_shared.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const dataStore = getDataStore();
  const userId = req.query.userId as string;

  if (req.method === 'GET') {
    const userBookings = dataStore.bookings.filter(b => b.user_id === userId);
    return res.status(200).json(userBookings);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
