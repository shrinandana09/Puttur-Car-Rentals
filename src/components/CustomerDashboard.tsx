import React, { useState } from 'react';
import { Calendar, FileText, XCircle, Star, ShieldCheck, MapPin, Clock, Download, CheckCircle2, UserCheck, MessageSquarePlus, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBooking, formatINR } from '../context/BookingContext';
import { Booking } from '../types';

export const CustomerDashboard: React.FC = () => {
  const { user, isKYCVerified } = useAuth();
  const { userBookings, cancelBooking, setActiveInvoiceBooking, setIsInvoiceOpen, addToast, fetchUserBookings, setActiveView } = useBooking();

  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Please Sign In</h2>
        <p className="text-slate-600 text-sm">Sign in to view your booking history and download tax invoices.</p>
      </div>
    );
  }

  const activeBookings = userBookings.filter(b => ['confirmed', 'active'].includes(b.status));
  const pastBookings = userBookings.filter(b => ['completed', 'cancelled'].includes(b.status));

  const handleOpenInvoice = (b: Booking) => {
    setActiveInvoiceBooking(b);
    setIsInvoiceOpen(true);
  };

  const handleCancel = async (bookingId: string) => {
    if (window.confirm(`Are you sure you want to cancel booking #${bookingId}? A full refund will be initiated.`)) {
      await cancelBooking(bookingId);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking) return;
    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_id: reviewBooking.id,
          user_id: user.id,
          user_name: user.name,
          car_id: reviewBooking.car_id,
          rating,
          comment
        })
      });
      if (res.ok) {
        addToast("Thank you! Your vehicle review has been submitted.", "success");
        setReviewBooking(null);
        setComment('');
        fetchUserBookings();
      }
    } catch (e) {
      addToast("Failed to submit review", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <button
          onClick={() => setActiveView('home')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home / Browse Fleets</span>
        </button>

        <span className="text-xs font-semibold text-slate-500">
          Customer Portal • My Bookings & Invoices
        </span>
      </div>

      {/* Customer Header Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-bold text-xl shadow-sm">
            {user.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{user.name}</h1>
              {isKYCVerified && (
                <span className="bg-slate-100 text-slate-800 border border-slate-300 text-[10px] px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-slate-700" /> KYC Verified
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">{user.email} • {user.phone}</p>
            {user.license_number && (
              <p className="text-[11px] text-slate-700 font-mono mt-0.5">License: {user.license_number}</p>
            )}
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs flex gap-6 text-slate-700">
          <div>
            <span className="text-slate-500 block text-[10px]">Active Bookings</span>
            <span className="font-bold text-lg text-slate-900 font-mono">{activeBookings.length}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">Completed Trips</span>
            <span className="font-bold text-lg text-slate-900 font-mono">
              {userBookings.filter(b => b.status === 'completed').length}
            </span>
          </div>
        </div>
      </div>

      {/* Active & Upcoming Bookings Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-slate-700" />
          <span>Active & Upcoming Rentals</span>
        </h2>

        {activeBookings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500">
            <p className="text-sm">No active upcoming rentals.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {activeBookings.map(b => (
              <div key={b.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                
                <div className="flex items-center gap-4">
                  <img
                    src={b.car_photo}
                    alt={b.car_model}
                    className="w-24 h-16 object-cover rounded-xl border border-slate-200 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 font-mono">{b.id}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-800 border border-slate-300">
                        {b.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base mt-0.5">
                      {b.car_brand} {b.car_model} ({b.car_plate})
                    </h3>
                    <p className="text-xs text-slate-600">
                      {b.start_date} ({b.pickup_time}) to {b.end_date} ({b.drop_time}) • <strong className="text-slate-900">{b.total_days} Days</strong>
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-600" /> Pickup: Main Bus Stand Road, Puttur, KA
                    </p>
                  </div>
                </div>

                <div className="flex flex-col md:items-end gap-2 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-slate-200">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500">Total Billed</span>
                    <p className="text-lg font-bold text-slate-900 font-mono">{formatINR(b.total_price)}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenInvoice(b)}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Tax Invoice</span>
                    </button>
                    <button
                      onClick={() => handleCancel(b.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-xs flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Trips & Reviews Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-700" />
          <span>Past Rental History & Reviews</span>
        </h2>

        {pastBookings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-xs">
            No past completed rentals logged.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {pastBookings.map(b => (
              <div key={b.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between text-xs shadow-sm">
                <div>
                  <span className="font-mono text-slate-400 font-semibold">{b.id}</span>
                  <h4 className="font-bold text-slate-900 text-sm">{b.car_brand} {b.car_model} ({b.car_plate})</h4>
                  <p className="text-slate-500">{b.start_date} to {b.end_date} • {formatINR(b.total_price)}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${b.status === 'completed' ? 'bg-slate-100 text-slate-800 border border-slate-200' : 'bg-slate-100 text-slate-600'}`}>
                    {b.status}
                  </span>
                  {b.status === 'completed' && (
                    <button
                      onClick={() => setReviewBooking(b)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 font-semibold text-xs flex items-center gap-1"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>Write Review</span>
                    </button>
                  )}
                  <button
                    onClick={() => handleOpenInvoice(b)}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                    title="Invoice"
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Submission Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-xl text-slate-800">
            <h3 className="font-bold text-lg text-slate-900 mb-2">
              Review {reviewBooking.car_brand} {reviewBooking.car_model}
            </h3>
            <p className="text-xs text-slate-500 mb-4">Share your feedback for trip #{reviewBooking.id}</p>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Star Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className={`p-2 rounded-xl border ${rating >= star ? 'bg-slate-100 border-slate-400 text-slate-900' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
                    >
                      <Star className="w-5 h-5 fill-current" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Your Comments</label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Describe vehicle cleanliness, driving comfort, pickup experience..."
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:bg-white focus:border-slate-800 focus:outline-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setReviewBooking(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
