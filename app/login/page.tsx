'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import FlowlyMark from '@/components/FlowlyMark';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // TODO: Implement actual authentication
    // For now, just redirect to overview
    setTimeout(() => {
      setIsLoading(false);
      router.push('/');
    }, 500);
  };

  return (
    <div className="min-h-screen bg-accent-50 flex">
      {/* Left side - Desktop only */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-12 relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-[0.02]">
          <div className="absolute inset-0" style={{
            backgroundImage: `linear-gradient(to right, #000 1px, transparent 1px),
                              linear-gradient(to bottom, #000 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }}></div>
        </div>
        
        {/* Subtle vertical divider */}
        <div className="absolute right-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-accent-200 to-transparent"></div>
        
        <div className="max-w-md relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <FlowlyMark size={48} className="text-primary-500" />
            <h1 className="text-5xl font-extrabold text-accent-900 tracking-tight">Flowly</h1>
          </div>
          <p className="text-xl text-accent-500 leading-relaxed">Track your money, effortlessly</p>
          <div className="h-1 w-24 bg-gradient-to-r from-primary-400 to-primary-300 rounded-full mt-6"></div>
        </div>
      </div>

      {/* Right side - Auth card */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="card opacity-0 translate-y-3 animate-[fadeInUp_0.4s_ease-out_0.1s_forwards]">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-accent-900 mb-2">Sign in</h2>
              <div className="h-0.5 w-16 bg-primary-400 rounded-full"></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 animate-scale-in">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-accent-700 mb-2">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="input-field w-full transition-all duration-200"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-accent-700 mb-2">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="input-field w-full transition-all duration-200"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>

              <div className="flex items-center justify-end text-sm">
                <Link
                  href="/forgot-password"
                  className="text-primary-600 hover:text-primary-700 font-medium transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`btn-primary w-full py-3 font-semibold transition-all duration-200 ${
                    isLoading 
                      ? 'opacity-75 cursor-not-allowed' 
                      : 'hover:shadow-soft-lg hover:scale-[1.01] active:scale-[0.99]'
                  }`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Signing in...
                    </span>
                  ) : (
                    'Sign in'
                  )}
                </button>
                
                <p className="text-xs text-accent-400 text-center mt-4">
                  Your data is private and never shared
                </p>
              </div>
            </form>

            <div className="mt-8 pt-6 border-t border-accent-200 text-center">
              <p className="text-sm text-accent-500">
                Don't have an account?{' '}
                <Link
                  href="/signup"
                  className="text-primary-600 hover:text-primary-700 font-medium transition-colors"
                >
                  Create account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
