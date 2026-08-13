import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Calendar, IndianRupee, Tag, CheckCircle2, AlertCircle, ArrowRight, Upload, Fuel, HardHat, Baby, ShieldAlert } from 'lucide-react';
import { useBooking, formatINR } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import { BookingAddons } from '../types';

export const BookingModal: React.FC = () => {
  const { 
    selectedCar, 
    isCheckoutOpen, 
    setIsCheckoutOpen, 
    pendingBookingData, 
    setPendingBookingData, 
    setIsRazorpayOpen 
  } = useBooking();

  const { user, isKYCVerified, updateKYC } = useAuth();

  const [addons, setAddons] = useState<BookingAddons>({
    helmet: false,
    extraFuel: false,
    zeroDepInsurance: false,
    childSeat: false
  });

  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState('');

  // KYC state if user needs to upload license right during checkout
  const [licenseNumber, setLicenseNumber] = useState(user?.license_number || '');
  const [licenseDocUrl, setLicenseDocUrl] = useState(user?.license_doc_url || '');
  const [uploadingKYC, setUploadingKYC] = useState(false);

  useEffect(() => {
    if (pendingBookingData?.addons_selected) {
      setAddons(pendingBookingData.addons_selected);
    }
  }, [pendingBookingData]);

  if (!isCheckoutOpen || !selectedCar || !pendingBookingData) return null;

  const startDate = new Date(pendingBookingData.start_date);
  const endDate = new Date(pendingBookingData.end_date);
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  const totalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  // Calculations
  const baseRentTotal = selectedCar.rent_per_day * totalDays;
  
  let addonsTotal = 0;
  if (addons.helmet) addonsTotal += 150 * totalDays;
  if (addons.extraFuel) addonsTotal += 500; // 1-time
  if (addons.zeroDepInsurance) addonsTotal += 250 * totalDays;
  if (addons.childSeat) addonsTotal += 100 * totalDays;

  const subtotal = Math.max(0, baseRentTotal + addonsTotal - couponDiscount);
  const gstAmount = Math.round(subtotal * 0.18); // 18% GST
  const depositAmount = selectedCar.deposit_amount;
  const totalPrice = subtotal + gstAmount + depositAmount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError('');
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, amount: baseRentTotal + addonsTotal })
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        const c = data.coupon;
        let disc = 0;
        if (c.discount_percentage) {
          disc = Math.round((baseRentTotal + addonsTotal) * (c.discount_percentage / 100));
        } else if (c.fixed_discount) {
          disc = c.fixed_discount;
        }
        setCouponDiscount(disc);
        setCouponApplied(true);
      } else {
        setCouponError(data.error || "Invalid promo code");
      }
    } catch (e) {
      setCouponError("Failed to apply coupon");
    }
  };

  const handleQuickKYC = async () => {
    if (!licenseNumber) return;
    setUploadingKYC(true);
    await updateKYC(
      licenseNumber, 
      licenseDocUrl || "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80"
    );
    setUploadingKYC(false);
  };

  const handleProceedToRazorpay = () => {
    // Save updated pending payload
    setPendingBookingData({
      ...pendingBookingData,
      user_id: user?.id || "user_guest",
      user_name: user?.name || "Puttur Guest",
      user_email: user?.email || "guest@putturcarrentals.com",
      user_phone: user?.phone || "+91 98450 00000",
      total_days: totalDays,
      rent_price_per_day: selectedCar.rent_per_day,
      base_rent_total: baseRentTotal,
      addons_total: addonsTotal,
      addons_selected: addons,
      coupon_code: couponApplied ? couponCode.toUpperCase() : undefined,
      discount_amount: couponDiscount,
      gst_amount: gstAmount,
      deposit_amount: depositAmount,
      total_price: totalPrice
    });

    setIsCheckoutOpen(false);
    setIsRazorpayOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full my-6 overflow-hidden shadow-xl text-slate-800 relative">
        
        {/* Modal Header */}
        <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Step 1 of 2: Rental Summary</span>
            <h2 className="text-xl font-bold text-slate-900">Checkout & Pricing Breakdown</h2>
          </div>
          <button
            onClick={() => setIsCheckoutOpen(false)}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Selected Vehicle Overview */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center gap-4">
            <img
              src={selectedCar.photo_url}
              alt={selectedCar.model}
              className="w-24 h-16 object-cover rounded-xl border border-slate-200 shrink-0"
            />
            <div className="flex-1">
              <span className="text-[10px] font-mono bg-slate-200 text-slate-800 px-2 py-0.5 rounded border border-slate-300">
                {selectedCar.plate_number}
              </span>
              <h3 className="font-bold text-slate-900 text-sm mt-0.5">
                {selectedCar.brand} {selectedCar.model}
              </h3>
              <p className="text-xs text-slate-500">
                {pendingBookingData.start_date} to {pendingBookingData.end_date} • <strong className="text-slate-800">{totalDays} {totalDays === 1 ? 'Day' : 'Days'}</strong>
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-500">Daily Rate</span>
              <p className="font-bold text-slate-900 text-sm font-mono">{formatINR(selectedCar.rent_per_day)}</p>
            </div>
          </div>

          {/* Addons Selection */}
          <div>
            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Optional Add-ons</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              
              {/* Helmet */}
              <label className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                addons.helmet ? 'bg-slate-100 border-slate-400' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}>
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={addons.helmet}
                    onChange={(e) => setAddons(p => ({ ...p, helmet: e.target.checked }))}
                    className="accent-slate-900 w-4 h-4 rounded cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800">Safety Helmet</p>
                    <p className="text-[10px] text-slate-500">₹150 / day</p>
                  </div>
                </div>
                <HardHat className="w-4 h-4 text-slate-600" />
              </label>

              {/* Zero-Dep Insurance */}
              <label className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                addons.zeroDepInsurance ? 'bg-slate-100 border-slate-400' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}>
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={addons.zeroDepInsurance}
                    onChange={(e) => setAddons(p => ({ ...p, zeroDepInsurance: e.target.checked }))}
                    className="accent-slate-900 w-4 h-4 rounded cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800">Zero-Dep Protection</p>
                    <p className="text-[10px] text-slate-500">₹250 / day</p>
                  </div>
                </div>
                <ShieldCheck className="w-4 h-4 text-slate-600" />
              </label>

              {/* Extra Fuel */}
              <label className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                addons.extraFuel ? 'bg-slate-100 border-slate-400' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}>
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={addons.extraFuel}
                    onChange={(e) => setAddons(p => ({ ...p, extraFuel: e.target.checked }))}
                    className="accent-slate-900 w-4 h-4 rounded cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800">Full Fuel Reserve</p>
                    <p className="text-[10px] text-slate-500">₹500 flat</p>
                  </div>
                </div>
                <Fuel className="w-4 h-4 text-slate-600" />
              </label>

              {/* Child Seat */}
              <label className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                addons.childSeat ? 'bg-slate-100 border-slate-400' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}>
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={addons.childSeat}
                    onChange={(e) => setAddons(p => ({ ...p, childSeat: e.target.checked }))}
                    className="accent-slate-900 w-4 h-4 rounded cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800">Child Safety Seat</p>
                    <p className="text-[10px] text-slate-500">₹100 / day</p>
                  </div>
                </div>
                <Baby className="w-4 h-4 text-slate-600" />
              </label>

            </div>
          </div>

          {/* Promo Coupon Code */}
          <div>
            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Discount Coupon</h4>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Enter code (e.g. PUTTUR10, MONSOON500)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  disabled={couponApplied}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 uppercase tracking-wider focus:bg-white"
                />
                <Tag className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                disabled={couponApplied || !couponCode}
                className="px-4 py-2 bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 text-xs font-bold rounded-xl transition-colors"
              >
                {couponApplied ? 'Applied ✓' : 'Apply'}
              </button>
            </div>
            {couponError && <p className="text-[11px] text-rose-500 mt-1">{couponError}</p>}
            {couponApplied && <p className="text-[11px] text-slate-700 font-semibold mt-1">✓ Promo code applied: Saved {formatINR(couponDiscount)}</p>}
          </div>

          {/* KYC verification status prompt */}
          {!isKYCVerified && (
            <div className="p-4 bg-slate-100 border border-slate-200 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-slate-900 text-xs font-bold">
                <ShieldAlert className="w-4 h-4 text-slate-700" />
                <span>Driving License Verification Required</span>
              </div>
              <p className="text-[11px] text-slate-600">
                Please enter your Indian Driving License number for instant verification before booking.
              </p>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="e.g. KA212022001122"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  className="flex-1 bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900"
                />
                <button
                  onClick={handleQuickKYC}
                  disabled={!licenseNumber || uploadingKYC}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl"
                >
                  {uploadingKYC ? 'Verifying...' : 'Verify'}
                </button>
              </div>
            </div>
          )}

          {/* Itemized Cost Breakdown Table */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
            <h4 className="font-bold text-slate-800 border-b border-slate-200 pb-2">Price Breakdown</h4>
            
            <div className="flex justify-between text-slate-600">
              <span>Base Vehicle Rent ({totalDays} days × {formatINR(selectedCar.rent_per_day)})</span>
              <span className="font-mono">{formatINR(baseRentTotal)}</span>
            </div>

            {addonsTotal > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Selected Add-ons</span>
                <span className="font-mono">{formatINR(addonsTotal)}</span>
              </div>
            )}

            {couponDiscount > 0 && (
              <div className="flex justify-between text-slate-700 font-semibold">
                <span>Coupon Discount</span>
                <span className="font-mono">-{formatINR(couponDiscount)}</span>
              </div>
            )}

            <div className="flex justify-between text-slate-600">
              <span>18% GST (CGST 9% + SGST 9%)</span>
              <span className="font-mono">{formatINR(gstAmount)}</span>
            </div>

            <div className="flex justify-between text-slate-700">
              <span>Refundable Security Deposit</span>
              <span className="font-mono">{formatINR(depositAmount)}</span>
            </div>

            <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline text-slate-900">
              <span className="font-bold text-sm">Grand Total Payable</span>
              <span className="font-bold text-xl text-slate-900 font-mono">{formatINR(totalPrice)}</span>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            <span>Includes 24/7 Roadside Assistance</span>
          </div>

          <button
            onClick={handleProceedToRazorpay}
            className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm shadow-sm transition-all flex items-center gap-2"
          >
            <span>Proceed to Pay {formatINR(totalPrice)}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
