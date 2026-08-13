import React, { useState } from 'react';
import { 
  Car, 
  ChevronDown, 
  ArrowRight, 
  Play, 
  ShieldCheck, 
  Zap, 
  BadgeCheck, 
  Menu, 
  X,
  User as UserIcon,
  LogOut,
  Settings,
  Calendar
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { AuthModal } from './AuthModal';
import { KYCModal } from './KYCModal';

export const HeroSection: React.FC = () => {
  const { user, role, logout, setRole, isAuthenticated, isKYCVerified } = useAuth();
  const { activeView, setActiveView } = useBooking();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isKYCOpen, setIsKYCOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    if (activeView !== 'home') {
      setActiveView('home');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden bg-[#faf8f5]">
      
      {/* Background Video */}
      <div className="hero-video-container" aria-hidden="true">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="hero-video"
          poster="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1920&q=80"
        >
          <source
            src="https://assets.mixkit.co/videos/preview/mixkit-car-driving-on-a-curved-road-in-a-forest-41528-large.mp4"
            type="video/mp4"
          />
          Your browser does not support the video tag.
        </video>
        
        {/* Video Overlay Gradient */}
        <div className="video-overlay" />
      </div>

      {/* Header / Navbar */}
      <nav className="navbar-custom">
        {/* Left: Logo Container */}
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => setActiveView('home')}
        >
          <div className="w-10 h-10 rounded-xl bg-[#c2410c] text-white flex items-center justify-center shadow-md group-hover:bg-[#9a3412] transition-colors">
            <Car className="w-6 h-6 stroke-[2.25]" />
          </div>
          <div className="flex flex-col">
            <span className="text-[24px] font-bold leading-none text-[#1c1611]">Puttur</span>
            <span className="text-[10.4px] font-medium tracking-[2px] text-[#57534e] uppercase mt-0.5">
              CAR RENTALS
            </span>
          </div>
        </div>

        {/* Center: Navigation Links */}
        <div className="hidden lg:flex nav-links">
          <button 
            onClick={() => scrollToSection('fleet-catalog')}
            className="nav-link"
          >
            <span>Browse Cars</span>
            <ChevronDown className="w-4 h-4 opacity-70" />
          </button>
          <button 
            onClick={() => scrollToSection('how-it-works')}
            className="nav-link"
          >
            How It Works
          </button>
          <button 
            onClick={() => scrollToSection('why-ride')}
            className="nav-link"
          >
            Become a Host
          </button>
          <button 
            onClick={() => scrollToSection('why-ride')}
            className="nav-link"
          >
            About Us
          </button>
        </div>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-3">
          
          {/* Admin Toggle Button */}
          <button
            onClick={() => setActiveView('admin')}
            className="text-xs px-3 py-1.5 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-800 font-semibold transition-colors flex items-center gap-1.5 backdrop-blur-sm"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Admin Portal</span>
          </button>

          {/* User / My Bookings */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveView('my-bookings')}
                className="px-4 py-2 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-900 font-semibold text-xs transition-colors flex items-center gap-1.5 backdrop-blur-sm"
              >
                <Calendar className="w-3.5 h-3.5 text-[#c2410c]" />
                <span>My Bookings</span>
              </button>
              <button
                onClick={logout}
                title="Log out"
                className="p-2 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-700 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="text-xs font-semibold text-stone-800 hover:text-[#c2410c] px-3 py-2 transition-colors"
            >
              Sign In
            </button>
          )}

          {/* Primary Book Now Button */}
          <button
            onClick={() => scrollToSection('fleet-catalog')}
            className="btn-primary"
          >
            <span>Book Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>

        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden p-2 rounded-full bg-white/80 text-stone-800 border border-stone-200 hover:bg-white"
          aria-label="Toggle Navigation Menu"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden relative z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 px-6 py-4 space-y-3 shadow-lg">
          <div className="flex flex-col gap-2">
            <button
              onClick={() => scrollToSection('fleet-catalog')}
              className="text-left py-2 text-stone-800 font-semibold text-sm hover:text-[#c2410c]"
            >
              Browse Cars (10 Fleet)
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="text-left py-2 text-stone-800 font-semibold text-sm hover:text-[#c2410c]"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollToSection('why-ride')}
              className="text-left py-2 text-stone-800 font-semibold text-sm hover:text-[#c2410c]"
            >
              About Puttur Car Rentals
            </button>
            {isAuthenticated && (
              <button
                onClick={() => { setActiveView('my-bookings'); setIsMobileMenuOpen(false); }}
                className="text-left py-2 text-stone-800 font-semibold text-sm hover:text-[#c2410c]"
              >
                My Bookings & Invoices
              </button>
            )}
            <button
              onClick={() => { setActiveView('admin'); setIsMobileMenuOpen(false); }}
              className="text-left py-2 text-stone-800 font-semibold text-sm hover:text-[#c2410c]"
            >
              Admin Dashboard
            </button>
          </div>

          <div className="pt-3 border-t border-stone-200 flex items-center justify-between">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-800">{user.name}</span>
                <button onClick={logout} className="text-xs text-[#c2410c] font-semibold">Log out</button>
              </div>
            ) : (
              <button
                onClick={() => { setIsAuthOpen(true); setIsMobileMenuOpen(false); }}
                className="text-xs font-bold text-stone-900"
              >
                Login or Sign Up
              </button>
            )}
            <button
              onClick={() => scrollToSection('fleet-catalog')}
              className="px-4 py-1.5 rounded-full bg-[#7c2d12] text-white font-semibold text-xs shadow-sm"
            >
              Book Now
            </button>
          </div>
        </div>
      )}

      {/* Hero Main Content (Left-Aligned) */}
      <div className="hero-container flex-1 flex flex-col justify-center my-auto">
        
        {/* Chip / Badge */}
        <div className="animate-fade-in-up delay-0">
          <div className="hero-chip">
            <span className="chip-dot" />
            <span>PUTTUR'S TRUSTED CAR RENTALS</span>
          </div>
        </div>

        {/* Main Headline */}
        <h1 className="hero-title animate-fade-in-up delay-1">
          Rent the ride.{"\n"}
          <span className="hero-title-highlight">Own the road.</span>
        </h1>

        {/* Hero Description */}
        <p className="hero-description animate-fade-in-up delay-2">
          From city hatchbacks to off-road jeeps, Puttur Car Rentals gets you moving — self-drive, affordable, and ready when you are.
        </p>

        {/* Call to Action Buttons */}
        <div className="hero-actions animate-fade-in-up delay-3">
          <button
            onClick={() => scrollToSection('fleet-catalog')}
            className="btn-primary"
          >
            <span>Browse Cars</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => scrollToSection('how-it-works')}
            className="btn-secondary"
          >
            <div className="w-5 h-5 rounded-full bg-[#c2410c] text-white flex items-center justify-center">
              <Play className="w-2.5 h-2.5 fill-white translate-x-[0.5px]" />
            </div>
            <span>How It Works</span>
          </button>
        </div>

        {/* Trust Strip */}
        <div className="trust-strip animate-fade-in-up delay-4">
          <div className="trust-item">
            <ShieldCheck className="w-4 h-4 text-[#166534]" />
            <span>10 verified cars</span>
          </div>
          
          <div className="trust-divider" />

          <div className="trust-item">
            <Zap className="w-4 h-4 text-[#c2410c]" />
            <span>Instant booking</span>
          </div>

          <div className="trust-divider" />

          <div className="trust-item">
            <BadgeCheck className="w-4 h-4 text-[#166534]" />
            <span>No hidden fees</span>
          </div>
        </div>

      </div>

      {/* Modals */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      <KYCModal isOpen={isKYCOpen} onClose={() => setIsKYCOpen(false)} />

    </div>
  );
};
