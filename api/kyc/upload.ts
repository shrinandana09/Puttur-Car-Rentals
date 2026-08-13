/**
 * POST /api/kyc/upload - Upload KYC document
 */

import { VercelRequest, VercelResponse } from '@vercel/node';
import { getDataStore, addAuditLog, sendEmailNotification } from '../_shared.js';
import { User } from '../../src/types.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const dataStore = getDataStore();

  if (req.method === 'POST') {
    const { user_id, name, email, phone, license_number, license_doc_url } = req.body;

    let user = dataStore.users.find(u => u.id === user_id || u.email === email);
    if (!user) {
      user = {
        id: user_id || `user_${Date.now()}`,
        name: name || "Customer",
        email: email || "customer@example.com",
        phone: phone || "+91 90000 00000",
        role: "customer",
        kyc_status: "verified",
        license_number: license_number || "KA212024009988",
        license_doc_url: license_doc_url || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
        created_at: new Date().toISOString()
      };
      dataStore.users.push(user);
    } else {
      user.license_number = license_number || user.license_number;
      user.license_doc_url = license_doc_url || user.license_doc_url;
      user.kyc_status = "verified";
    }

    addAuditLog(
      dataStore,
      user.email,
      "customer",
      "KYC_SUBMITTED",
      "KYC",
      `Submitted driving license doc (${user.license_number}). Status: Verified.`
    );

    sendEmailNotification(
      dataStore,
      user.email,
      "Driving License Verified - Puttur Car Rentals",
      `Hello ${user.name},\n\nYour driving license ${user.license_number} has been verified successfully. You can now book any vehicle instantly!`,
      "KYC_VERIFICATION"
    );

    return res.status(200).json(user);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
