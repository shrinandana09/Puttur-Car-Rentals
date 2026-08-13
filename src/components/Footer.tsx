import React from 'react';
import { Car, MapPin, Phone, Mail, Shield, Clock, Heart } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export const Footer: React.FC = () => {
  const { setActiveView } = useBooking();

  return (
    <footer id="footer-contact" className="bg-[#2d2a6e] text-slate-200 border-t border-indigo-900/50 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-indigo-800/40">
          
          {/* Col 1: About */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-bold text-[#2d2a6e]">
                <Car className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-xl text-white tracking-tight">CARTECH</span>
                <span className="text-[9px] text-indigo-200 tracking-widest uppercase font-semibold">- SELF DRIVE CARS -</span>
              </div>
            </div>
            <p className="text-xs text-indigo-100/80 leading-relaxed">
              CarTech Self Drive Cars is Karnataka's trusted rental service in Puttur & Mangalore. Offering 10 budget-friendly, well-maintained vehicles with KA 21 & KA 19 registration plates.
            </p>
            <div className="flex items-center gap-2 text-indigo-200 text-xs font-semibold">
              <MapPin className="w-4 h-4 text-indigo-300" />
              <span>Main Bus Stand Road, Near Darbe, Puttur, KA - 574201</span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Quick Navigation</h4>
            <ul className="space-y-2 text-xs text-indigo-100/80">
              <li>
                <button onClick={() => setActiveView('home')} className="hover:text-white transition-colors">Deals & Offers</button>
              </li>
              <li>
                <button onClick={() => setActiveView('cars')} className="hover:text-white transition-colors">Our Car Fleets (10 Vehicles)</button>
              </li>
              <li>
                <button onClick={() => setActiveView('my-bookings')} className="hover:text-white transition-colors">My Booking History</button>
              </li>
              <li>
                <button onClick={() => setActiveView('admin')} className="hover:text-white transition-colors">Admin Management</button>
              </li>
            </ul>
          </div>

          {/* Col 3: Rental Guarantees */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Why CarTech?</h4>
            <ul className="space-y-2 text-xs text-indigo-100/80">
              <li className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Zero Hidden Fees (GST Included)</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-sky-300" />
                <span>24/7 Roadside Assistance in KA 21 & KA 19</span>
              </li>
              <li className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-300" />
                <span>Instant Driving License KYC</span>
              </li>
              <li className="flex items-center gap-2">
                <Car className="w-4 h-4 text-amber-300" />
                <span>Budget Rates Starting @ ₹800/day</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Reach Us */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Reach Us</h4>
            <div className="bg-white/10 backdrop-blur-sm border border-indigo-400/20 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs text-white">
                <Phone className="w-4 h-4 text-indigo-300" />
                <span className="font-mono font-bold">+91 98450 12345</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-white">
                <Mail className="w-4 h-4 text-indigo-300" />
                <span>selfdrive@cartechrentals.com</span>
              </div>
              <div className="pt-2 text-[11px] text-indigo-200 border-t border-indigo-400/20">
                Operating Hours: 06:00 AM – 10:00 PM Daily
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-indigo-200/80 gap-4">
          <p>© {new Date().getFullYear()} CarTech Rentals. All rights reserved. Servicing Puttur & Mangalore, KA.</p>
          <div className="flex items-center gap-4 text-indigo-200/70">
            <span>KA 21 & KA 19 Local Fleet</span>
            <span>•</span>
            <span>Razorpay Payment Gateway</span>
            <span>•</span>
            <span>Instant KYC Verification</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
