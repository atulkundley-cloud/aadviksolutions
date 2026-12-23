import React, { createContext, useContext, useEffect, useState } from 'react';
import { bgiApi, setBgiToken } from '../lib/bgiApi';

export interface BgiUser {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: 'customer' | 'consultant' | 'admin';
  is_demo?: number;
}

interface BgiAuthContextType {
  user: BgiUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<BgiUser>;
  register: (payload: any) => Promise<BgiUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const BgiAuthContext = createContext<BgiAuthContextType | undefined>(undefined);

export const BgiAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<BgiUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const data = await bgiApi.me();
      setUser(data.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const login = async (email: string, password: string) => {
    const data = await bgiApi.login(email, password);
    setBgiToken(data.token);
    setUser(data.user);
    return data.user as BgiUser;
  };

  const register = async (payload: any) => {
    const data = await bgiApi.register(payload);
    setBgiToken(data.token);
    setUser(data.user);
    return data.user as BgiUser;
  };

  const logout = async () => {
    try { await bgiApi.logout(); } catch {}
    setBgiToken(null);
    setUser(null);
  };

  return (
    <BgiAuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </BgiAuthContext.Provider>
  );
};

export const useBgiAuth = () => {
  const ctx = useContext(BgiAuthContext);
  if (!ctx) throw new Error('useBgiAuth must be used within BgiAuthProvider');
  return ctx;
};
