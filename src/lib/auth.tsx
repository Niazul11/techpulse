import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from './api';
import type { Customer } from '../types';

interface AuthValue {
  user: Customer | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  logOut: () => void;
}

type AuthResponse = { token: string; customer: Customer };

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Customer | null>(null);

  // If a token was saved earlier, ask the server who it belongs to.
  useEffect(() => {
    if (!getToken()) return;
    api<{ customer: Customer }>('/auth/me')
      .then((data) => setUser(data.customer))
      .catch(() => setToken(null));
  }, []);

  function save(data: AuthResponse) {
    setToken(data.token);
    setUser(data.customer);
  }

  const value: AuthValue = {
    user,
    signIn: async (email, password) => save(await api<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } })),
    signUp: async (name, email, password) =>
      save(await api<AuthResponse>('/auth/register', { method: 'POST', body: { name, email, password } })),
    logOut() {
      setToken(null);
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
