import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Eye, EyeOff, Loader2, Mail, ShieldCheck, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { auth, db } from '@/lib/firebase';
import { useAuthStore } from '@/stores/authStore';
import type { ConsentRecord, UserProfile } from '@/types/user';

type AuthModalMode = 'login' | 'signup';
type AuthTab = 'email' | 'google';

interface AuthModalProps {
  mode: AuthModalMode;
  onClose: () => void;
  onSwitchMode: (mode: AuthModalMode) => void;
}

function getFriendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Double-check your credentials, click "Forgot password?", or sign in with Google if you used Google earlier.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Click "Login" below and enter your password.';
    case 'auth/weak-password':
      return 'Please choose a password with at least 6 characters.';
    case 'auth/invalid-email':
    case 'auth/missing-email':
      return 'Please enter a valid email address.';
    case 'auth/missing-password':
      return 'Please enter your password.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact support or create a new account.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Firebase Authentication. Check your internet connection and retry.';
    case 'auth/too-many-requests':
      return 'Too many sign-in attempts right now. Wait a moment or use "Forgot password?" to reset your password.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is disabled in Firebase Console. Enable Email/Password under Authentication -> Sign-in method.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Authentication settings.';
    default:
      return (err as Error)?.message || 'Authentication failed. Please try again.';
  }
}

export function AuthModal({ mode, onClose, onSwitchMode }: AuthModalProps) {
  const { i18n } = useTranslation();
  const navigate = useNavigate();

  const [authTab, setAuthTab] = useState<AuthTab>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setInfoMsg(null);
  }, [mode, authTab]);

  const routeAfterAuth = async (user: User, createdWithConsent = false) => {
    const userRef = doc(db, 'users', user.uid);
    let resolvedProfile: UserProfile | null = null;
    try {
      const snap = await getDoc(userRef);
      resolvedProfile = snap.exists() ? (snap.data() as UserProfile) : null;
    } catch {
      resolvedProfile = null;
    }

    if (createdWithConsent) {
      const consent: ConsentRecord = {
        accepted: true,
        acceptedAt: new Date().toISOString(),
        aiDisclosureAccepted: true,
        voiceProcessingAccepted: true,
        version: 'dpdp-2023-v1',
      };
      const patch = {
        uid: user.uid,
        role: resolvedProfile?.role ?? ('patient' as const),
        preferredLanguage: i18n.language || 'en',
        ...(user.email ? { email: user.email } : {}),
        consent,
        onboardingCompleted: Boolean(resolvedProfile?.onboardingCompleted),
        updatedAt: new Date().toISOString(),
      };
      try {
        await setDoc(userRef, patch, { merge: true });
      } catch {
        // OnboardingPage will also persist profile safely
      }
      resolvedProfile = { ...(resolvedProfile || ({} as UserProfile)), ...patch } as UserProfile;
    }

    useAuthStore.getState().setSessionFromAuth(user, resolvedProfile);
    onClose();
    if (resolvedProfile?.onboardingCompleted) {
      navigate('/home');
    } else {
      navigate('/onboarding');
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address (for example: name@example.com).');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (mode === 'signup' && !consentChecked) {
      setError('Please accept the data use, voice processing, and AI disclosure consent to continue.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await routeAfterAuth(cred.user, true);
      } else {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        await routeAfterAuth(cred.user, false);
      }
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setError('Enter your email address above first, then click Forgot password.');
      return;
    }
    setSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg(
        'Password reset link sent to your email address (check Spam/Promotions if not in Inbox).',
      );
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfoMsg(null);
    if (mode === 'signup' && !consentChecked) {
      setError('Please accept the consent notice before creating your account.');
      return;
    }
    setSubmitting(true);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      await routeAfterAuth(cred.user, mode === 'signup');
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'Login to WebPilot Health' : 'Create WebPilot Health Account'}
    >
      <div className="w-full max-w-md rounded-card-lg bg-white p-6 sm:p-7 shadow-2xl space-y-5 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-lavender-50 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-primary-dark">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="text-sm text-slate-500">
            {mode === 'login'
              ? 'Sign in with Email or Google to continue with our Hospital Receptionist.'
              : 'Join WebPilot Health to book doctors and track your hospital journey.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-full bg-lavender-100 p-1">
          {(['email', 'google'] as AuthTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setAuthTab(tab)}
              className={`rounded-full py-2 text-xs font-semibold capitalize transition ${
                authTab === tab
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-primary-dark hover:bg-white/60'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
          >
            {error}
          </div>
        )}

        {infoMsg && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
            {infoMsg}
          </div>
        )}

        {mode === 'signup' && (
          <label className="flex items-start gap-3 rounded-2xl border border-lavender-200 bg-lavender-50/75 p-3.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-lavender-300 text-primary focus:ring-primary"
            />
            <span>
              <strong className="text-primary-dark">AI & DPDP Consent:</strong> You are talking to
              an automated Hospital Receptionist, not a doctor. I consent to WebPilot Health processing my profile
              and voice transcripts to coordinate hospital appointments.
            </span>
          </label>
        )}

        {authTab === 'email' && (
          <form onSubmit={handleEmailSubmit} noValidate className="space-y-3">
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                aria-label="Email address"
                className="w-full rounded-2xl border border-lavender-300 pl-10 pr-4 py-3 text-sm focus:border-primary focus:outline-none"
              />
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 characters)"
                aria-label="Password"
                className="w-full rounded-2xl border border-lavender-300 pl-4 pr-11 py-3 text-sm focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-3 rounded-full p-1 text-slate-400 hover:text-primary-dark"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {mode === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleForgotPassword()}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-light py-3.5 text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-60 transition"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
            </button>
          </form>
        )}

        {authTab === 'google' && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-lavender-200 bg-lavender-50/70 p-4 text-center text-xs text-slate-600 flex items-center justify-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>Instant sign-in powered by Firebase Google Authentication.</span>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-light py-3.5 text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-60 transition"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Continue with Google</span>
            </button>
          </div>
        )}

        <div className="text-center text-xs text-slate-500">
          {mode === 'login' ? (
            <>
              New to WebPilot Health?{' '}
              <button
                type="button"
                onClick={() => onSwitchMode('signup')}
                className="font-semibold text-primary hover:underline"
              >
                Create New Account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => onSwitchMode('login')}
                className="font-semibold text-primary hover:underline"
              >
                Login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
