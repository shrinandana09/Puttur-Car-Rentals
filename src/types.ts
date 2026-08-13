export type Role = 'customer' | 'admin' | 'guest';
export type KYCStatus = 'unverified' | 'pending' | 'verified' | 'rejected';
export type CarOwnerType = 'fleet' | 'peer';
export type CarStatus = 'available' | 'rented' | 'maintenance';
export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';
export type PaymentMethod = 'UPI' | 'Card' | 'Netbanking' | 'Cash';

export interface Car {
  id: number;
  brand: string;
  model: string;
  year: number;
  plate_number: string;
  km_driven: number;
  fuel_type: string; // 'Petrol' | 'Diesel' | 'EV'
  transmission: string; // 'Manual' | 'Automatic'
  seats: number;
  type: string; // 'Hatchback' | 'Sedan' | 'Compact SUV' | 'MUV / Family Car' | 'Off-road / Vintage Jeep' | 'Premium Hatchback'
  rent_per_day: number; // in ₹ INR
  deposit_amount: number; // in ₹ INR
  owner_type: CarOwnerType; // 'fleet' | 'peer'
  owner_name: string | null;
  photo_url: string;
  status: CarStatus;
  location: string;
  created_at?: string;
  features?: string[];
  average_rating?: number;
  review_count?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  kyc_status: KYCStatus;
  license_number?: string;
  license_doc_url?: string;
  created_at: string;
}

export interface BookingAddons {
  helmet: boolean; // ₹150/day
  extraFuel: boolean; // ₹500 one-time
  zeroDepInsurance: boolean; // ₹250/day
  childSeat: boolean; // ₹100/day
}

export interface Booking {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  user_phone: string;
  car_id: number;
  car_brand: string;
  car_model: string;
  car_photo: string;
  car_plate: string;
  start_date: string; // YYYY-MM-DD
  end_date: string;   // YYYY-MM-DD
  pickup_time: string;
  drop_time: string;
  total_days: number;
  rent_price_per_day: number;
  base_rent_total: number;
  addons_total: number;
  addons_selected: BookingAddons;
  gst_amount: number; // 18% GST
  deposit_amount: number; // refundable deposit
  discount_amount: number;
  coupon_code?: string;
  total_price: number; // final amount payable
  status: BookingStatus;
  payment_status: PaymentStatus;
  payment_method?: PaymentMethod;
  transaction_id?: string;
  created_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  user_id: string;
  amount: number;
  method: PaymentMethod;
  transaction_id: string;
  status: 'success' | 'failed' | 'pending';
  created_at: string;
}

export interface Review {
  id: string;
  booking_id: string;
  user_id: string;
  user_name: string;
  car_id: number;
  rating: number; // 1-5
  comment: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor_email: string;
  actor_role: Role;
  action: string;
  target_type: 'Car' | 'Booking' | 'User' | 'KYC' | 'Payment' | 'System' | 'Coupon';
  details: string;
  ip_address: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
}

export interface EmailNotification {
  id: string;
  recipient_email: string;
  subject: string;
  body: string;
  sent_at: string;
  status: 'sent' | 'failed';
  type: 'BOOKING_CONFIRMATION' | 'KYC_VERIFICATION' | 'CANCELLATION' | 'PAYMENT_RECEIPT';
}

export interface Coupon {
  id: string;
  code: string;
  discount_percentage?: number;
  fixed_discount?: number;
  min_amount: number;
  active: boolean;
  max_uses: number;
  current_uses: number;
  expiry_date: string;
}

export interface SearchFilters {
  pickup_date: string;
  drop_date: string;
  pickup_time: string;
  drop_time: string;
  location: string;
  car_type: string;
  fuel_type: string;
  transmission: string;
  min_price: number;
  max_price: number;
  seats: string;
  owner_type: string;
  search_query: string;
}

export interface FleetAnalytics {
  total_revenue: number;
  total_bookings: number;
  active_rentals: number;
  fleet_utilization_pct: number;
  fleet_size: number;
  pending_kyc_count: number;
  top_rented_car: string;
  monthly_revenue_data: { month: string; revenue: number; bookings: number }[];
  car_status_breakdown: { status: string; count: number }[];
}
