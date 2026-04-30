import React, { useState } from 'react';
import { signInWithGoogle } from '../lib/firebase';
import { LogIn } from 'lucide-react';

export default function AuthScreen() {
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-background p-6">
      <div className="w-full max-w-sm text-center mb-12">
        <h1 className="font-serif text-5xl font-light text-primary tracking-tighter mb-2">SyncSpace</h1>
        <p className="text-text-muted text-lg">A shared calendar for the two of you</p>
      </div>

      <div className="w-full max-w-sm space-y-4">
        <button 
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full bg-surface border-2 border-gray-100 p-4 rounded-3xl flex items-center justify-center gap-4 text-text-main font-semibold shadow-sm hover:shadow-md hover:bg-gray-50 transition-all active:scale-[0.98] disabled:opacity-50"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" className="shrink-0">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          {loading ? 'Entering...' : 'Continue with Google'}
        </button>

        <div className="flex items-center gap-4 py-2">
          <div className="flex-1 h-px bg-gray-100" />
          <span className="text-xs font-bold text-text-muted uppercase tracking-widest">or</span>
          <div className="flex-1 h-px bg-gray-100" />
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-4">Email</label>
            <input 
              type="email" 
              placeholder="you@example.com"
              className="w-full bg-surface border-2 border-gray-100 p-4 rounded-3xl outline-none focus:border-accent transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-4">Password</label>
            <input 
              type="password" 
              placeholder="••••••••"
              className="w-full bg-surface border-2 border-gray-100 p-4 rounded-3xl outline-none focus:border-accent transition-colors"
            />
          </div>
          <button className="w-full bg-primary text-white p-4 rounded-3xl font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-[0.98] transition-all">
            Sign In
          </button>
        </div>

        <button className="w-full text-accent font-semibold text-sm pt-4 hover:underline">
          Create an account →
        </button>
      </div>

      <p className="mt-auto text-[10px] text-text-muted uppercase tracking-[0.2em] font-medium opacity-50">
        Secured by Google Cloud
      </p>
    </div>
  );
}
