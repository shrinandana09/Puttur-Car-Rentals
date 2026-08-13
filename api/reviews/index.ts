/**
 * GET /api/reviews - Get all reviews
 * POST /api/reviews - Post a new review
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore, addAuditLog } from '../_shared.js';
import { Review } from '../../src/types.js';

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
    return res.status(200).json(dataStore.reviews);
  }

  if (req.method === 'POST') {
    const { booking_id, user_id, user_name, car_id, rating, comment } = req.body;

    const newReview: Review = {
      id: `REV-${Date.now().toString().slice(-4)}`,
      booking_id: booking_id || "BK-PREV",
      user_id: user_id || "user_cust_1",
      user_name: user_name || "Verified Customer",
      car_id: Number(car_id),
      rating: Number(rating) || 5,
      comment: comment || "Great vehicle and smooth service!",
      created_at: new Date().toISOString()
    };

    dataStore.reviews.unshift(newReview);

    const car = dataStore.cars.find(c => c.id === Number(car_id));
    if (car) {
      const carRevList = dataStore.reviews.filter(r => r.car_id === car.id);
      const avg = carRevList.reduce((acc, r) => acc + r.rating, 0) / carRevList.length;
      car.average_rating = Number(avg.toFixed(1));
      car.review_count = carRevList.length;
    }

    addAuditLog(
      dataStore,
      newReview.user_name,
      "customer",
      "REVIEW_SUBMITTED",
      "Booking",
      `Submitted ${rating}-star review for car #${car_id}.`
    );

    return res.status(201).json(newReview);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}