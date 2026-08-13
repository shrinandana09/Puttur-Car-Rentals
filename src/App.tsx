import React from 'react';
import { 
  Car as CarIcon, 
  ShieldCheck, 
  MapPin, 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  Search, 
  Star, 
  PhoneCall, 
  Award, 
  ArrowRight, 
  UserCheck,
  Zap,
  Code
} from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider, useBooking, formatINR } from './context/BookingContext';
import { HeroSection } from './components/HeroSection';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchFilterBar } from './components/SearchFilterBar';
import { CarCard } from './components/CarCard';
import { CarDetailModal } from './components/CarDetailModal';
import { BookingModal } from './components/BookingModal';
import { RazorpayModal } from './components/RazorpayModal';
import { InvoiceModal } from './components/InvoiceModal';
import { CustomerDashboard } from './components/CustomerDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';

const MainContent: React.FC = () => {
  const { cars, loadingCars, activeView, setActiveView, filters, setFilters } = useBooking();

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#1c1611] flex flex-col font-sans selection:bg-[#c2410c] selection:text-white">
      {/* Show sticky header on non-home pages */}
      {activeView !== 'home' && <Header />}

      <main className="flex-1">
        {/* VIEW 1: HOME PAGE */}
        {activeView === 'home' && (
          <div className="space-y-16 pb-16">
            
            {/* Award-Winning Hero Section */}
            <HeroSection />

            {/* Search & Date Filter Bar */}
            <div id="fleet-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
              <SearchFilterBar />
            </div>

            {/* Pastel Stat Cards & Customer Trust Banner */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                
                {/* Soft Orange/Pink Card */}
                <div className="bg-[#fff7ed] border border-orange-100 rounded-2xl p-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-orange-200/60 text-[#c2410c] flex items-center justify-center font-bold text-xl shrink-0">
                    👥
                  </div>
                  <div>
                    <h4 className="text-2xl font-black text-[#1c1611]">200K+</h4>
                    <p className="text-xs text-[#57534e] font-medium">Customers Served</p>
                  </div>
                </div>

                {/* Soft Green Card */}
                <div className="bg-[#e2f8e5] border border-emerald-100 rounded-2xl p-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-200/60 text-[#166534] flex items-center justify-center font-bold text-xl shrink-0">
                    🚘
                  </div>
                  <div>
                    <h4 className="text-2xl font-black text-[#1c1611]">100 Million+</h4>
                    <p className="text-xs text-[#57534e] font-medium">Kilometers Driven</p>
                  </div>
                </div>

                {/* Soft Cream Card */}
                <div className="bg-[#fef3c7] border border-amber-200/60 rounded-2xl p-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-200/60 text-[#92400e] flex items-center justify-center font-bold text-xl shrink-0">
                    ⭐
                  </div>
                  <div>
                    <h4 className="text-2xl font-black text-[#1c1611]">4.9 Rating</h4>
                    <p className="text-xs text-[#57534e] font-medium">On Google & App Reviews</p>
                  </div>
                </div>

                {/* Customer Love Rating Block */}
                <div className="bg-[#1c1611] text-white rounded-2xl p-5 space-y-1 text-center md:text-left shadow-sm">
                  <div className="flex items-center justify-center md:justify-start gap-1 text-amber-400 text-sm">
                    ★★★★★
                  </div>
                  <h4 className="text-lg font-extrabold text-white leading-snug">
                    9 Out of 10
                  </h4>
                  <p className="text-xs text-stone-300 font-medium">customers choose <strong className="text-amber-400">Puttur Car Rentals</strong></p>
                </div>

              </div>
            </section>

            {/* Best Selling Models for Car Rental */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-4">
                <div>
                  <span className="text-xs font-bold text-[#c2410c] uppercase tracking-wider">KA 21 & KA 19 Verified Fleet</span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1c1611]">Explore 10 Verified Self-Drive Vehicles</h2>
                  <p className="text-xs text-[#57534e] mt-1">Real budget-friendly vehicles with actual photos & exact registration plates.</p>
                </div>

                {/* Quick Category Chips */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                  <button
                    onClick={() => setFilters(f => ({ ...f, car_type: 'ALL', max_price: 5000 }))}
                    className="px-3.5 py-1.5 rounded-full bg-[#7c2d12] text-white font-bold shadow-sm"
                  >
                    All 10 Fleets
                  </button>
                  <button
                    onClick={() => setFilters(f => ({ ...f, max_price: 1200 }))}
                    className="px-3 py-1.5 rounded-full bg-stone-100 border border-stone-200 hover:bg-stone-200 font-semibold text-stone-800"
                  >
                    Under ₹1,200/day
                  </button>
                  <button
                    onClick={() => setFilters(f => ({ ...f, car_type: 'Off-road' }))}
                    className="px-3 py-1.5 rounded-full bg-stone-100 border border-stone-200 hover:bg-stone-200 font-semibold text-stone-800"
                  >
                    Mahindra Thar 4x4
                  </button>
                  <button
                    onClick={() => setFilters(f => ({ ...f, transmission: 'Automatic' }))}
                    className="px-3 py-1.5 rounded-full bg-stone-100 border border-stone-200 hover:bg-stone-200 font-semibold text-stone-800"
                  >
                    Automatic
                  </button>
                </div>
              </div>

              {/* Fleet Cars Grid */}
              {loadingCars ? (
                <div className="py-20 text-center text-stone-500 space-y-2">
                  <div className="w-8 h-8 border-2 border-[#c2410c] border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs font-mono">Loading Puttur Car Rentals fleet...</p>
                </div>
              ) : cars.length === 0 ? (
                <div className="py-16 text-center bg-white border border-stone-200 rounded-2xl p-8 space-y-3 shadow-sm">
                  <CarIcon className="w-12 h-12 text-stone-400 mx-auto" />
                  <h3 className="font-bold text-[#1c1611] text-base">No vehicles match current search filter</h3>
                  <p className="text-stone-500 text-xs">Try resetting filters to view all 10 cars in our fleet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {cars.map(car => (
                    <CarCard key={car.id} car={car} />
                  ))}
                </div>
              )}
            </section>

            {/* How To Book a Self-Drive Car Online */}
            <section id="how-it-works" className="bg-stone-100/70 border-y border-stone-200/80 py-16 px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto space-y-10">
                <div className="text-center space-y-2 max-w-2xl mx-auto">
                  <span className="text-xs font-bold text-[#c2410c] uppercase tracking-wider">Simple 4-Step Process</span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1c1611]">How To Book a Self-Drive Car</h2>
                  <p className="text-xs text-[#57534e]">Book a car in Puttur & Mangalore in 4 simple steps.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  
                  {/* Step 1 */}
                  <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-3 relative shadow-sm">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#fef3c7] text-[#92400e] text-xs font-extrabold">01</span>
                    <h3 className="font-bold text-[#1c1611] text-base">Select City & Dates</h3>
                    <p className="text-xs text-[#57534e] leading-relaxed">
                      Choose pickup location in Puttur or Mangalore with desired travel duration.
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-3 relative shadow-sm">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#e2f8e5] text-[#166534] text-xs font-extrabold">02</span>
                    <h3 className="font-bold text-[#1c1611] text-base">Choose Your Vehicle</h3>
                    <p className="text-xs text-[#57534e] leading-relaxed">
                      Select from 10 verified cars (Alto, Kwid, Swift, Ertiga, Thar 4x4) with transparent prices.
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-3 relative shadow-sm">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#fff7ed] text-[#c2410c] text-xs font-extrabold">03</span>
                    <h3 className="font-bold text-[#1c1611] text-base">30-Sec License KYC</h3>
                    <p className="text-xs text-[#57534e] leading-relaxed">
                      Upload driving license for quick automated verification before pickup.
                    </p>
                  </div>

                  {/* Step 4 */}
                  <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-3 relative shadow-sm">
                    <span className="inline-block px-3 py-1 rounded-full bg-stone-100 text-[#1c1611] text-xs font-extrabold">04</span>
                    <h3 className="font-bold text-[#1c1611] text-base">Drive & Explore</h3>
                    <p className="text-xs text-[#57534e] leading-relaxed">
                      Collect keys at Main Bus Stand Road, Puttur or doorstep delivery and enjoy your trip!
                    </p>
                  </div>

                </div>
              </div>
            </section>

            {/* Why ride with Puttur Car Rentals? */}
            <section id="why-ride" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <span className="text-xs font-bold text-[#c2410c] uppercase tracking-wider">Service Guarantee</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1c1611]">Why Drive With Puttur Car Rentals?</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-3 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-[#fff7ed] text-[#c2410c] flex items-center justify-center text-xl font-bold">
                    💳
                  </div>
                  <h3 className="font-bold text-[#1c1611] text-lg">Flexible Payment Options</h3>
                  <p className="text-xs text-[#57534e] leading-relaxed">
                    Pay securely with Razorpay UPI, Credit/Debit cards, Net Banking, or Cash on Delivery at pickup.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-3 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-[#e2f8e5] text-[#166534] flex items-center justify-center text-xl font-bold">
                    🔄
                  </div>
                  <h3 className="font-bold text-[#1c1611] text-lg">Instant Refunds & Easy Cancel</h3>
                  <p className="text-xs text-[#57534e] leading-relaxed">
                    Flexible plans allow free rescheduling or cancellation with transparent instant refunds.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-3 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-[#fef3c7] text-[#92400e] flex items-center justify-center text-xl font-bold">
                    🏷️
                  </div>
                  <h3 className="font-bold text-[#1c1611] text-lg">Best Local Rate Guarantee</h3>
                  <p className="text-xs text-[#57534e] leading-relaxed">
                    Guaranteed lowest daily rental rates starting at ₹800/day across Dakshina Kannada.
                  </p>
                </div>

              </div>
            </section>

            {/* Email Special Offers Banner */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-[#fff7ed] border border-orange-200/80 rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
                <div className="space-y-2 text-center md:text-left max-w-xl">
                  <span className="text-xs font-bold text-[#c2410c] uppercase tracking-wider">Stay Updated</span>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#1c1611]">
                    Get exclusive rental discounts & weekend promo codes
                  </h3>
                  <p className="text-xs text-[#57534e]">
                    Subscribe to receive seasonal coupons for Dharmasthala & Kukke temple trips.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto shrink-0">
                  <input
                    type="email"
                    placeholder="Enter your email address..."
                    className="px-4 py-3 rounded-full bg-white border border-stone-300 text-xs text-[#1c1611] placeholder:text-stone-400 focus:outline-none focus:border-[#c2410c] w-full sm:w-72"
                  />
                  <button
                    onClick={() => alert("Thank you for subscribing to Puttur Car Rentals offers!")}
                    className="px-6 py-3 rounded-full bg-[#7c2d12] hover:bg-[#9a3412] text-white font-bold text-xs shadow-md transition-all shrink-0"
                  >
                    Subscribe
                  </button>
                </div>
              </div>
            </section>

            {/* FAQ's Section */}
            <section id="faq-section" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <div className="text-center space-y-2">
                <span className="text-xs font-bold text-[#c2410c] uppercase tracking-wider">Got Questions?</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1c1611]">Frequently Asked Questions</h2>
              </div>

              <div className="space-y-3">
                {[
                  {
                    q: "What is Puttur Car Rentals self-drive service?",
                    a: "Puttur Car Rentals offers self-drive rental vehicles in Puttur and Mangalore with local KA 21 & KA 19 registration plates, zero hidden fees, and instant license verification."
                  },
                  {
                    q: "Where is the pickup location in Puttur?",
                    a: "Main pickup hub is located at Main Bus Stand Road, Near Darbe, Puttur. Doorstep delivery is also available."
                  },
                  {
                    q: "Is driving license KYC mandatory?",
                    a: "Yes. Every booking requires a valid driving license uploaded via our instant 30-second automated KYC."
                  },
                  {
                    q: "What vehicles are available?",
                    a: "Our fleet includes Maruti Alto K10, Renault Kwid, Maruti WagonR, Swift VXI, Dzire, Ertiga 7-Seater, and Mahindra Thar 4x4 Jeeps."
                  }
                ].map((faq, idx) => (
                  <details key={idx} className="group bg-white rounded-2xl border border-stone-200 p-4 [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
                    <summary className="flex items-center justify-between font-bold text-sm text-[#1c1611]">
                      <span>{faq.q}</span>
                      <span className="ml-2 font-bold text-lg text-[#c2410c] group-open:rotate-180 transition-transform">↓</span>
                    </summary>
                    <p className="mt-3 text-xs text-[#57534e] leading-relaxed border-t border-stone-100 pt-3">
                      {faq.a}
                    </p>
                  </details>
                ))}
              </div>
            </section>

          </div>
        )}

        {/* VIEW 2: EXPLORE FLEET PAGE */}
        {activeView === 'cars' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dakshina Kannada Fleet</span>
              <h1 className="text-3xl font-bold text-slate-900">All 10 Rental Vehicles</h1>
              <p className="text-xs text-slate-500 mt-1">Select dates to filter real-time vehicle availability and instant booking.</p>
            </div>

            <SearchFilterBar compact />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
              {cars.map(car => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          </div>
        )}

        {/* VIEW 3: MY BOOKINGS (CUSTOMER DASHBOARD) */}
        {activeView === 'my-bookings' && <CustomerDashboard />}

        {/* VIEW 4: ADMIN DASHBOARD */}
        {activeView === 'admin' && <AdminDashboard />}

        {/* VIEW 5: API & UNIT TESTS SCREEN */}
        {activeView === 'tests' && (
          <div className="max-w-5xl mx-auto px-4 py-12">
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold">
                  <Code className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Puttur Car Rentals API & Unit Test Runner</h1>
                  <p className="text-xs text-slate-500">Execute full-stack backend compliance & system assertions.</p>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-2 font-mono">
                <p>• <strong>Fleet Cap Guard:</strong> Verified max 10 vehicles constraint.</p>
                <p>• <strong>Date Overlap Guard:</strong> Real-time booking schedule conflict engine.</p>
                <p>• <strong>GST Tax Compliance:</strong> 18% CGST/SGST invoice calculation validation.</p>
                <p>• <strong>Audit Trail:</strong> Data modification event log stream.</p>
              </div>

              <button
                onClick={() => setActiveView('admin')}
                className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-sm flex items-center gap-2"
              >
                <span>Open Admin Test Suite Tab</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </main>

      {/* Global Application Modals */}
      <CarDetailModal />
      <BookingModal />
      <RazorpayModal />
      <InvoiceModal />

      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <MainContent />
      </BookingProvider>
    </AuthProvider>
  );
}
