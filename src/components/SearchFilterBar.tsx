import React from 'react';
import { Calendar, Search, SlidersHorizontal, RefreshCw, Fuel, Gauge, Users, Car, IndianRupee } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export const SearchFilterBar: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { filters, setFilters, resetFilters, fetchCars } = useBooking();

  const handleInputChange = (field: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className={`bg-white border border-slate-200 rounded-2xl shadow-lg p-4 sm:p-6 text-slate-800 ${compact ? 'max-w-full' : 'max-w-6xl mx-auto -mt-12 relative z-20'}`}>
      
      {/* Primary Search Inputs Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        
        {/* Pickup Date */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            Pickup Date
          </label>
          <input
            type="date"
            value={filters.pickup_date}
            onChange={(e) => handleInputChange('pickup_date', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-800 focus:bg-white transition-colors"
          />
        </div>

        {/* Drop Date */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            Drop Date
          </label>
          <input
            type="date"
            value={filters.drop_date}
            onChange={(e) => handleInputChange('drop_date', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-800 focus:bg-white transition-colors"
          />
        </div>

        {/* Vehicle Type */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
            <Car className="w-3.5 h-3.5 text-slate-500" />
            Vehicle Category
          </label>
          <select
            value={filters.car_type}
            onChange={(e) => handleInputChange('car_type', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-800 focus:bg-white transition-colors cursor-pointer"
          >
            <option value="ALL">All Categories (10 Vehicles)</option>
            <option value="Hatchback">Hatchback (Alto, Swift, Kwid, WagonR, Tiago)</option>
            <option value="Premium Hatchback">Premium Hatchback (Baleno)</option>
            <option value="Compact SUV">Compact SUV (Venue)</option>
            <option value="Sedan">Sedan (Amaze)</option>
            <option value="MUV">7-Seater Family MUV (Ertiga)</option>
            <option value="Off-road">Vintage 4x4 Jeep (Mahindra)</option>
          </select>
        </div>

        {/* Search Keyword */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-slate-500" />
            Search Model or Plate
          </label>
          <input
            type="text"
            placeholder="e.g. Swift, Ertiga, KA 21..."
            value={filters.search_query}
            onChange={(e) => handleInputChange('search_query', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-800 focus:bg-white transition-colors placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Secondary Filter Row */}
      <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 items-center">
        
        {/* Transmission */}
        <div>
          <label className="block text-[11px] text-slate-500 mb-1 flex items-center gap-1">
            <Gauge className="w-3 h-3 text-slate-500" /> Transmission
          </label>
          <select
            value={filters.transmission}
            onChange={(e) => handleInputChange('transmission', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
          >
            <option value="ALL">Any Transmission</option>
            <option value="Manual">Manual</option>
            <option value="Automatic">Automatic</option>
          </select>
        </div>

        {/* Fuel Type */}
        <div>
          <label className="block text-[11px] text-slate-500 mb-1 flex items-center gap-1">
            <Fuel className="w-3 h-3 text-slate-500" /> Fuel Type
          </label>
          <select
            value={filters.fuel_type}
            onChange={(e) => handleInputChange('fuel_type', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
          >
            <option value="ALL">Any Fuel</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
          </select>
        </div>

        {/* Owner Type Badge */}
        <div>
          <label className="block text-[11px] text-slate-500 mb-1 flex items-center gap-1">
            <Users className="w-3 h-3 text-slate-500" /> Listing Type
          </label>
          <select
            value={filters.owner_type}
            onChange={(e) => handleInputChange('owner_type', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
          >
            <option value="ALL">All Fleet (10 Cars)</option>
            <option value="fleet">Puttur Platform Fleet (8 Cars)</option>
            <option value="peer">Peer Listed (2 Cars)</option>
          </select>
        </div>

        {/* Max Price Filter */}
        <div>
          <label className="block text-[11px] text-slate-500 mb-1 flex items-center gap-1">
            <IndianRupee className="w-3 h-3 text-slate-600" /> Max Rate: ₹{filters.max_price}/day
          </label>
          <input
            type="range"
            min="900"
            max="3000"
            step="100"
            value={filters.max_price}
            onChange={(e) => handleInputChange('max_price', Number(e.target.value))}
            className="w-full accent-slate-800 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
          />
        </div>

        {/* Actions */}
        <div className="col-span-2 sm:col-span-4 lg:col-span-1 flex items-center gap-2 justify-end pt-2 sm:pt-0">
          <button
            onClick={resetFilters}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1"
            title="Reset Filters"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            onClick={fetchCars}
            className="flex-1 py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Find Cars</span>
          </button>
        </div>

      </div>

    </div>
  );
};
