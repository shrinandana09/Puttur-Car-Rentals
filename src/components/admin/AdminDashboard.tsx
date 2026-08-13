import React, { useState, useEffect } from 'react';
import { 
  Car as CarIcon, 
  Calendar, 
  ShieldCheck, 
  BarChart3, 
  Tag, 
  ShieldAlert, 
  Code, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Search, 
  IndianRupee, 
  Users, 
  Activity, 
  Lock, 
  Play, 
  Mail, 
  UserCheck 
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { useBooking, formatINR } from '../../context/BookingContext';
import { Car, Booking, User, AuditLog, EmailNotification, FleetAnalytics, Coupon } from '../../types';

export const AdminDashboard: React.FC = () => {
  const { cars, fetchCars, addToast } = useBooking();
  const [activeTab, setActiveTab] = useState<'fleet' | 'bookings' | 'kyc' | 'analytics' | 'coupons' | 'audit' | 'tests'>('fleet');

  // Analytics state
  const [analytics, setAnalytics] = useState<FleetAnalytics | null>(null);
  const [bookingsList, setBookingsList] = useState<Booking[]>([]);
  const [kycUsers, setKycUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailNotification[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  // Add Car Form state
  const [showAddCarModal, setShowAddCarModal] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);

  const [brand, setBrand] = useState('Mahindra');
  const [model, setModel] = useState('Thar LX 4x4');
  const [year, setYear] = useState(2023);
  const [plateNumber, setPlateNumber] = useState('KA 21 M 9988');
  const [kmDriven, setKmDriven] = useState(25000);
  const [fuelType, setFuelType] = useState('Diesel');
  const [transmission, setTransmission] = useState('Manual');
  const [seats, setSeats] = useState(4);
  const [type, setType] = useState('Off-road / Vintage Jeep');
  const [rentPerDay, setRentPerDay] = useState(2200);
  const [depositAmount, setDepositAmount] = useState(5000);
  const [ownerType, setOwnerType] = useState<'fleet' | 'peer'>('fleet');
  const [ownerName, setOwnerName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80');

  // Coupon Form
  const [newCouponCode, setNewCouponCode] = useState('FESTIVE2026');
  const [newCouponDisc, setNewCouponDisc] = useState(10);

  // Automated Unit Tests state
  const [testReport, setTestReport] = useState<any | null>(null);
  const [runningTests, setRunningTests] = useState(false);

  // Fetch admin data
  const loadAdminData = async () => {
    try {
      const [anRes, bkRes, kycRes, audRes, emlRes, cpnRes] = await Promise.all([
        fetch('/api/analytics'),
        fetch('/api/bookings'),
        fetch('/api/kyc'),
        fetch('/api/audit-logs'),
        fetch('/api/email-logs'),
        fetch('/api/coupons')
      ]);

      if (anRes.ok) setAnalytics(await anRes.json());
      if (bkRes.ok) setBookingsList(await bkRes.json());
      if (kycRes.ok) setKycUsers(await kycRes.json());
      if (audRes.ok) setAuditLogs(await audRes.json());
      if (emlRes.ok) setEmailLogs(await emlRes.json());
      if (cpnRes.ok) setCoupons(await cpnRes.json());
    } catch (e) {
      console.error("Error loading admin data:", e);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [cars]);

  // Add Car submit
  const handleAddCar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cars.length >= 10 && !editingCar) {
      addToast("Fleet limit reached (10/10). Cannot exceed 10 vehicles.", "error");
      return;
    }

    try {
      const url = editingCar ? `/api/cars/${editingCar.id}` : '/api/cars';
      const method = editingCar ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand, model, year, plate_number: plateNumber, km_driven: kmDriven,
          fuel_type: fuelType, transmission, seats, type,
          rent_per_day: rentPerDay, deposit_amount: depositAmount,
          owner_type: ownerType, owner_name: ownerName, photo_url: photoUrl
        })
      });

      if (res.ok) {
        addToast(editingCar ? "Vehicle details updated" : "Vehicle added to Puttur fleet", "success");
        setShowAddCarModal(false);
        setEditingCar(null);
        fetchCars();
        loadAdminData();
      } else {
        const err = await res.json();
        addToast(err.error || "Failed to save car", "error");
      }
    } catch (e) {
      addToast("Failed to save car", "error");
    }
  };

  // Toggle maintenance status
  const handleToggleMaintenance = async (car: Car) => {
    const nextStatus = car.status === 'maintenance' ? 'available' : 'maintenance';
    try {
      const res = await fetch(`/api/cars/${car.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        addToast(`Car #${car.id} marked as ${nextStatus}`, "info");
        fetchCars();
        loadAdminData();
      }
    } catch (e) {
      addToast("Failed to update status", "error");
    }
  };

  // Delete car
  const handleDeleteCar = async (id: number) => {
    if (window.confirm(`Are you sure you want to remove Vehicle #${id} from the fleet?`)) {
      try {
        const res = await fetch(`/api/cars/${id}`, { method: 'DELETE' });
        if (res.ok) {
          addToast(`Vehicle #${id} removed.`, "info");
          fetchCars();
          loadAdminData();
        }
      } catch (e) {
        addToast("Failed to delete car", "error");
      }
    }
  };

  // Booking status update
  const handleBookingStatusChange = async (bookingId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, actor_email: 'admin@putturcarrentals.com' })
      });
      if (res.ok) {
        addToast(`Booking #${bookingId} status updated to ${newStatus}`, "success");
        loadAdminData();
      }
    } catch (e) {
      addToast("Failed to update booking status", "error");
    }
  };

  // KYC Approve / Reject
  const handleVerifyKYC = async (userId: string, status: 'verified' | 'rejected') => {
    try {
      const res = await fetch(`/api/kyc/${userId}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        addToast(`User KYC marked as ${status}`, "success");
        loadAdminData();
      }
    } catch (e) {
      addToast("Failed to verify KYC", "error");
    }
  };

  // Create Coupon
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: newCouponCode,
          discount_percentage: newCouponDisc,
          min_amount: 1500
        })
      });
      if (res.ok) {
        addToast(`Promo coupon ${newCouponCode} created!`, "success");
        setNewCouponCode('');
        loadAdminData();
      }
    } catch (e) {
      addToast("Failed to create coupon", "error");
    }
  };

  // Run Automated Unit Tests
  const handleRunTests = async () => {
    setRunningTests(true);
    try {
      const res = await fetch('/api/tests/run', { method: 'POST' });
      if (res.ok) {
        const report = await res.json();
        setTestReport(report);
        addToast(`Automated Unit Test Suite Completed: ${report.passed_tests}/${report.total_tests} Passed`, "success");
      }
    } catch (e) {
      addToast("Failed to execute unit test suite", "error");
    } finally {
      setRunningTests(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-800 font-bold text-xs uppercase tracking-wider border border-slate-300">
              Fleet Admin Operations
            </span>
            <span className="text-xs text-slate-500 font-mono">Puttur, Karnataka</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Puttur Car Rentals Management Hub</h1>
        </div>

        {/* Fleet Limit Badge */}
        <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm shadow-sm">
            {cars.length}/10
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Fleet Capacity</p>
            <p className="text-[10px] text-slate-500">
              {cars.length >= 10 ? 'MAX CAPACITY REACHED (10/10)' : `${10 - cars.length} slots available`}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200">
        <button
          onClick={() => setActiveTab('fleet')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'fleet' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <CarIcon className="w-4 h-4" />
          <span>Fleet Manager ({cars.length}/10)</span>
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'bookings' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Bookings ({bookingsList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('kyc')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'kyc' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>KYC Verifications</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'analytics' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Real-time Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('coupons')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'coupons' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>Discount Coupons</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'audit' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Audit Logs ({auditLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('tests')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'tests' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Code className="w-4 h-4" />
          <span>API & Unit Tests</span>
        </button>
      </div>

      {/* TAB 1: Fleet Inventory Manager */}
      {activeTab === 'fleet' && (
        <div className="space-y-6">
          
          {/* Header Action & Guard Warning */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Puttur Vehicle Inventory</h2>
              <p className="text-xs text-slate-500">Cap locked at max 10 vehicles (8 platform fleet + 2 peer-listed).</p>
            </div>

            <button
              onClick={() => { setEditingCar(null); setShowAddCarModal(true); }}
              disabled={cars.length >= 10}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
                cars.length >= 10
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  : 'bg-slate-900 hover:bg-slate-800 text-white shadow-sm'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>{cars.length >= 10 ? 'Fleet Limit Reached (10/10)' : 'Add New Vehicle'}</span>
            </button>
          </div>

          {cars.length >= 10 && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3 text-amber-800 text-xs">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
              <span>
                <strong>Fleet Guard Active:</strong> Puttur Car Rentals enforces a strict 10-vehicle maximum fleet cap. To add a new car, you must first remove or retire an existing vehicle.
              </span>
            </div>
          )}

          {/* Vehicle Inventory Grid Table */}
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm text-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                    <th className="p-4">Vehicle</th>
                    <th className="p-4">Reg Plate</th>
                    <th className="p-4">Type / Specs</th>
                    <th className="p-4">Listing Mode</th>
                    <th className="p-4">Rate / Day</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {cars.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={c.photo_url}
                            alt={c.model}
                            className="w-12 h-9 object-cover rounded-lg border border-slate-200 shrink-0"
                          />
                          <div>
                            <span className="font-bold text-slate-900 text-sm">{c.brand} {c.model}</span>
                            <span className="text-[10px] text-slate-500 block">{c.year} Model • {c.km_driven.toLocaleString()} km</span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 font-mono font-bold text-indigo-700">
                        {c.plate_number}
                      </td>

                      <td className="p-4">
                        <span className="block font-medium text-slate-700">{c.type}</span>
                        <span className="text-[10px] text-slate-500">{c.fuel_type} • {c.transmission} • {c.seats} seats</span>
                      </td>

                      <td className="p-4">
                        {c.owner_type === 'peer' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            Listed by {c.owner_name}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Platform Fleet
                          </span>
                        )}
                      </td>

                      <td className="p-4 font-mono font-bold text-indigo-600">
                        {formatINR(c.rent_per_day)}
                      </td>

                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          c.status === 'available' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          c.status === 'rented' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                          'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          {c.status}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleToggleMaintenance(c)}
                            title="Toggle Maintenance Mode"
                            className={`p-1.5 rounded-lg text-[10px] font-semibold transition-colors ${
                              c.status === 'maintenance' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            Maint
                          </button>
                          <button
                            onClick={() => handleDeleteCar(c.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                            title="Remove from fleet"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Bookings Manager */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Customer Bookings Directory</h2>
          
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm text-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                    <th className="p-4">Booking ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Vehicle</th>
                    <th className="p-4">Rental Dates</th>
                    <th className="p-4">Billed (INR)</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {bookingsList.map(b => (
                    <tr key={b.id}>
                      <td className="p-4 font-mono font-bold text-indigo-600">{b.id}</td>
                      <td className="p-4">
                        <p className="font-bold text-slate-900">{b.user_name}</p>
                        <p className="text-[10px] text-slate-500">{b.user_email}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-slate-800">{b.car_brand} {b.car_model}</p>
                        <p className="text-[10px] text-indigo-600 font-mono">{b.car_plate}</p>
                      </td>
                      <td className="p-4 text-slate-600">
                        {b.start_date} to {b.end_date} ({b.total_days}d)
                      </td>
                      <td className="p-4 font-mono font-bold text-emerald-600">
                        {formatINR(b.total_price)}
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700' :
                          b.status === 'cancelled' ? 'bg-rose-50 text-rose-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <select
                          value={b.status}
                          onChange={(e) => handleBookingStatusChange(b.id, e.target.value)}
                          className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-800 focus:bg-white"
                        >
                          <option value="confirmed">Confirmed</option>
                          <option value="active">Active Rental</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: KYC Verifications */}
      {activeTab === 'kyc' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Customer Driving License KYC Verification</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {kycUsers.map(u => (
              <div key={u.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{u.name}</h3>
                    <p className="text-slate-500">{u.email} • {u.phone}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                    u.kyc_status === 'verified' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {u.kyc_status}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-mono text-indigo-700">
                  License #: {u.license_number || 'Not Submitted'}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    onClick={() => handleVerifyKYC(u.id, 'verified')}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm"
                  >
                    Approve KYC
                  </button>
                  <button
                    onClick={() => handleVerifyKYC(u.id, 'rejected')}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Real-time Analytics */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900">Real-time Fleet & Revenue Analytics</h2>
          
          {/* Key Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Total Gross Revenue</span>
              <p className="text-2xl font-bold text-indigo-600 font-mono">{formatINR(analytics.total_revenue)}</p>
              <span className="text-[10px] text-emerald-600 font-medium">100% Verified INR Payments</span>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Total Bookings</span>
              <p className="text-2xl font-bold text-slate-900 font-mono">{analytics.total_bookings}</p>
              <span className="text-[10px] text-slate-500">Puttur Customer Base</span>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Fleet Utilization</span>
              <p className="text-2xl font-bold text-emerald-600 font-mono">{analytics.fleet_utilization_pct}%</p>
              <span className="text-[10px] text-slate-500">{analytics.active_rentals} of {analytics.fleet_size} vehicles booked</span>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-1">
              <span className="text-xs text-slate-500 font-semibold uppercase">Top Performing Vehicle</span>
              <p className="text-sm font-bold text-indigo-700 leading-tight">{analytics.top_rented_car}</p>
              <span className="text-[10px] text-slate-500">Vintage Jeep 4x4</span>
            </div>
          </div>

          {/* Revenue Area Chart */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Monthly Revenue Trend (INR ₹)</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.monthly_revenue_data}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '12px', color: '#0f172a' }} />
                  <Area type="monotone" dataKey="revenue" stroke="#4F46E5" fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Coupons */}
      {activeTab === 'coupons' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900">Discount Coupons Manager</h2>
          
          <form onSubmit={handleCreateCoupon} className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col sm:flex-row gap-3 items-end shadow-sm">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Coupon Code</label>
              <input
                type="text"
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 uppercase font-mono focus:bg-white focus:border-indigo-500"
              />
            </div>
            <div className="w-32">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Discount %</label>
              <input
                type="number"
                value={newCouponDisc}
                onChange={(e) => setNewCouponDisc(Number(e.target.value))}
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:bg-white focus:border-indigo-500"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm"
            >
              Create Coupon
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {coupons.map(c => (
              <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-4 text-xs space-y-1 shadow-sm">
                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono font-bold">{c.code}</span>
                <p className="text-slate-900 font-semibold pt-1">
                  {c.discount_percentage ? `${c.discount_percentage}% OFF` : `₹${c.fixed_discount} OFF`}
                </p>
                <p className="text-slate-500 text-[10px]">Min Booking: ₹{c.min_amount} • Uses: {c.current_uses}/{c.max_uses}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: Security Audit Logs */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Compliance & Security Audit Stream</h2>
          <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-sm space-y-2 text-xs font-mono">
            {auditLogs.map(log => (
              <div key={log.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-indigo-600 font-bold">{log.action}</span>
                    <span className="text-slate-500">[{log.actor_email}]</span>
                    <span className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-slate-700 font-sans">{log.details}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${log.status === 'SUCCESS' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: Automated Unit Tests & API Docs */}
      {activeTab === 'tests' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Automated Backend Unit Test Suite</h2>
              <p className="text-xs text-slate-500">Run system assertions for fleet cap limit, GST compliance & date overlap guards.</p>
            </div>

            <button
              onClick={handleRunTests}
              disabled={runningTests}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 shadow-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{runningTests ? 'Executing Test Suite...' : 'Run Automated Unit Tests'}</span>
            </button>
          </div>

          {testReport && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Unit Test Execution Report</h3>
                  <p className="text-xs text-slate-500">Timestamp: {testReport.timestamp}</p>
                </div>
                <div className="px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl font-mono font-bold text-sm">
                  {testReport.passed_tests} / {testReport.total_tests} PASSED ✓
                </div>
              </div>

              <div className="space-y-3">
                {testReport.results.map((t: any) => (
                  <div key={t.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-start justify-between gap-4 text-xs font-mono">
                    <div>
                      <span className="font-bold text-indigo-600">{t.id}: {t.name}</span>
                      <p className="text-slate-700 font-sans mt-1">{t.details}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* API Documentation */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-base">REST API Specification</h3>
            <div className="space-y-2 text-xs font-mono text-slate-700">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-emerald-700 font-bold">GET /api/cars</span> - List all 10 fleet vehicles with real-time date availability filtering
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-indigo-600 font-bold">POST /api/cars</span> - Add new vehicle (Guarded by 10-car max fleet cap)
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-indigo-600 font-bold">POST /api/bookings</span> - Create booking with 18% GST calculation, coupon deduction, and Razorpay ID
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-emerald-700 font-bold">GET /api/analytics</span> - Retrieve real-time revenue, utilization %, and vehicle status
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Modal: Add Vehicle Form */}
      {showAddCarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full p-6 shadow-xl text-slate-800 my-8">
            <h3 className="font-bold text-lg text-slate-900 mb-4">Add Vehicle to Puttur Fleet</h3>
            <form onSubmit={handleAddCar} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">Brand</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:bg-white focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">Model Name</label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:bg-white focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">Registration Plate #</label>
                  <input
                    type="text"
                    value={plateNumber}
                    onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                    required
                    placeholder="KA 21 X 1234"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-indigo-600 font-mono focus:bg-white focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">Rent / Day (INR ₹)</label>
                  <input
                    type="number"
                    value={rentPerDay}
                    onChange={(e) => setRentPerDay(Number(e.target.value))}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-mono focus:bg-white focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">Fuel Type</label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:bg-white"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">Transmission</label>
                  <select
                    value={transmission}
                    onChange={(e) => setTransmission(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:bg-white"
                  >
                    <option value="Manual">Manual</option>
                    <option value="Automatic">Automatic</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">Listing Mode</label>
                  <select
                    value={ownerType}
                    onChange={(e: any) => setOwnerType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:bg-white"
                  >
                    <option value="fleet">Puttur Fleet</option>
                    <option value="peer">Peer Listed</option>
                  </select>
                </div>
              </div>

              {ownerType === 'peer' && (
                <div>
                  <label className="block text-slate-700 mb-1">Peer Owner Name</label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Suresh Rai"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:bg-white focus:border-indigo-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-700 mb-1">Photo Image URL</label>
                <input
                  type="text"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:bg-white focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCarModal(false)}
                  className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-sm"
                >
                  Save Vehicle to Fleet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
