import { FormEvent, useState } from 'react';
import { authErrorMessage, useAuth } from '../lib/auth';
import { firebaseReady } from '../lib/firebase';
import Modal, { buttonClass, ErrorText, inputClass } from './Modal';

export default function AuthModal({ onClose }: { onClose: () => void }) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'signin') await signIn(email, password);
      else await signUp(name, email, password);
      onClose();
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Modal title={mode === 'signin' ? 'Sign in' : 'Create an account'} onClose={onClose}>
      {!firebaseReady ? (
        <p className="text-sm text-gray-600">Sign-in is not set up in this copy of the app.</p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          {mode === 'signup' && <input className={inputClass} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required />}
          <input className={inputClass} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input
            className={inputClass}
            type="password"
            placeholder="Password (at least 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />
          <ErrorText message={error} />
          <button type="submit" disabled={busy} className={`${buttonClass} w-full`}>
            {mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
          <p className="text-center text-sm text-gray-600">
            {mode === 'signin' ? 'New here? ' : 'Already have an account? '}
            <button type="button" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')} className="text-blue-700 hover:underline">
              {mode === 'signin' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </form>
      )}
    </Modal>
  );
}
