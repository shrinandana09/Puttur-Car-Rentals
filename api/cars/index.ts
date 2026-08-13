/**
 * GET /api/cars - List all cars with filtering and availability checking
 * POST /api/cars - Add a new car
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore, addAuditLog, isDateOverlap } from '../_shared.js';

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
    const { 
      pickup_date, 
      drop_date, 
      car_type, 
      fuel_type, 
      transmission, 
      min_price, 
      max_price, 
      seats, 
      owner_type, 
      search 
    } = req.query;

    let filtered = [...dataStore.cars];

    // Filter by type
    if (car_type && car_type !== "ALL") {
      filtered = filtered.filter(c => c.type.toLowerCase().includes(String(car_type).toLowerCase()));
    }

    // Filter by fuel
    if (fuel_type && fuel_type !== "ALL") {
      filtered = filtered.filter(c => c.fuel_type.toLowerCase() === String(fuel_type).toLowerCase());
    }

    // Filter by transmission
    if (transmission && transmission !== "ALL") {
      filtered = filtered.filter(c => c.transmission.toLowerCase() === String(transmission).toLowerCase());
    }

    // Filter by price
    if (min_price) {
      filtered = filtered.filter(c => c.rent_per_day >= Number(min_price));
    }
    if (max_price) {
      filtered = filtered.filter(c => c.rent_per_day <= Number(max_price));
    }

    // Filter by seats
    if (seats && seats !== "ALL") {
      filtered = filtered.filter(c => c.seats >= Number(seats));
    }

    // Filter by owner type
    if (owner_type && owner_type !== "ALL") {
      filtered = filtered.filter(c => c.owner_type === owner_type);
    }

    // Filter by search query
    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(c => 
        c.brand.toLowerCase().includes(q) || 
        c.model.toLowerCase().includes(q) || 
        c.plate_number.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q)
      );
    }

    // Real-time availability check against active/confirmed bookings for date search
    const results = filtered.map(car => {
      let dynamicStatus = car.status;
      if (pickup_date && drop_date && car.status === 'available') {
        const hasConflict = dataStore.bookings.some(b => 
          b.car_id === car.id &&
          ['confirmed', 'active'].includes(b.status) &&
          isDateOverlap(String(pickup_date), String(drop_date), b.start_date, b.end_date)
        );
        if (hasConflict) {
          dynamicStatus = 'rented';
        }
      }
      return {
        ...car,
        status: dynamicStatus
      };
    });

    return res.status(200).json(results);
  }

  if (req.method === 'POST') {
    if (dataStore.cars.length >= 10) {
      addAuditLog(
        dataStore,
        req.body.actor_email || "admin@putturcarrentals.com",
        "admin",
        "ADD_CAR_REJECTED",
        "Car",
        `Attempted to add car beyond cap limit (10/10).`,
        "WARNING"
      );
      return res.status(400).json({ 
        error: "Fleet limit reached (10/10). Puttur Car Rentals is capped at maximum 10 vehicles." 
      });
    }

    const {
      brand, model, year, plate_number, km_driven, fuel_type, transmission, 
      seats, type, rent_per_day, deposit_amount, owner_type, owner_name, photo_url, features
    } = req.body;

    if (!brand || !model || !plate_number || !rent_per_day) {
      return res.status(400).json({ error: "Required fields missing: brand, model, plate_number, rent_per_day." });
    }

    const newCar = {
      id: dataStore.cars.length ? Math.max(...dataStore.cars.map(c => c.id)) + 1 : 1,
      brand,
      model,
      year: Number(year) || new Date().getFullYear(),
      plate_number,
      km_driven: Number(km_driven) || 0,
      fuel_type: fuel_type || "Petrol",
      transmission: transmission || "Manual",
      seats: Number(seats) || 5,
      type: type || "Hatchback",
      rent_per_day: Number(rent_per_day),
      deposit_amount: Number(deposit_amount) || 3000,
      owner_type: (owner_type === "peer" ? "peer" : "fleet") as any,
      owner_name: owner_type === "peer" ? (owner_name || "Private Owner") : null,
      photo_url: photo_url || "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
      status: "available" as any,
      location: "Puttur, Karnataka",
      created_at: new Date().toISOString(),
      features: features || ["Air Conditioning", "Power Windows", "Bluetooth Audio"],
      average_rating: 5.0,
      review_count: 0
    };

    dataStore.cars.push(newCar);

    addAuditLog(
      dataStore,
      req.body.actor_email || "admin@putturcarrentals.com",
      "admin",
      "CAR_ADDED",
      "Car",
      `Added vehicle ${newCar.brand} ${newCar.model} (${newCar.plate_number}) - ${newCar.owner_type} mode. Fleet total: ${dataStore.cars.length}/10.`
    );

    return res.status(201).json(newCar);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
