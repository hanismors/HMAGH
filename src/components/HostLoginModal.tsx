import React, { useState, useEffect } from 'react';
import { X, Lock, ShieldAlert, LogOut, Loader2, ShieldCheck } from 'lucide-react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

interface HostLoginModalProps {
  user: User | null;
  isAuthorizedHost: boolean;
  isCheckingAuth: boolean;
  onClose: () => void;
  onAuthenticatedHost?: () => void;
}

export const HostLoginModal: React.FC<HostLoginModalProps> = ({
  user,
  isAuthorizedHost,
  isCheckingAuth,
  onClose,
}) => {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: string }).code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg('Sign-in popup was closed before completing authentication.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg('Sign-in popup was blocked by your browser. Please allow popups for this site and try again.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in with Google.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSwitchAccount = async () => {
    setIsSigningIn(true);
    setErrorMsg(null);
    try {
      await signOut(auth);
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: string }).code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg('Account switch cancelled.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to switch Google account.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setErrorMsg(null);
    await signOut(auth);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="host-login-title"
    >
      <div
        className="relative max-w-md w-full bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1b4332] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider block">
                Host-Only Portal
              </span>
              <h3 id="host-login-title" className="text-lg font-bold">
                Owner Verification Required
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close host login dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {isCheckingAuth ? (
            <div className="py-8 flex flex-col items-center justify-center gap-3 text-stone-600">
              <Loader2 className="w-7 h-7 animate-spin text-[#1b4332]" />
              <p className="text-sm font-medium">Verifying host session...</p>
            </div>
          ) : user && !isAuthorizedHost ? (
            /* Signed in with an unauthorized Google account */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="font-bold text-rose-900">Access Restricted to Property Host</p>
                  <p className="text-rose-800 leading-relaxed">
                    You are currently signed in as{' '}
                    <span className="font-semibold underline">{user.email || 'another account'}</span>,
                    which does not have permission to edit HMA Guesthouse reservations.
                  </p>
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  disabled={isSigningIn}
                  className="flex-1 py-2.5 px-4 bg-[#1b4332] hover:bg-[#143527] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {isSigningIn && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Switch Google Account</span>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="py-2.5 px-4 border border-stone-300 hover:bg-stone-50 text-stone-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            /* Unauthenticated visitor */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#fbf9f5] border border-stone-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1b4332]">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Protected Calendar Controls</span>
                </div>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Only the verified owner of <span className="font-semibold text-stone-800">HMA Guesthouse</span> can mark booked dates, clear reservations, or configure Booking.com calendar synchronization.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="w-full py-3 px-4 bg-white hover:bg-stone-50 border-2 border-stone-200 hover:border-[#1b4332] text-stone-800 rounded-2xl text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-3 shadow-xs disabled:opacity-60"
              >
                {isSigningIn ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#1b4332]" />
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                )}
                <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google (Host Only)'}</span>
              </button>

              <p className="text-[11px] text-center text-stone-500">
                Guests looking to reserve a stay can simply close this window and click any green date on the calendar.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
