/**
 * Shared utilities and data stores for Vercel serverless functions
 * Each function invocation gets a fresh copy of the data
 */

import { 
  Car, 
  Booking, 
  User, 
  Review, 
  Coupon, 
  AuditLog, 
  EmailNotification 
} from '../src/types.js';

import { 
  INITIAL_CARS, 
  INITIAL_USERS, 
  INITIAL_BOOKINGS, 
  INITIAL_REVIEWS, 
  INITIAL_COUPONS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_EMAIL_LOGS 
} from '../src/data/initialData.js';

// In-Memory Database Store (reinitialized per function invocation)
export const getDataStore = () => ({
  cars: [...INITIAL_CARS],
  users: [...INITIAL_USERS],
  bookings: [...INITIAL_BOOKINGS],
  reviews: [...INITIAL_REVIEWS],
  coupons: [...INITIAL_COUPONS],
  auditLogs: [...INITIAL_AUDIT_LOGS],
  emailLogs: [...INITIAL_EMAIL_LOGS]
});

export type DataStore = ReturnType<typeof getDataStore>;

// Helper: Log audit event
export function addAuditLog(
  dataStore: DataStore,
  actor_email: string, 
  actor_role: any, 
  action: string, 
  target_type: any, 
  details: string, 
  status: 'SUCCESS' | 'WARNING' | 'FAILED' = 'SUCCESS'
): AuditLog {
  const log: AuditLog = {
    id: `AUD-${Date.now().toString().slice(-6)}`,
    timestamp: new Date().toISOString(),
    actor_email,
    actor_role,
    action,
    target_type,
    details,
    ip_address: "127.0.0.1",
    status
  };
  dataStore.auditLogs.unshift(log);
  return log;
}

// Helper: Log email notification
export function sendEmailNotification(
  dataStore: DataStore,
  recipient_email: string, 
  subject: string, 
  body: string, 
  type: any
): EmailNotification {
  const email: EmailNotification = {
    id: `EML-${Date.now().toString().slice(-5)}`,
    recipient_email,
    subject,
    body,
    sent_at: new Date().toISOString(),
    status: "sent",
    type
  };
  dataStore.emailLogs.unshift(email);
  return email;
}

// Helper: Date range overlap check
export function isDateOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
  const s1 = new Date(start1).getTime();
  const e1 = new Date(end1).getTime();
  const s2 = new Date(start2).getTime();
  const e2 = new Date(end2).getTime();
  return s1 <= e2 && e1 >= s2;
}

// Default response headers for CORS
export const getCORSHeaders = () => ({
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
});

// Error response helper
export const errorResponse = (status: number, message: string) => {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: getCORSHeaders(),
  });
};

// Success response helper
export const successResponse = (data: any, status: number = 200) => {
  return new Response(JSON.stringify(data), {
    status,
    headers: getCORSHeaders(),
  });
};
