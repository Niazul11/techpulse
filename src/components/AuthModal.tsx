import React, { useState } from 'react';
import { X, User, Lock, Mail, Phone, LogIn, UserPlus, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const { login, signup, loginGuest } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signin') {
        await login(email, password);
      } else {
        if (!name.trim() || !phone.trim()) {
          throw new Error('Name and phone number are required.');
        }
        await signup(email, password, name.trim(), phone.trim());
      }
      setLoading(false);
      onClose();
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err.message || 'Authentication failed. Please check credentials.');
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await loginGuest();
      setLoading(false);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Guest login failed');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-white border border-neutral-200 rounded-2xl p-6 shadow-2xl text-[#1B1E23] text-xs space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 bg-[#2F54D6] rounded-lg flex items-center justify-center text-xs font-black text-white">
              TP
            </div>
            <h2 className="text-sm font-bold text-[#1B1E23] tracking-tight">
              {mode === 'signin' ? 'Sign In to TechPulse' : 'Create Customer Account'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-[#5B6270] hover:text-[#1B1E23] p-1.5 rounded-lg hover:bg-[#F6F1E6] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="bg-[#FBF0ED] border border-[#B23D22]/20 text-[#B23D22] p-2.5 rounded-xl text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <>
              <div>
                <label className="text-[#5B6270] font-medium mb-1 block">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Tanvir Ahmed"
                    className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg pl-8 pr-3 py-2 text-[#1B1E23] outline-hidden"
                  />
                  <User className="w-3.5 h-3.5 text-[#5B6270] absolute left-2.5 top-2.5" />
                </div>
              </div>

              <div>
                <label className="text-[#5B6270] font-medium mb-1 block">Mobile Number</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg pl-8 pr-3 py-2 text-[#1B1E23] outline-hidden"
                  />
                  <Phone className="w-3.5 h-3.5 text-[#5B6270] absolute left-2.5 top-2.5" />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-[#5B6270] font-medium mb-1 block">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@example.com"
                className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg pl-8 pr-3 py-2 text-[#1B1E23] outline-hidden"
              />
              <Mail className="w-3.5 h-3.5 text-[#5B6270] absolute left-2.5 top-2.5" />
            </div>
          </div>

          <div>
            <label className="text-[#5B6270] font-medium mb-1 block">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg pl-8 pr-3 py-2 text-[#1B1E23] outline-hidden"
              />
              <Lock className="w-3.5 h-3.5 text-[#5B6270] absolute left-2.5 top-2.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2F54D6] hover:bg-[#2445B8] disabled:bg-neutral-300 text-white font-bold py-2.5 rounded-lg transition-colors flex items-center justify-center space-x-1.5 shadow-2xs"
          >
            {mode === 'signin' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>{loading ? 'Processing...' : mode === 'signin' ? 'Sign In' : 'Register Account'}</span>
          </button>
        </form>

        <div className="relative flex items-center justify-center py-1">
          <div className="border-t border-neutral-200 w-full"></div>
          <span className="bg-white px-2 text-[10px] text-[#5B6270] absolute font-bold uppercase">Or</span>
        </div>

        <button
          onClick={handleGuestLogin}
          disabled={loading}
          className="w-full bg-[#F6F1E6] hover:bg-[#EFE9DC] text-[#1B1E23] border border-neutral-200 font-semibold py-2 rounded-lg transition-colors flex items-center justify-center space-x-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#2F54D6]" />
          <span>Continue as Guest</span>
        </button>

        <div className="text-center text-[#5B6270] pt-1">
          {mode === 'signin' ? (
            <p>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="text-[#2F54D6] font-bold hover:underline"
              >
                Sign Up
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('signin')}
                className="text-[#2F54D6] font-bold hover:underline"
              >
                Sign In
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
};
