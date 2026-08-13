/**
 * GET /api/health
 * Health check endpoint
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore, successResponse } from './_shared';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const dataStore = getDataStore();

  const healthData = {
    status: "ok",
    app: "Puttur Car Rentals API",
    location: "Puttur, Karnataka, India",
    fleet_count: dataStore.cars.length,
    timestamp: new Date().toISOString()
  };

  return res.status(200).json(healthData);
}
