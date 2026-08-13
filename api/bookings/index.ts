/**
 * GET /api/bookings - Get all bookings
 * POST /api/bookings - Create a new booking
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore, addAuditLog, sendEmailNotification, isDateOverlap } from '../_shared.js';
import { Booking } from '../../src/types.js';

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
    return res.status(200).json(dataStore.bookings);
  }

  if (req.method === 'POST') {
    const {
      user_id, user_name, user_email, user_phone, car_id,
      start_date, end_date, pickup_time, drop_time,
      addons_selected, coupon_code, payment_method, transaction_id
    } = req.body;

    const car = dataStore.cars.find(c => c.id === Number(car_id));
    if (!car) {
      return res.status(404).json({ error: "Selected vehicle not found" });
    }

    // Check for conflicting confirmed/active booking
    const hasOverlap = dataStore.bookings.some(b => 
      b.car_id === car.id &&
      ['confirmed', 'active'].includes(b.status) &&
      isDateOverlap(start_date, end_date, b.start_date, b.end_date)
    );

    if (hasOverlap) {
      return res.status(400).json({ error: "Vehicle is already booked for the selected dates. Please select alternative dates or vehicle." });
    }

    // Calculate dates
    const sDate = new Date(start_date);
    const eDate = new Date(end_date);
    const diffTime = Math.abs(eDate.getTime() - sDate.getTime());
    const total_days = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    const rent_price_per_day = car.rent_per_day;
    const base_rent_total = rent_price_per_day * total_days;

    // Calculate Addons
    let addons_total = 0;
    if (addons_selected?.helmet) addons_total += 150 * total_days;
    if (addons_selected?.extraFuel) addons_total += 500;
    if (addons_selected?.zeroDepInsurance) addons_total += 250 * total_days;
    if (addons_selected?.childSeat) addons_total += 100 * total_days;

    // Coupon discount
    let discount_amount = 0;
    if (coupon_code) {
      const coupon = dataStore.coupons.find(c => c.code.toUpperCase() === coupon_code.toUpperCase() && c.active);
      if (coupon) {
        if (coupon.discount_percentage) {
          discount_amount = Math.round((base_rent_total + addons_total) * (coupon.discount_percentage / 100));
        } else if (coupon.fixed_discount) {
          discount_amount = coupon.fixed_discount;
        }
        coupon.current_uses += 1;
      }
    }

    const subtotal = Math.max(0, base_rent_total + addons_total - discount_amount);
    const gst_amount = Math.round(subtotal * 0.18);
    const deposit_amount = car.deposit_amount;
    const total_price = subtotal + gst_amount + deposit_amount;

    const bookingId = `BK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking: Booking = {
      id: bookingId,
      user_id: user_id || "user_guest",
      user_name: user_name || "Puttur Guest",
      user_email: user_email || "guest@putturcarrentals.com",
      user_phone: user_phone || "+91 98450 00000",
      car_id: car.id,
      car_brand: car.brand,
      car_model: car.model,
      car_photo: car.photo_url,
      car_plate: car.plate_number,
      start_date,
      end_date,
      pickup_time: pickup_time || "09:00",
      drop_time: drop_time || "18:00",
      total_days,
      rent_price_per_day,
      base_rent_total,
      addons_total,
      addons_selected: addons_selected || { helmet: false, extraFuel: false, zeroDepInsurance: false, childSeat: false },
      gst_amount,
      deposit_amount,
      discount_amount,
      coupon_code: coupon_code || undefined,
      total_price,
      status: "confirmed",
      payment_status: "paid",
      payment_method: payment_method || "UPI",
      transaction_id: transaction_id || `PAY_RZP_${Date.now().toString().slice(-8)}`,
      created_at: new Date().toISOString()
    };

    dataStore.bookings.unshift(newBooking);

    addAuditLog(
      dataStore,
      newBooking.user_email,
      "customer",
      "BOOKING_CREATED",
      "Booking",
      `New booking ${bookingId} for ${car.brand} ${car.model} (${start_date} to ${end_date}). Total: ₹${total_price.toLocaleString('en-IN')}.`
    );

    sendEmailNotification(
      dataStore,
      newBooking.user_email,
      `Booking Confirmed #${bookingId} - ${car.brand} ${car.model}`,
      `Dear ${newBooking.user_name},\n\nThank you for choosing Puttur Car Rentals!\nYour booking for ${car.brand} ${car.model} (${car.plate_number}) from ${start_date} to ${end_date} has been confirmed.\n\nTotal Paid: ₹${total_price.toLocaleString('en-IN')}\nPickup Location: Main Bus Stand Road, Puttur, Karnataka - 574201.\n\nSafe Travels!\nPuttur Car Rentals Team`,
      "BOOKING_CONFIRMATION"
    );

    return res.status(201).json(newBooking);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
