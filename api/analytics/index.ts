/**
 * GET /api/analytics - Get fleet analytics and revenue data
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore } from '../_shared.js';
import { FleetAnalytics } from '../../src/types.js';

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
    const total_revenue = dataStore.bookings
      .filter(b => b.payment_status === "paid")
      .reduce((acc, b) => acc + b.total_price, 0);

    const total_bookings = dataStore.bookings.length;
    const active_rentals = dataStore.bookings.filter(b => b.status === "active" || b.status === "confirmed").length;
    const fleet_size = dataStore.cars.length;
    const fleet_utilization_pct = fleet_size ? Math.min(100, Math.round((active_rentals / fleet_size) * 100)) : 0;
    const pending_kyc_count = dataStore.users.filter(u => u.kyc_status === "pending").length;

    const monthly_revenue_data = [
      { month: "Mar", revenue: 42000, bookings: 8 },
      { month: "Apr", revenue: 58000, bookings: 12 },
      { month: "May", revenue: 76000, bookings: 15 },
      { month: "Jun", revenue: 82000, bookings: 18 },
      { month: "Jul", revenue: 95000, bookings: 21 },
      { month: "Aug", revenue: total_revenue, bookings: total_bookings }
    ];

    const car_status_breakdown = [
      { status: "Available", count: dataStore.cars.filter(c => c.status === "available").length },
      { status: "Rented", count: dataStore.cars.filter(c => c.status === "rented").length },
      { status: "Maintenance", count: dataStore.cars.filter(c => c.status === "maintenance").length }
    ];

    const analytics: FleetAnalytics = {
      total_revenue,
      total_bookings,
      active_rentals,
      fleet_utilization_pct,
      fleet_size,
      pending_kyc_count,
      top_rented_car: "Maruti Swift VXI (KA 21 A 1122)",
      monthly_revenue_data,
      car_status_breakdown
    };

    return res.status(200).json(analytics);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}