import React, { useState } from 'react';
import { X, ShieldCheck, QrCode, CreditCard, Building, Lock, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useBooking, formatINR } from '../context/BookingContext';

export const RazorpayModal: React.FC = () => {
  const { isRazorpayOpen, setIsRazorpayOpen, setIsCheckoutOpen, pendingBookingData, processBookingPayment } = useBooking();
  const [method, setMethod] = useState<'UPI' | 'Card' | 'Netbanking'>('UPI');
  const [upiId, setUpiId] = useState('ganesh@okicici');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8812');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  
  const [isVerifying, setIsVerifying] = useState(false);
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [otp, setOtp] = useState('123456');

  if (!isRazorpayOpen || !pendingBookingData) return null;

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.log('Confetti effect triggered');
    }
  };

  const handleStartPayment = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setShowOtpScreen(true);
    }, 1200);
  };

  const handleConfirmOtp = async () => {
    setIsVerifying(true);
    setTimeout(async () => {
      const txId = `PAY_RZP_${Math.floor(10000000 + Math.random() * 90000000)}`;
      triggerConfetti();
      await processBookingPayment(method, txId);
      setIsVerifying(false);
      setShowOtpScreen(false);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full overflow-hidden shadow-xl text-slate-800 relative">
        
        {/* Razorpay Branded Top Bar */}
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white text-slate-900 flex items-center justify-center font-extrabold text-xs tracking-wider shadow-sm">
              RZP
            </div>
            <div>
              <p className="text-[10px] text-slate-300 font-semibold uppercase tracking-wider">Razorpay Secure Checkout</p>
              <h3 className="text-sm font-bold">Puttur Car Rentals</h3>
            </div>
          </div>
          <button
            onClick={() => setIsRazorpayOpen(false)}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Amount Header Banner */}
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Total Payable Amount</span>
            <p className="text-2xl font-extrabold text-slate-900 font-mono">
              {formatINR(pendingBookingData.total_price)}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-800 border border-slate-300 text-[10px] font-semibold flex items-center gap-1">
            <Lock className="w-3 h-3 text-slate-600" />
            256-Bit SSL Encrypted
          </span>
        </div>

        {/* OTP Screen State */}
        {showOtpScreen ? (
          <div className="p-6 space-y-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-800 flex items-center justify-center mx-auto mb-2">
                <ShieldCheck className="w-6 h-6 text-slate-700" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">Authorize Bank Payment</h4>
              <p className="text-xs text-slate-500">
                Enter 6-digit OTP sent to registered mobile for transaction verification.
              </p>
            </div>

            <div className="py-2">
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                className="w-full text-center text-2xl font-mono tracking-widest bg-slate-50 border border-slate-300 rounded-xl py-3 text-slate-900 focus:outline-none focus:border-slate-800 focus:bg-white"
              />
              <p className="text-[10px] text-slate-400 text-center mt-1">Test OTP pre-filled: 123456</p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={handleConfirmOtp}
                disabled={isVerifying}
                className="w-full py-3 rounded-xl bg-[#2d2a6e] hover:bg-[#201d54] text-white font-extrabold text-sm shadow-sm transition-all flex items-center justify-center gap-2"
              >
                {isVerifying ? (
                  <span>Processing Payment...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Confirm Payment & Book Vehicle</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowOtpScreen(false)}
                disabled={isVerifying}
                className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change Payment Method</span>
              </button>
            </div>
          </div>
        ) : (
          /* Payment Method Selection */
          <div className="p-6 space-y-5">
            
            {/* Tabs */}
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium">
              <button
                onClick={() => setMethod('UPI')}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  method === 'UPI' ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>UPI</span>
              </button>
              <button
                onClick={() => setMethod('Card')}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  method === 'Card' ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Card</span>
              </button>
              <button
                onClick={() => setMethod('Netbanking')}
                className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  method === 'Netbanking' ? 'bg-slate-900 text-white font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                <span>Banking</span>
              </button>
            </div>

            {/* Method Details */}
            {method === 'UPI' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-700 font-semibold">Pay using GPay, PhonePe, Paytm, or BHIM</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. name@upi"
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:bg-white"
                  />
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <p className="text-[11px] text-slate-500 mb-2">Scan QR code with any UPI app in India</p>
                  <div className="w-32 h-32 bg-white p-2 rounded-lg mx-auto flex items-center justify-center border border-slate-200">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=putturcarrentals@axisbank&pn=PutturCarRentals&am=${pendingBookingData.total_price}`}
                      alt="UPI QR Code"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              </div>
            )}

            {method === 'Card' && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-600 mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono focus:bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 mb-1">Expiry</label>
                    <input
                      type="text"
                      defaultValue="08/29"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">CVV</label>
                    <input
                      type="password"
                      defaultValue="888"
                      maxLength={3}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono focus:bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {method === 'Netbanking' && (
              <div className="space-y-3 text-xs">
                <p className="text-slate-700 font-semibold">Select your Bank</p>
                <div className="grid grid-cols-2 gap-2">
                  {['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Axis Bank', 'Canara Bank', 'Syndicate/Canara'].map((bank, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedBank(bank)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        selectedBank === bank ? 'bg-slate-100 border-slate-400 text-slate-900 font-bold' : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      {bank}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <button
                onClick={handleStartPayment}
                disabled={isVerifying}
                className="w-full py-3.5 rounded-2xl bg-[#2d2a6e] hover:bg-[#201d54] text-white font-extrabold text-sm shadow-sm transition-all flex items-center justify-center gap-2"
              >
                {isVerifying ? (
                  <span>Redirecting to Payment Gateway...</span>
                ) : (
                  <>
                    <span>Pay {formatINR(pendingBookingData.total_price)} Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRazorpayOpen(false);
                  setIsCheckoutOpen(true);
                }}
                disabled={isVerifying}
                className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Booking Summary</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
