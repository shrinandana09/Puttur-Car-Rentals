import React from 'react';
import { Car, Fuel, Gauge, Users, Star, UserCheck, ShieldCheck, ArrowRight, MapPin, Sparkles } from 'lucide-react';
import { Car as CarType } from '../types';
import { formatINR, useBooking } from '../context/BookingContext';

interface CarCardProps {
  car: CarType;
}

export const CarCard: React.FC<CarCardProps> = ({ car }) => {
  const { setSelectedCar, setIsDetailOpen, setIsCheckoutOpen, setPendingBookingData, filters } = useBooking();

  const handleDetail = () => {
    setSelectedCar(car);
    setIsDetailOpen(true);
  };

  const handleBook = () => {
    setSelectedCar(car);
    
    // Prepare booking draft
    setPendingBookingData({
      car_id: car.id,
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

    setIsCheckoutOpen(true);
  };

  const isAvailable = car.status === 'available';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col group">
      
      {/* Image Container with Badge Overlays */}
      <div className="relative h-48 sm:h-52 overflow-hidden bg-slate-100">
        <img
          src={car.photo_url}
          alt={`${car.brand} ${car.model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        
        {/* Subtle overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-black/20" />

        {/* Top Badges Row */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          
          {/* Owner Type Badge */}
          {car.owner_type === 'peer' ? (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#2d2a6e] text-white shadow-sm flex items-center gap-1">
              <UserCheck className="w-3 h-3" />
              <span>By {car.owner_name}</span>
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-slate-900 shadow-sm flex items-center gap-1 backdrop-blur-md">
              <ShieldCheck className="w-3 h-3 text-[#2d2a6e]" />
              <span>CarTech Fleet</span>
            </span>
          )}

          {/* Status Badge */}
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm ${
            isAvailable 
              ? 'bg-[#2d2a6e] text-white' 
              : 'bg-slate-200 text-slate-600'
          }`}>
            {car.status === 'available' ? 'Available' : car.status === 'rented' ? 'Rented' : 'Maintenance'}
          </span>
        </div>

        {/* Bottom Image Overlay: License Plate & Category */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
          <span className="font-mono bg-[#2d2a6e]/90 px-2 py-0.5 rounded border border-white/20 text-[11px] text-amber-300 font-extrabold shadow">
            {car.plate_number}
          </span>
          <span className="bg-slate-900/80 px-2 py-0.5 rounded border border-white/20 text-[11px] text-slate-200">
            {car.type}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
        
        {/* Title & Ratings */}
        <div>
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-bold text-base text-slate-900 group-hover:text-[#2d2a6e] transition-colors line-clamp-1">
              {car.brand} {car.model}
            </h3>
            {car.average_rating && (
              <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded text-xs font-semibold text-amber-900 border border-amber-200/60 shrink-0">
                <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                <span>{car.average_rating}</span>
                <span className="text-[10px] text-slate-500 font-normal">({car.review_count})</span>
              </div>
            )}
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-slate-400" />
            <span>Puttur & Mangalore • {car.year} Model</span>
          </p>
        </div>

        {/* Vehicle Spec Grid */}
        <div className="grid grid-cols-3 gap-2 py-2 px-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700">
          <div className="flex items-center gap-1.5">
            <Fuel className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{car.fuel_type}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{car.transmission}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>{car.seats} Seats</span>
          </div>
        </div>

        {/* Features Tags */}
        {car.features && (
          <div className="flex flex-wrap gap-1">
            {car.features.slice(0, 3).map((feat, idx) => (
              <span key={idx} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200">
                {feat}
              </span>
            ))}
            {car.features.length > 3 && (
              <span className="text-[10px] text-slate-500 font-medium px-1">+More</span>
            )}
          </div>
        )}

        {/* Pricing & Booking Buttons */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-extrabold text-lg text-slate-900">{formatINR(car.rent_per_day)}</span>
              <span className="text-xs text-slate-500">/day</span>
            </div>
            <p className="text-[10px] text-slate-500">Deposit: {formatINR(car.deposit_amount)}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDetail}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            >
              Details
            </button>
            <button
              onClick={handleBook}
              disabled={!isAvailable}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1 ${
                isAvailable 
                  ? 'bg-[#2d2a6e] hover:bg-[#201d54] text-white' 
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>{isAvailable ? 'Book' : 'Unavailable'}</span>
              {isAvailable && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
