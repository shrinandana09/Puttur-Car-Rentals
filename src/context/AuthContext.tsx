import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role, KYCStatus } from '../types';

interface AuthContextType {
  user: User | null;
  role: Role;
  loginAsCustomer: (email?: string, name?: string) => void;
  loginAsAdmin: () => void;
  loginWithGoogleOAuth: () => Promise<void>;
  logout: () => void;
  updateKYC: (licenseNumber: string, docUrl: string) => Promise<boolean>;
  setRole: (role: Role) => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isKYCVerified: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_CUSTOMER: User = {
  id: "user_cust_1",
  name: "Ganesh Bhat",
  email: "ganesh.bhat@gmail.com",
  phone: "+91 94481 67890",
  role: "customer",
  kyc_status: "verified",
  license_number: "KA122020004561",
  license_doc_url: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80",
  created_at: new Date().toISOString()
};

const DEFAULT_ADMIN: User = {
  id: "user_admin_1",
  name: "Puttur Fleet Manager",
  email: "admin@putturcarrentals.com",
  phone: "+91 98450 12345",
  role: "admin",
  kyc_status: "verified",
  license_number: "KA212018009988",
  license_doc_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  created_at: new Date().toISOString()
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(DEFAULT_CUSTOMER);
  const [role, setRoleState] = useState<Role>('customer');

  const setRole = (newRole: Role) => {
    setRoleState(newRole);
    if (newRole === 'admin') {
      setUser(DEFAULT_ADMIN);
    } else if (newRole === 'customer') {
      setUser(user || DEFAULT_CUSTOMER);
    } else {
      setUser(null);
    }
  };

  const loginAsCustomer = (email = "ganesh.bhat@gmail.com", name = "Ganesh Bhat") => {
    const custUser: User = {
      ...DEFAULT_CUSTOMER,
      email,
      name
    };
    setUser(custUser);
    setRoleState('customer');
  };

  const loginAsAdmin = () => {
    setUser(DEFAULT_ADMIN);
    setRoleState('admin');
  };

  const loginWithGoogleOAuth = async () => {
    // Simulated OAuth 2.0 Auth flow
    const oauthUser: User = {
      id: `oauth_${Date.now()}`,
      name: "Santhosh Rai (Google Auth)",
      email: "santhosh.rai@gmail.com",
      phone: "+91 98800 11223",
      role: "customer",
      kyc_status: "verified",
      license_number: "KA212023008877",
      license_doc_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
      created_at: new Date().toISOString()
    };
    setUser(oauthUser);
    setRoleState('customer');
  };

  const logout = () => {
    setUser(null);
    setRoleState('guest');
  };

  const updateKYC = async (licenseNumber: string, docUrl: string): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await fetch('/api/kyc/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          license_number: licenseNumber,
          license_doc_url: docUrl
        })
      });
      if (res.ok) {
        const updatedUser = await res.json();
        setUser(updatedUser);
        return true;
      }
    } catch (e) {
      console.error("KYC upload error:", e);
    }
    return false;
  };

  return (
    <AuthContext.Provider value={{
      user,
      role,
      loginAsCustomer,
      loginAsAdmin,
      loginWithGoogleOAuth,
      logout,
      updateKYC,
      setRole,
      isAuthenticated: !!user,
      isAdmin: role === 'admin',
      isKYCVerified: user?.kyc_status === 'verified'
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
