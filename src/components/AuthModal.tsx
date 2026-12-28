import { FormEvent, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { DEMO_LOGINS } from '../data/demo';
import type { Customer } from '../types';
import { useAuth } from '../lib/auth';
import { button, Dialog, ErrorText, Field, inputClass } from './ui';

export default function AuthModal({ onClose, onDone }: { onClose: () => void; onDone?: (customer?: Customer) => void }) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    enter(() => (mode === 'signin' ? signIn(email, password) : signUp(name, email, password)));
  }

  async function enter(work: () => Promise<Customer | void>) {
    setError('');
    setBusy(true);
    try {
      const customer = await work();
      onClose();
      onDone?.(customer ?? undefined);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const signingIn = mode === 'signin';
  return (
    <Dialog title={signingIn ? 'Sign in' : 'Create an account'} onClose={onClose}>
      {signingIn && (
        <div className="mb-6 border-b border-line pb-6">
          <p className="text-sm font-semibold">Just looking? Try it without an account.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(['customer', 'owner'] as const).map((who) => (
              <button key={who} type="button" disabled={busy} onClick={() => enter(() => signIn(DEMO_LOGINS[who].email, DEMO_LOGINS.password))} className={`${button.secondary} h-12`}>
                {who === 'customer' ? 'As a customer' : 'As the shop owner'}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="mb-5 text-sm text-muted">
        {signingIn ? 'Sign in to save products and place orders.' : 'An account lets you save products, check out and follow your orders.'}
      </p>
      <form onSubmit={submit} className="space-y-4">
        {!signingIn && (
          <Field label="Your name">
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required data-autofocus />
          </Field>
        )}
        <Field label="Email">
          <input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required data-autofocus={signingIn ? '' : undefined} />
        </Field>
        <Field label="Password" hint={signingIn ? undefined : 'At least 6 characters.'}>
          <span className="relative block">
            <input
              className={`${inputClass} pr-12`}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={signingIn ? 'current-password' : 'new-password'}
              minLength={6}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute top-1/2 right-1 flex h-9 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-ink"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </Field>
        <ErrorText message={error} />
        <button type="submit" disabled={busy} className={`${button.primary} h-12 w-full text-base`}>
          {busy ? 'Please wait...' : signingIn ? 'Sign in' : 'Create account'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        {signingIn ? 'New to TechPulse? ' : 'Already have an account? '}
        <button
          type="button"
          onClick={() => {
            setMode(signingIn ? 'signup' : 'signin');
            setError('');
          }}
          className="font-semibold text-signal-ink underline-offset-4 hover:underline"
        >
          {signingIn ? 'Create an account' : 'Sign in'}
        </button>
      </p>
    </Dialog>
  );
}
