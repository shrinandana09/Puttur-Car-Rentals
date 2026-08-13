import React, { useState } from 'react';
import { 
  Car, 
  MapPin, 
  User as UserIcon, 
  ShieldCheck, 
  Calendar, 
  Settings, 
  LogOut, 
  Code, 
  PhoneCall, 
  Menu, 
  X,
  FileCheck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { AuthModal } from './AuthModal';
import { KYCModal } from './KYCModal';

export const Header: React.FC = () => {
  const { user, role, logout, setRole, isAuthenticated, isKYCVerified } = useAuth();
  const { activeView, setActiveView, toasts, removeToast } = useBooking();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isKYCOpen, setIsKYCOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Top Banner Notice */}
      <div className="bg-[#7c2d12] text-amber-100 text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2">
        <MapPin className="w-3.5 h-3.5 text-amber-300" />
        <span>Puttur Car Rentals • Self-Drive Cars in Puttur & Mangalore (KA 21 & KA 19) • Support: +91 98450 12345</span>
      </div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-stone-200 text-stone-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div 
            className="flex items-center gap-2.5 cursor-pointer group"
            onClick={() => setActiveView('home')}
          >
            <div className="w-9 h-9 rounded-xl bg-[#c2410c] flex items-center justify-center shadow-sm group-hover:bg-[#9a3412] transition-colors">
              <Car className="w-5 h-5 text-white stroke-[2.25]" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="font-bold text-xl tracking-tight text-[#1c1611]">Puttur</span>
              </div>
              <p className="text-[9px] text-[#57534e] font-medium -mt-1 tracking-[2px] uppercase">CAR RENTALS</p>
            </div>
          </div>

          {/* Desktop Navigation Links (Matching MyChoize screenshot style) */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => setActiveView('home')}
              className={`text-sm font-medium transition-colors ${
                activeView === 'home' ? 'text-[#2d2a6e] font-bold border-b-2 border-[#2d2a6e] pb-1' : 'text-slate-600 hover:text-[#2d2a6e]'
              }`}
            >
              Deals
            </button>
            <button
              onClick={() => setActiveView('cars')}
              className={`text-sm font-medium transition-colors ${
                activeView === 'cars' ? 'text-[#2d2a6e] font-bold border-b-2 border-[#2d2a6e] pb-1' : 'text-slate-600 hover:text-[#2d2a6e]'
              }`}
            >
              Fleets
            </button>
            <button
              onClick={() => {
                setActiveView('home');
                setTimeout(() => {
                  document.getElementById('why-ride')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="text-sm font-medium text-slate-600 hover:text-[#2d2a6e] transition-colors"
            >
              About Us
            </button>
            <button
              onClick={() => {
                setActiveView('home');
                setTimeout(() => {
                  document.getElementById('footer-contact')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="text-sm font-medium text-slate-600 hover:text-[#2d2a6e] transition-colors"
            >
              Contact Us
            </button>
            <button
              onClick={() => {
                setActiveView('home');
                setTimeout(() => {
                  document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="text-sm font-medium text-slate-600 hover:text-[#2d2a6e] transition-colors"
            >
              FAQ's
            </button>
            {isAuthenticated && (
              <button
                onClick={() => setActiveView('my-bookings')}
                className={`text-sm font-medium transition-colors ${
                  activeView === 'my-bookings' ? 'text-[#2d2a6e] font-bold border-b-2 border-[#2d2a6e] pb-1' : 'text-slate-600 hover:text-[#2d2a6e]'
                }`}
              >
                My Bookings
              </button>
            )}
            <button
              onClick={() => setActiveView('admin')}
              className={`text-xs px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors flex items-center gap-1 ${
                activeView === 'admin' ? 'bg-[#2d2a6e] text-white' : ''
              }`}
            >
              <Settings className="w-3 h-3" />
              Admin
            </button>
          </nav>

          {/* Right Action Bar */}
          <div className="hidden md:flex items-center gap-3">
            
            {/* Role Switcher Pill */}
            <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5 text-xs">
              <button
                onClick={() => setRole('customer')}
                className={`px-2 py-0.5 rounded transition-all ${
                  role === 'customer' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Customer
              </button>
              <button
                onClick={() => setRole('admin')}
                className={`px-2 py-0.5 rounded transition-all ${
                  role === 'admin' ? 'bg-[#2d2a6e] text-white font-bold shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Admin
              </button>
            </div>

            {/* KYC Status Badge */}
            {user && (
              <button
                onClick={() => setIsKYCOpen(true)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 border transition-all ${
                  isKYCVerified
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200 font-semibold'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>{isKYCVerified ? 'KYC Verified' : 'KYC Pending'}</span>
              </button>
            )}

            {/* Auth Button (matching MyChoize deep purple pill button) */}
            {user ? (
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-800 leading-tight">{user.name}</p>
                  <p className="text-[10px] text-slate-500 capitalize font-medium">{role}</p>
                </div>
                <button
                  onClick={logout}
                  title="Log out"
                  className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="px-5 py-2 rounded-full bg-[#2d2a6e] hover:bg-[#211e54] text-white font-bold text-sm shadow-md transition-all flex items-center gap-1.5"
              >
                <UserIcon className="w-4 h-4" />
                <span>Login or Signup</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3">
            <div className="flex flex-col gap-2">
              <button
                onClick={() => { setActiveView('home'); setIsMobileMenuOpen(false); }}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${activeView === 'home' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                Home
              </button>
              <button
                onClick={() => { setActiveView('cars'); setIsMobileMenuOpen(false); }}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${activeView === 'cars' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                Explore Fleet (10 Cars)
              </button>
              <button
                onClick={() => { setActiveView('my-bookings'); setIsMobileMenuOpen(false); }}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${activeView === 'my-bookings' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                My Bookings
              </button>
              <button
                onClick={() => { setActiveView('admin'); setIsMobileMenuOpen(false); }}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${activeView === 'admin' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                Admin Dashboard
              </button>
              <button
                onClick={() => { setActiveView('tests'); setIsMobileMenuOpen(false); }}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${activeView === 'tests' ? 'bg-slate-900 text-white font-semibold' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                API & Unit Tests
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Mode:</span>
                <button
                  onClick={() => setRole(role === 'admin' ? 'customer' : 'admin')}
                  className="px-3 py-1 rounded bg-slate-100 text-slate-800 text-xs font-semibold"
                >
                  Switch to {role === 'admin' ? 'Customer' : 'Admin'}
                </button>
              </div>
              {user ? (
                <button onClick={logout} className="text-xs text-slate-600 font-medium hover:text-slate-900">Log out</button>
              ) : (
                <button onClick={() => { setIsAuthOpen(true); setIsMobileMenuOpen(false); }} className="text-xs text-slate-900 font-semibold">Sign In</button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Floating Toast Area */}
      <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className="pointer-events-auto p-3.5 rounded-xl shadow-lg border border-slate-200 bg-white text-slate-800 flex items-center gap-3 animate-in slide-in-from-right duration-200"
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-slate-700 shrink-0" />
            ) : toast.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-slate-700 shrink-0" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-slate-700 shrink-0" />
            )}
            <p className="text-xs font-medium leading-relaxed flex-1">{toast.message}</p>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Modals */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      <KYCModal isOpen={isKYCOpen} onClose={() => setIsKYCOpen(false)} />
    </>
  );
};
