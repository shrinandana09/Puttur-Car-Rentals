import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Car, Booking, SearchFilters, BookingAddons, Coupon, Review, AuditLog } from '../types';
import { useAuth } from './AuthContext';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

// Get default dates
const today = new Date();
const inTwoDays = new Date(today);
inTwoDays.setDate(today.getDate() + 2);

const formatDateStr = (d: Date) => d.toISOString().split('T')[0];

const DEFAULT_FILTERS: SearchFilters = {
  pickup_date: formatDateStr(today),
  drop_date: formatDateStr(inTwoDays),
  pickup_time: '09:00',
  drop_time: '18:00',
  location: 'Puttur, Karnataka',
  car_type: 'ALL',
  fuel_type: 'ALL',
  transmission: 'ALL',
  min_price: 0,
  max_price: 5000,
  seats: 'ALL',
  owner_type: 'ALL',
  search_query: ''
};

interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface BookingContextType {
  cars: Car[];
  loadingCars: boolean;
  filters: SearchFilters;
  setFilters: React.Dispatch<React.SetStateAction<SearchFilters>>;
  resetFilters: () => void;
  fetchCars: () => Promise<void>;
  
  // Modals & Selection
  selectedCar: Car | null;
  setSelectedCar: (car: Car | null) => void;
  isDetailOpen: boolean;
  setIsDetailOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isRazorpayOpen: boolean;
  setIsRazorpayOpen: (open: boolean) => void;
  isInvoiceOpen: boolean;
  setIsInvoiceOpen: (open: boolean) => void;
  
  // Active Pending Booking before payment
  pendingBookingData: any | null;
  setPendingBookingData: (data: any) => void;
  
  // Confirmed booking for invoice
  activeInvoiceBooking: Booking | null;
  setActiveInvoiceBooking: (booking: Booking | null) => void;
  
  // Booking operations
  userBookings: Booking[];
  fetchUserBookings: () => Promise<void>;
  processBookingPayment: (paymentMethod: string, transactionId: string) => Promise<Booking | null>;
  cancelBooking: (bookingId: string) => Promise<boolean>;
  
  // Toast notifications
  toasts: ToastNotification[];
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  
  // Active Tab View in main app
  activeView: 'home' | 'cars' | 'my-bookings' | 'admin' | 'tests' | 'help';
  setActiveView: (view: 'home' | 'cars' | 'my-bookings' | 'admin' | 'tests' | 'help') => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [cars, setCars] = useState<Car[]>([]);
  const [loadingCars, setLoadingCars] = useState<boolean>(true);
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isRazorpayOpen, setIsRazorpayOpen] = useState<boolean>(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState<boolean>(false);
  
  const [pendingBookingData, setPendingBookingData] = useState<any | null>(null);
  const [activeInvoiceBooking, setActiveInvoiceBooking] = useState<Booking | null>(null);
  const [userBookings, setUserBookings] = useState<Booking[]>([]);
  
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [activeView, setActiveView] = useState<'home' | 'cars' | 'my-bookings' | 'admin' | 'tests' | 'help'>('home');

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const fetchCars = useCallback(async () => {
    setLoadingCars(true);
    try {
      const queryParams = new URLSearchParams();
      if (filters.pickup_date) queryParams.set('pickup_date', filters.pickup_date);
      if (filters.drop_date) queryParams.set('drop_date', filters.drop_date);
      if (filters.car_type && filters.car_type !== 'ALL') queryParams.set('car_type', filters.car_type);
      if (filters.fuel_type && filters.fuel_type !== 'ALL') queryParams.set('fuel_type', filters.fuel_type);
      if (filters.transmission && filters.transmission !== 'ALL') queryParams.set('transmission', filters.transmission);
      if (filters.seats && filters.seats !== 'ALL') queryParams.set('seats', filters.seats);
      if (filters.owner_type && filters.owner_type !== 'ALL') queryParams.set('owner_type', filters.owner_type);
      if (filters.min_price > 0) queryParams.set('min_price', String(filters.min_price));
      if (filters.max_price < 5000) queryParams.set('max_price', String(filters.max_price));
      if (filters.search_query) queryParams.set('search', filters.search_query);

      const url = `/api/cars?${queryParams.toString()}`;
      console.log('Fetching cars from:', url);
      const res = await fetch(url);
      console.log('Response status:', res.status);
      if (res.ok) {
        const data = await res.json();
        console.log('Received cars:', data.length, data);
        setCars(data);
      } else {
        console.error('API error response:', res.statusText);
      }
    } catch (e) {
      console.error("Error fetching cars:", e);
      addToast("Failed to load vehicle fleet.", "error");
    } finally {
      setLoadingCars(false);
    }
  }, [filters]);

  const fetchUserBookings = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/bookings/user/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setUserBookings(data);
      }
    } catch (e) {
      console.error("Error fetching user bookings:", e);
    }
  }, [user]);

  useEffect(() => {
    console.log('BookingContext useEffect triggered, calling fetchCars');
    fetchCars();
  }, [fetchCars]);

  useEffect(() => {
    if (user) {
      fetchUserBookings();
    }
  }, [user, fetchUserBookings]);

  const processBookingPayment = async (paymentMethod: string, transactionId: string): Promise<Booking | null> => {
    if (!pendingBookingData) return null;

    try {
      const payload = {
        ...pendingBookingData,
        payment_method: paymentMethod,
        transaction_id: transactionId
      };

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const confirmedBooking = await res.json();
        setActiveInvoiceBooking(confirmedBooking);
        addToast(`Booking ${confirmedBooking.id} confirmed! Tax invoice generated.`, 'success');
        fetchUserBookings();
        fetchCars(); // update car status availability
        setPendingBookingData(null);
        setIsRazorpayOpen(false);
        setIsCheckoutOpen(false);
        setIsInvoiceOpen(true);
        return confirmedBooking;
      } else {
        const err = await res.json();
        addToast(err.error || "Booking failed", "error");
      }
    } catch (e) {
      console.error("Booking error:", e);
      addToast("Failed to process booking payment", "error");
    }
    return null;
  };

  const cancelBooking = async (bookingId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'cancelled',
          actor_email: user?.email || 'customer@putturcarrentals.com'
        })
      });
      if (res.ok) {
        addToast(`Booking ${bookingId} has been cancelled. Refund initiated.`, 'info');
        fetchUserBookings();
        fetchCars();
        return true;
      }
    } catch (e) {
      console.error("Cancel booking error:", e);
    }
    return false;
  };

  return (
    <BookingContext.Provider value={{
      cars,
      loadingCars,
      filters,
      setFilters,
      resetFilters,
      fetchCars,
      selectedCar,
      setSelectedCar,
      isDetailOpen,
      setIsDetailOpen,
      isCheckoutOpen,
      setIsCheckoutOpen,
      isRazorpayOpen,
      setIsRazorpayOpen,
      isInvoiceOpen,
      setIsInvoiceOpen,
      pendingBookingData,
      setPendingBookingData,
      activeInvoiceBooking,
      setActiveInvoiceBooking,
      userBookings,
      fetchUserBookings,
      processBookingPayment,
      cancelBooking,
      toasts,
      addToast,
      removeToast,
      activeView,
      setActiveView
    }}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) throw new Error('useBooking must be used within a BookingProvider');
  return context;
};
