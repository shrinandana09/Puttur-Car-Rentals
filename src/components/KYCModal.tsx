import React, { useState } from 'react';
import { X, ShieldCheck, Upload, FileText, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const KYCModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { user, updateKYC, isKYCVerified } = useAuth();
  const [licenseNumber, setLicenseNumber] = useState(user?.license_number || 'KA212022009988');
  const [docUrl, setDocUrl] = useState(user?.license_doc_url || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(isKYCVerified);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!licenseNumber) return;
    setLoading(true);
    const ok = await updateKYC(licenseNumber, docUrl);
    setLoading(false);
    if (ok) {
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1200);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-xl text-slate-800 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900">Driving License Verification</h3>
            <p className="text-xs text-slate-500">Compliance & Security KYC Verification</p>
          </div>
        </div>

        {success ? (
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-2 my-4">
            <CheckCircle2 className="w-12 h-12 text-slate-700 mx-auto" />
            <h4 className="font-bold text-slate-900">Driving License Verified ✓</h4>
            <p className="text-xs text-slate-600">
              Your license <strong>{licenseNumber}</strong> is active and verified for vehicle pickup in Puttur.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Indian Driving License Number
              </label>
              <input
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value.toUpperCase())}
                placeholder="e.g. KA212022009988"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 font-mono focus:outline-none focus:border-slate-800 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Upload License Document / Photo
              </label>
              <div className="border-2 border-dashed border-slate-200 hover:border-slate-400 rounded-2xl p-4 text-center cursor-pointer bg-slate-50 transition-colors">
                <Upload className="w-6 h-6 text-slate-700 mx-auto mb-1" />
                <p className="text-xs text-slate-700">Click to upload license image (JPG/PNG)</p>
                <p className="text-[10px] text-slate-400 mt-1">Simulated document scanner active</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !licenseNumber}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-sm transition-all"
            >
              {loading ? 'Verifying License...' : 'Submit & Verify KYC'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
