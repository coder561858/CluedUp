import React, { useEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';

let gsiLoadPromise = null;
let initializedGoogleClientId = null;
let activeCredentialCallback = null;
let activeErrorCallback = null;

function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  if (gsiLoadPromise) return gsiLoadPromise;

  gsiLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
    const script = existing || document.createElement('script');
    let settled = false;
    let loadTimer = null;

    const cleanup = () => {
      if (loadTimer) {
        clearTimeout(loadTimer);
        loadTimer = null;
      }
      script.removeEventListener('load', onLoad);
      script.removeEventListener('error', onError);
    };

    const onLoad = () => {
      if (settled) return;
      settled = true;
      cleanup();
      if (window.google?.accounts?.id) {
        resolve(window.google);
      } else {
        gsiLoadPromise = null;
        reject(new Error('Google Sign-In library loaded without accounts.id API.'));
      }
    };

    const onError = () => {
      if (settled) return;
      settled = true;
      cleanup();
      gsiLoadPromise = null;
      reject(new Error('Could not load Google Sign-In script. Check internet connectivity.'));
    };

    script.addEventListener('load', onLoad);
    script.addEventListener('error', onError);

    loadTimer = setTimeout(() => {
      if (settled) return;
      if (window.google?.accounts?.id) {
        onLoad();
        return;
      }
      settled = true;
      cleanup();
      gsiLoadPromise = null;
      reject(new Error('Google Sign-In script timed out. Please try again.'));
    }, 8000);

    if (!existing) {
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    } else if (window.google?.accounts?.id) {
      onLoad();
    }
  });

  return gsiLoadPromise;
}

function GoogleLogoSvg() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function GoogleSignInButton({
  clientId,
  enabled = false,
  onCredential,
  onError,
  text = 'continue_with',
  disabled = false
}) {
  const containerRef = useRef(null);
  const credentialHandlerRef = useRef(onCredential);
  const errorHandlerRef = useRef(onError);
  const [scriptFailed, setScriptFailed] = useState(false);

  credentialHandlerRef.current = onCredential;
  errorHandlerRef.current = onError;

  const isActive = Boolean(enabled && clientId);

  useEffect(() => {
    const container = containerRef.current;
    if (!isActive || typeof window === 'undefined' || !container) return undefined;

    let cancelled = false;
    setScriptFailed(false);

    const handleCredential = (cred) => credentialHandlerRef.current?.(cred);
    const handleError = (msg) => errorHandlerRef.current?.(msg);
    activeCredentialCallback = handleCredential;
    activeErrorCallback = handleError;

    loadGoogleIdentityScript()
      .then((google) => {
        if (cancelled || !google?.accounts?.id || !container.isConnected) return;

        const width = Math.min(Math.max(container.offsetWidth || 380, 240), 400);

        if (initializedGoogleClientId !== clientId) {
          google.accounts.id.initialize({
            client_id: clientId,
            callback: async (response) => {
              if (!response?.credential) {
                activeErrorCallback?.('Google Sign-In did not return a credential.');
                return;
              }
              try {
                await activeCredentialCallback?.(response.credential);
              } catch (err) {
                activeErrorCallback?.(err?.message || 'Google Sign-In failed.');
              }
            }
          });
          initializedGoogleClientId = clientId;
        }

        container.innerHTML = '';
        google.accounts.id.renderButton(container, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text,
          shape: 'pill',
          logo_alignment: 'center',
          width
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setScriptFailed(true);
          errorHandlerRef.current?.(err?.message || 'Unable to load Google Sign-In.');
        }
      });

    return () => {
      cancelled = true;
      if (activeCredentialCallback === handleCredential) {
        activeCredentialCallback = null;
      }
      if (activeErrorCallback === handleError) {
        activeErrorCallback = null;
      }
      try {
        // Clear GIS-injected iframe DOM before React unmounts the modal container
        container.innerHTML = '';
      } catch {
        // ignore DOM cleanup errors
      }
    };
  }, [clientId, isActive, text]);

  if (!isActive) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          disabled
          title="Add GOOGLE_CLIENT_ID in server/.env to enable Google Sign-In"
          className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 font-semibold text-xs flex items-center justify-center gap-2.5 cursor-not-allowed opacity-85"
        >
          <GoogleLogoSvg />
          <span>Continue with Google (Client ID Required)</span>
        </button>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1.5 px-1 leading-snug">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span>
            Add <code className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">GOOGLE_CLIENT_ID</code> in <code className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">server/.env</code> (with origin <code className="font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">http://localhost:5173</code>) and restart the server.
          </span>
        </p>
      </div>
    );
  }

  return (
    <div translate="no" className={disabled ? 'opacity-60 pointer-events-none' : ''}>
      <div className="w-full rounded-xl bg-slate-800/40 border border-slate-700/80 hover:border-slate-600 transition-colors px-4 py-3 flex items-center justify-center">
        <div
          ref={containerRef}
          className="w-full flex justify-center min-h-[40px]"
          aria-label="Sign in with Google"
        />
      </div>
      {scriptFailed && (
        <p className="text-[11px] text-amber-300 mt-1.5 text-center">
          Google Sign-In could not load. Please check your network or try email login.
        </p>
      )}
    </div>
  );
}
