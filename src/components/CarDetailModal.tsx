import React, { useState } from 'react';
import { X, Star, ShieldCheck, MapPin, Fuel, Gauge, Users, CheckCircle2, Calendar, IndianRupee, UserCheck, ArrowRight, MessageSquare } from 'lucide-react';
import { useBooking, formatINR } from '../context/BookingContext';

export const CarDetailModal: React.FC = () => {
  const { selectedCar, isDetailOpen, setIsDetailOpen, setIsCheckoutOpen, setPendingBookingData, filters } = useBooking();

  if (!isDetailOpen || !selectedCar) return null;

  const handleBookNow = () => {
    setPendingBookingData({
      car_id: selectedCar.id,
      start_date: filters.pickup_date,
      end_date: filters.drop_date,
      pickup_time: filters.pickup_time,
      drop_time: filters.drop_time,
      addons_selected: {
        helmet: false,
        extraFuel: false,
        zeroDepInsurance: false,
        childSeat: false
      }
    });
    setIsDetailOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-3xl w-full my-8 overflow-hidden shadow-xl text-slate-800 relative">
        
        {/* Close Button */}
        <button
          onClick={() => setIsDetailOpen(false)}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Image Header */}
        <div className="relative h-64 sm:h-80 bg-slate-100">
          <img
            src={selectedCar.photo_url}
            alt={`${selectedCar.brand} ${selectedCar.model}`}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

          {/* Floating Image Badges */}
          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-3 py-1 rounded-md bg-slate-900 text-white font-bold text-xs">
                  {selectedCar.type}
                </span>
                <span className="px-3 py-1 rounded-md bg-white/90 text-slate-900 text-xs font-mono font-bold shadow-sm">
                  {selectedCar.plate_number}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {selectedCar.brand} {selectedCar.model}
              </h2>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-200">Daily Rent</span>
              <div className="text-2xl sm:text-3xl font-bold text-white font-mono">
                {formatINR(selectedCar.rent_per_day)}
              </div>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Owner & Location Banner */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {selectedCar.owner_type === 'peer' ? (
                <div className="w-10 h-10 rounded-xl bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-800">
                  <UserCheck className="w-5 h-5" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-800">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              )}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Vehicle Listing Source</p>
                <p className="text-sm font-bold text-slate-900">
                  {selectedCar.owner_type === 'peer' ? `Peer Listed by ${selectedCar.owner_name}` : 'Puttur Official Fleet Vehicle'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600">
              <MapPin className="w-4 h-4 text-slate-500" />
              <span>Main Bus Stand Road, Puttur, KA</span>
            </div>
          </div>

          {/* Key Specifications Grid */}
          <div>
            <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">Technical Specifications</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-[11px] text-slate-500 flex items-center gap-1 mb-1">
                  <Fuel className="w-3.5 h-3.5 text-slate-500" /> Fuel
                </span>
                <p className="font-semibold text-sm text-slate-900">{selectedCar.fuel_type}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-[11px] text-slate-500 flex items-center gap-1 mb-1">
                  <Gauge className="w-3.5 h-3.5 text-slate-500" /> Transmission
                </span>
                <p className="font-semibold text-sm text-slate-900">{selectedCar.transmission}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-[11px] text-slate-500 flex items-center gap-1 mb-1">
                  <Users className="w-3.5 h-3.5 text-slate-500" /> Seating
                </span>
                <p className="font-semibold text-sm text-slate-900">{selectedCar.seats} Persons</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-[11px] text-slate-500 flex items-center gap-1 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" /> Model Year
                </span>
                <p className="font-semibold text-sm text-slate-900">{selectedCar.year} ({selectedCar.km_driven.toLocaleString()} km)</p>
              </div>
            </div>
          </div>

          {/* Equipment & Features */}
          <div>
            <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">Vehicle Features & Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {selectedCar.features?.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-slate-600 shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing & Refundable Security Deposit terms */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase">Refundable Security Deposit</h4>
              <p className="text-xs text-slate-600 mt-0.5">
                A security deposit of <strong className="text-slate-900 font-mono">{formatINR(selectedCar.deposit_amount)}</strong> is collected at checkout and refunded within 24h of trip completion.
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[11px] text-slate-500">Total Status:</span>
              <div className="text-xs font-bold text-slate-800 uppercase">
                {selectedCar.status === 'available' ? 'Available for Rent' : selectedCar.status}
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-500">Selected Rental Dates:</span>
              <p className="text-sm font-semibold text-slate-800">{filters.pickup_date} to {filters.drop_date}</p>
            </div>

            <button
              onClick={handleBookNow}
              disabled={selectedCar.status !== 'available'}
              className={`px-6 py-3 rounded-2xl font-bold text-sm shadow-sm transition-all flex items-center gap-2 ${
                selectedCar.status === 'available'
                  ? 'bg-slate-900 hover:bg-slate-800 text-white'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>{selectedCar.status === 'available' ? 'Proceed to Book Now' : 'Currently Unavailable'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
