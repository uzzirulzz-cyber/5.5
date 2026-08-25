import React, { useState } from 'react';
import { ArrowRight, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { AdminUser } from '../types.ts';
import { apiFetch } from '../lib/api.ts';

interface AdminLoginProps {
  onAuthenticated: (user: AdminUser) => void;
  onCancel: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onAuthenticated, onCancel }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await apiFetch<{ requireOtp?: boolean; user?: AdminUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, otp: otp || undefined }),
      });
      if (response.requireOtp) {
        setRequiresOtp(true);
        return;
      }
      if (!response.user) throw new Error('Authentication response did not include an administrator.');
      onAuthenticated(response.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#020817] p-4 text-white">
      <div className="w-full max-w-sm rounded-2xl border border-[#1d3b64] bg-[#071226] p-6 shadow-[0_0_50px_rgba(18,94,234,.16)]">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/30"><ShieldCheck /></div>
          <h1 className="text-xl font-bold">PlayBeat Admin Access</h1>
          <p className="mt-1 text-xs text-[#8fa1c0]">Authenticate with an authorized administrator account.</p>
        </div>
        {error && <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{error}</div>}
        <form onSubmit={submit} className="space-y-3">
          <label className="block text-xs font-semibold text-[#b8c5da]">Administrator email
            <div className="relative mt-1"><Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#71809e]" /><input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-lg border border-[#294263] bg-[#030916] py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500" /></div>
          </label>
          <label className="block text-xs font-semibold text-[#b8c5da]">Password
            <div className="relative mt-1"><LockKeyhole className="absolute left-3 top-2.5 h-4 w-4 text-[#71809e]" /><input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-lg border border-[#294263] bg-[#030916] py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500" /></div>
          </label>
          {requiresOtp && <label className="block text-xs font-semibold text-[#b8c5da]">Two-factor code<input required inputMode="numeric" value={otp} onChange={e => setOtp(e.target.value)} className="mt-1 w-full rounded-lg border border-[#294263] bg-[#030916] px-3 py-2 text-sm outline-none focus:border-blue-500" /></label>}
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-sm font-bold disabled:opacity-50">{loading ? 'Authenticating…' : 'Sign in'}<ArrowRight className="h-4 w-4" /></button>
        </form>
        <button onClick={onCancel} className="mt-4 w-full text-xs text-[#8fa1c0] hover:text-white">Return to storefront</button>
      </div>
    </div>
  );
};
