/**
 * GET /api/cars/[id] - Get car details with reviews
 * PUT /api/cars/[id] - Update car details
 * DELETE /api/cars/[id] - Delete a car
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore, addAuditLog } from '../_shared.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const dataStore = getDataStore();
  const id = Number(req.query.id);

  if (req.method === 'GET') {
    const car = dataStore.cars.find(c => c.id === id);
    if (!car) {
      return res.status(404).json({ error: "Car not found" });
    }
    const carReviews = dataStore.reviews.filter(r => r.car_id === id);
    return res.status(200).json({ car, reviews: carReviews });
  }

  if (req.method === 'PUT') {
    const index = dataStore.cars.findIndex(c => c.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Car not found" });
    }

    const prev = dataStore.cars[index];
    const updated = {
      ...prev,
      ...req.body,
      id // preserve ID
    };

    dataStore.cars[index] = updated;

    addAuditLog(
      dataStore,
      req.body.actor_email || "admin@putturcarrentals.com",
      "admin",
      "CAR_UPDATED",
      "Car",
      `Updated vehicle #${id} (${updated.brand} ${updated.model}). Status: ${updated.status}.`
    );

    return res.status(200).json(updated);
  }

  if (req.method === 'DELETE') {
    const index = dataStore.cars.findIndex(c => c.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Car not found" });
    }

    const removed = dataStore.cars.splice(index, 1)[0];

    addAuditLog(
      dataStore,
      "admin@putturcarrentals.com",
      "admin",
      "CAR_DELETED",
      "Car",
      `Removed vehicle #${id} (${removed.brand} ${removed.model}, ${removed.plate_number}). Fleet count now: ${dataStore.cars.length}/10.`
    );

    return res.status(200).json({ success: true, message: `Car #${id} removed`, current_fleet_count: dataStore.cars.length });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
