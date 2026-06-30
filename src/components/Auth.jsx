import React, { useState } from "react";
import { Link } from "react-router";
import { Mail, Lock, Loader2, Eye, EyeOff, CheckCircle2 } from "lucide-react";

export default function Auth({ mode, onAuthSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      onAuthSuccess(email);
    }, 1500);
  };

  return (
    <div id="auth-container" className="min-h-screen flex items-center justify-center bg-[#050816] p-4 relative overflow-hidden">
      {/* Decorative ambient background glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-950/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-violet-950/20 blur-[120px] pointer-events-none" />

      <div 
        id="auth-card" 
        className="w-full max-w-md bg-white/[0.03] border border-white/[0.08] backdrop-blur-xl p-8 rounded-2xl shadow-2xl relative z-10"
      >
        {/* App Logo Indicator */}
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.15)]">
            <CheckCircle2 className="w-6 h-6 text-[#050816] stroke-[2.5]" />
          </div>
        </div>

        {/* Heading Details */}
        <div className="text-center mb-8">
          <h2 id="auth-title" className="text-2xl font-semibold tracking-tight text-white font-display">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h2>
          <p id="auth-subtitle" className="text-sm text-gray-400 mt-2">
            {mode === "signin" 
              ? "Sign in to continue to your tasks" 
              : "Sign up to start organizing your tasks"
            }
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div id="auth-error" className="mb-4 p-3 bg-red-400/10 border border-red-500/20 text-red-400 text-xs rounded-lg text-center font-medium">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label id="label-email" className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">Email Address</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                id="input-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={loading}
                className="w-full pl-10 pr-4 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition-all disabled:opacity-50"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label id="label-password" className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">Password</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="input-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
                className="w-full pl-10 pr-10 py-2.5 bg-white/[0.02] border border-white/[0.08] rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/20 transition-all disabled:opacity-50"
                required
              />
              <button
                id="btn-toggle-password"
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-white hover:bg-neutral-200 text-[#050816] font-semibold rounded-xl text-sm tracking-wide transition-all duration-200 outline-none flex items-center justify-center cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed mt-6 shadow-[0_4px_20px_rgba(255,255,255,0.08)]"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#050816]" />
            ) : (
              mode === "signin" ? "Sign In" : "Create Account"
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center mt-6 pt-6 border-t border-white/[0.05]">
          <p id="auth-footer-text" className="text-xs text-gray-400">
            {mode === "signin" ? (
              <>
                Don&apos;t have an account?{" "}
                <Link id="link-to-register" to="/register" className="text-white hover:underline font-semibold ml-1 transition-all">
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <Link id="link-to-login" to="/login" className="text-white hover:underline font-semibold ml-1 transition-all">
                  Sign In
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
