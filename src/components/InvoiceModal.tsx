import React from 'react';
import { X, Printer, Download, CheckCircle2, MapPin, Phone, Mail, FileText, QrCode, ArrowLeft, Home, Calendar } from 'lucide-react';
import { useBooking, formatINR } from '../context/BookingContext';

export const InvoiceModal: React.FC = () => {
  const { isInvoiceOpen, setIsInvoiceOpen, activeInvoiceBooking, setActiveView } = useBooking();

  if (!isInvoiceOpen || !activeInvoiceBooking) return null;

  const b = activeInvoiceBooking;
  const halfGst = Math.round((b.gst_amount || 0) / 2);

  const handlePrint = () => {
    window.print();
  };

  const handleGoToMyBookings = () => {
    setIsInvoiceOpen(false);
    setActiveView('my-bookings');
  };

  const handleGoToHome = () => {
    setIsInvoiceOpen(false);
    setActiveView('home');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white text-slate-800 rounded-3xl max-w-2xl w-full my-6 overflow-hidden shadow-xl relative print:m-0 print:max-w-none print:shadow-none print:rounded-none border border-slate-200">
        
        {/* Printable Invoice Actions (Hidden on Print) */}
        <div className="p-4 bg-[#2d2a6e] text-white flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-sm">Payment Confirmed • Tax Invoice</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleGoToMyBookings}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition-colors border border-white/20"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>My Bookings</span>
            </button>
            <button
              onClick={handleGoToHome}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition-colors border border-white/20"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1 shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={() => {
                setIsInvoiceOpen(false);
                setActiveView('my-bookings');
              }}
              className="p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white"
              title="Close & Go to My Bookings"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Printable Sheet Content */}
        <div className="p-8 space-y-6 text-slate-800" id="tax-invoice-sheet">
          
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-extrabold text-2xl tracking-tight text-[#2d2a6e]">CARTECH</span>
                <span className="text-slate-600 font-bold text-xs tracking-wider uppercase">• Self Drive Cars •</span>
              </div>
              <p className="text-xs text-slate-600">Main Bus Stand Road, Near Darbe, Puttur, Karnataka - 574201</p>
              <p className="text-xs text-slate-600">Support: +91 98450 12345 • Email: selfdrive@cartechrentals.com</p>
              <p className="text-xs font-mono font-semibold text-slate-700 mt-1">GSTIN: 29AAAAA0000A1Z5</p>
            </div>

            <div className="text-right">
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-extrabold text-xs uppercase tracking-wider inline-block mb-2">
                PAID IN FULL ✓
              </span>
              <h3 className="text-lg font-bold text-slate-900">TAX INVOICE</h3>
              <p className="text-xs font-mono font-semibold text-slate-600">Ref: #{b.id}</p>
              <p className="text-[11px] text-slate-500">{new Date(b.created_at).toLocaleDateString('en-IN')}</p>
            </div>
          </div>

          {/* Customer & Booking Particulars */}
          <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
            <div>
              <h4 className="font-bold text-slate-700 uppercase text-[11px] mb-1">Billed To (Customer)</h4>
              <p className="font-bold text-slate-900 text-sm">{b.user_name}</p>
              <p className="text-slate-600">{b.user_email}</p>
              <p className="text-slate-600">{b.user_phone}</p>
            </div>

            <div>
              <h4 className="font-bold text-slate-700 uppercase text-[11px] mb-1">Vehicle Particulars</h4>
              <p className="font-bold text-slate-900 text-sm">{b.car_brand} {b.car_model}</p>
              <p className="font-mono font-bold text-[#2d2a6e]">Reg Plate: {b.car_plate}</p>
              <p className="text-slate-600">Trip: {b.start_date} to {b.end_date} ({b.total_days} Days)</p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                  <th className="p-3">Description</th>
                  <th className="p-3 text-center">Days / Qty</th>
                  <th className="p-3 text-right">Unit Rate</th>
                  <th className="p-3 text-right">Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-3 font-semibold text-slate-900">
                    Vehicle Rental Charges ({b.car_brand} {b.car_model})
                  </td>
                  <td className="p-3 text-center font-mono">{b.total_days}</td>
                  <td className="p-3 text-right font-mono">{formatINR(b.rent_price_per_day)}</td>
                  <td className="p-3 text-right font-mono font-semibold">{formatINR(b.base_rent_total)}</td>
                </tr>

                {b.addons_total > 0 && (
                  <tr>
                    <td className="p-3 font-semibold text-slate-900">Optional Rental Add-ons</td>
                    <td className="p-3 text-center font-mono">1</td>
                    <td className="p-3 text-right font-mono">{formatINR(b.addons_total)}</td>
                    <td className="p-3 text-right font-mono font-semibold">{formatINR(b.addons_total)}</td>
                  </tr>
                )}

                {b.discount_amount > 0 && (
                  <tr className="text-slate-700 font-semibold">
                    <td className="p-3">Discount Coupon Code ({b.coupon_code})</td>
                    <td className="p-3 text-center font-mono">-</td>
                    <td className="p-3 text-right font-mono">-{formatINR(b.discount_amount)}</td>
                    <td className="p-3 text-right font-mono">-{formatINR(b.discount_amount)}</td>
                  </tr>
                )}

                <tr>
                  <td className="p-3 text-slate-600">CGST @ 9%</td>
                  <td className="p-3 text-center font-mono">-</td>
                  <td className="p-3 text-right font-mono">-</td>
                  <td className="p-3 text-right font-mono">{formatINR(halfGst)}</td>
                </tr>

                <tr>
                  <td className="p-3 text-slate-600">SGST @ 9%</td>
                  <td className="p-3 text-center font-mono">-</td>
                  <td className="p-3 text-right font-mono">-</td>
                  <td className="p-3 text-right font-mono">{formatINR(halfGst)}</td>
                </tr>

                <tr className="bg-slate-50">
                  <td className="p-3 font-semibold text-slate-900">Refundable Security Deposit (Refunded post-trip)</td>
                  <td className="p-3 text-center font-mono">1</td>
                  <td className="p-3 text-right font-mono">{formatINR(b.deposit_amount)}</td>
                  <td className="p-3 text-right font-mono font-semibold">{formatINR(b.deposit_amount)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Total & Verification Section */}
          <div className="flex justify-between items-end pt-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[11px] text-slate-600">
                <QrCode className="w-10 h-10 text-slate-800" />
                <div>
                  <p className="font-mono font-bold text-slate-900">TxID: {b.transaction_id}</p>
                  <p>Method: {b.payment_method || 'Razorpay UPI'}</p>
                </div>
              </div>
            </div>

            <div className="text-right bg-[#2d2a6e] text-white p-4 rounded-2xl shadow-sm">
              <span className="text-xs text-indigo-200 uppercase tracking-wider block font-semibold">Total Billed & Received</span>
              <span className="text-2xl font-black text-white font-mono">{formatINR(b.total_price)}</span>
            </div>
          </div>

          {/* Footer Terms */}
          <div className="text-[10px] text-slate-500 pt-4 border-t border-slate-200 text-center">
            This is a computer-generated tax invoice from CarTech Rentals. Driving license verification is mandatory before vehicle handover at pickup point.
          </div>

        </div>

        {/* Dedicated Post-Payment Navigation Bar (Hidden on Print) */}
        <div className="p-5 bg-slate-100 border-t border-slate-200 space-y-3 print:hidden">
          <div className="text-center">
            <p className="text-xs font-bold text-slate-800">
              🎉 Payment Completed Successfully! Where would you like to go next?
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleGoToMyBookings}
              className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#2d2a6e] hover:bg-[#201d54] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Go to My Bookings Page</span>
            </button>

            <button
              onClick={handleGoToHome}
              className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4 text-slate-600" />
              <span>Back to Home / Browse Fleets</span>
            </button>

            <button
              onClick={handlePrint}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print Invoice</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
