import { useEffect, useRef, useState } from 'react';
import { X, Eye, EyeOff, AlertCircle, Film } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AuthModal({ open, initialMode = 'login', onClose }) {
  const dialogRef = useRef(null);
  const { login, register } = useAuth();

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  // Track blurred/interacted invalid state for accessible aria-invalid syncing
  const [invalidFields, setInvalidFields] = useState({});

  useEffect(() => {
    setMode(initialMode);
    setServerError('');
    setInvalidFields({});
  }, [initialMode, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      let pressedOutside = false;
      const onDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      return () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }
  }, [open]);

  const syncFieldAria = (fieldName, inputEl) => {
    const isInvalid = !inputEl.validity.valid;
    setInvalidFields((prev) => ({ ...prev, [fieldName]: isInvalid }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const nextInvalid = {};
      for (const el of form.elements) {
        if (el.name && el.validity && !el.validity.valid) {
          nextInvalid[el.name] = true;
        }
      }
      setInvalidFields(nextInvalid);
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await register({ name, email, password });
      } else {
        await login({ email, password });
      }
      setName('');
      setEmail('');
      setPassword('');
      setInvalidFields({});
      dialogRef.current?.close();
    } catch (err) {
      setServerError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="auth-modal-title"
      onClose={onClose}
      {...{ closedby: 'any' }}
      className="w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#101017] text-zinc-100 shadow-2xl"
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e50914] text-white">
              <Film className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 id="auth-modal-title" className="text-xl font-bold text-white">
                {mode === 'signup' ? 'Create Account' : 'Sign In to MovieHub'}
              </h1>
              <p className="text-xs text-zinc-400">
                Sync your watchlist, notes &amp; reviews in MongoDB
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close sign in dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-400 hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="mt-5 grid grid-cols-2 rounded-xl border border-white/10 bg-zinc-950 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setServerError('');
              setInvalidFields({});
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'login' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setServerError('');
              setInvalidFields({});
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              mode === 'signup' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Create Account
          </button>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-zinc-200">
                Full Name
              </label>
              <span id="auth-name-hint" className="mt-0.5 block text-[11px] text-zinc-400">
                At least 2 characters
              </span>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                enterKeyHint="next"
                required
                minLength={2}
                maxLength={60}
                autoFocus={mode === 'signup'}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (invalidFields.name) syncFieldAria('name', e.target);
                }}
                onBlur={(e) => syncFieldAria('name', e.target)}
                aria-invalid={invalidFields.name ? 'true' : 'false'}
                aria-describedby={
                  invalidFields.name ? 'auth-name-hint auth-name-error' : 'auth-name-hint'
                }
                placeholder="Ravi Pravin"
                className="field-input mt-1.5 w-full rounded-xl border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#e50914]"
              />
              <p
                id="auth-name-error"
                className="field-error mt-1 items-center gap-1 text-xs text-red-400"
              >
                <span role="img" aria-label="Error">
                  !
                </span>
                Enter your name (at least 2 characters).
              </p>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-zinc-200">
              Email Address
            </label>
            <span id="auth-email-hint" className="mt-0.5 block text-[11px] text-zinc-400">
              Format: you@example.com
            </span>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              required
              autoFocus={mode === 'login'}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (invalidFields.email) syncFieldAria('email', e.target);
              }}
              onBlur={(e) => syncFieldAria('email', e.target)}
              aria-invalid={invalidFields.email ? 'true' : 'false'}
              aria-describedby={
                invalidFields.email ? 'auth-email-hint auth-email-error' : 'auth-email-hint'
              }
              placeholder="you@example.com"
              className="field-input mt-1.5 w-full rounded-xl border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#e50914]"
            />
            <p
              id="auth-email-error"
              className="field-error mt-1 items-center gap-1 text-xs text-red-400"
            >
              <span role="img" aria-label="Error">
                !
              </span>
              Enter an email address in the format you@example.com.
            </p>
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-zinc-200">
              Password
            </label>
            <span id="auth-password-hint" className="mt-0.5 block text-[11px] text-zinc-400">
              {mode === 'signup' ? 'At least 8 characters' : 'Enter your account password'}
            </span>
            <div className="relative mt-1.5">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                enterKeyHint="done"
                required
                minLength={8}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (invalidFields.password) syncFieldAria('password', e.target);
                }}
                onBlur={(e) => syncFieldAria('password', e.target)}
                aria-invalid={invalidFields.password ? 'true' : 'false'}
                aria-describedby={
                  invalidFields.password
                    ? 'auth-password-hint auth-password-error'
                    : 'auth-password-hint'
                }
                placeholder="••••••••"
                className="field-input w-full rounded-xl border border-white/15 bg-zinc-950 py-2.5 pr-11 pl-3.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#e50914]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <p
                id="auth-password-error"
                className="field-error mt-1 items-center gap-1 text-xs text-red-400"
              >
                <span role="img" aria-label="Error">
                  !
                </span>
                Password must be at least 8 characters long.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#e50914] py-3 text-sm font-semibold text-white shadow-lg shadow-[#e50914]/25 transition hover:bg-[#f6121d] disabled:opacity-60"
          >
            {submitting
              ? mode === 'signup'
                ? 'Creating account...'
                : 'Signing in...'
              : mode === 'signup'
                ? 'Create Account'
                : 'Sign In'}
          </button>
        </form>
      </div>
    </dialog>
  );
}
