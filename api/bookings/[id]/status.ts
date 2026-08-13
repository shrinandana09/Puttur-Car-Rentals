/**
 * PUT /api/bookings/[id]/status - Update booking status
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore, addAuditLog, sendEmailNotification } from '../../_shared.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const dataStore = getDataStore();
  const bookingId = req.query.id as string;

  if (req.method === 'PUT') {
    const { status, actor_email } = req.body;

    const booking = dataStore.bookings.find(b => b.id === bookingId);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    const prevStatus = booking.status;
    booking.status = status;

    if (status === "cancelled") {
      booking.payment_status = "refunded";
    }

    addAuditLog(
      dataStore,
      actor_email || "admin@putturcarrentals.com",
      "admin",
      "BOOKING_STATUS_CHANGE",
      "Booking",
      `Booking ${bookingId} status changed from ${prevStatus} to ${status}.`
    );

    sendEmailNotification(
      dataStore,
      booking.user_email,
      `Booking Update #${bookingId} - Status: ${status.toUpperCase()}`,
      `Dear ${booking.user_name},\n\nYour booking #${bookingId} status has been updated to ${status.toUpperCase()}.\n${status === 'cancelled' ? 'A full refund process has been initiated to your original payment method.' : ''}`,
      status === 'cancelled' ? 'CANCELLATION' : 'BOOKING_CONFIRMATION'
    );

    return res.status(200).json(booking);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
