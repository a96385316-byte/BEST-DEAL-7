import { Lock, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ADMIN_PIN } from '../lib/supabase';

interface AdminPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: () => void;
}

export function AdminPinModal({ isOpen, onClose, onUnlock }: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setPin('');
      setError('');
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === ADMIN_PIN) {
      setPin('');
      setError('');
      onUnlock();
    } else {
      setError('Incorrect Admin PIN. Please try again.');
      setPin('');
      inputRef.current?.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-pin-title"
    >
      <div
        className="w-full max-w-xs bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden animate-modal-reveal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#4F46E5]" />
            <h2 id="admin-pin-title" className="font-display text-sm font-bold text-[#0F172A]">
              Admin Access
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="admin-pin-input" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Enter Secret PIN
            </label>
            <input
              ref={inputRef}
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              required
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder="••••"
              className="w-full h-11 px-3 text-center text-lg font-mono tracking-[0.4em] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-slate-300 focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 text-center" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full h-10 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            Unlock Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
