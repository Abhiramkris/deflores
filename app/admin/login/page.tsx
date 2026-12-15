"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type AuthMode = "login" | "forgot" | "reset";

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get("resetToken");
    const emailParam = params.get("email");
    if (tokenParam) {
      queueMicrotask(() => {
        setResetToken(tokenParam);
        if (emailParam) setEmail(emailParam);
        setMode("reset");
      });
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setInfoMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/admin/dashboard");
        }, 1000);
      } else {
        setErrorMsg(data.error || "Invalid email or password.");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setInfoMsg("");

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", email }),
      });
      const data = await res.json();

      if (res.ok) {
        setInfoMsg(
          data.message ||
            "If an authorized admin account exists for that email, a reset link has been sent."
        );
      } else {
        setErrorMsg(data.error || "Failed to send password reset email.");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "confirm",
          email,
          token: resetToken,
          newPassword: password,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setInfoMsg(data.message || "Password updated. You can now sign in.");
        setPassword("");
        setConfirmPassword("");
        setResetToken("");
        setMode("login");
        if (typeof window !== "undefined") {
          window.history.replaceState({}, "", "/admin/login");
        }
      } else {
        setErrorMsg(data.error || "Reset link is invalid or expired.");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-white/70 backdrop-blur-xs flex items-center justify-center py-24 px-6">
      <div className="w-full max-w-md bg-white border border-zinc-200 p-8 md:p-12 shadow-2xl relative text-center">
        <Link
          href="/"
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-950 transition-colors"
          aria-label="Back to home"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Link>

        <div className="space-y-3 mb-8">
          <span className="font-sans text-[10px] font-bold tracking-[0.25em] uppercase text-zinc-400 block">
            De Flores · System Access
          </span>
          <h1 className="font-serif text-3xl font-light tracking-wide text-zinc-950">
            {mode === "login"
              ? "Admin Portal"
              : mode === "forgot"
              ? "Reset Password"
              : "Set New Password"}
          </h1>
          <div className="w-12 h-[1px] bg-zinc-300 mx-auto" />
        </div>

        {errorMsg && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium tracking-wide">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium tracking-wide">
            {infoMsg}
          </div>
        )}

        {success ? (
          <div className="py-8 space-y-4 text-center">
            <div className="text-emerald-600 font-semibold text-xs tracking-wider animate-pulse uppercase">
              Access Approved. Entering Workspace...
            </div>
          </div>
        ) : mode === "login" ? (
          <form onSubmit={handleLogin} className="space-y-5 text-left">
            <div className="space-y-2">
              <label className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase block">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="info@deflorescouture.com"
                className="w-full border border-zinc-200 text-xs px-4 py-3 tracking-wider text-zinc-950 placeholder:text-zinc-300 focus:outline-none focus:border-zinc-500 rounded-none bg-transparent"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setErrorMsg("");
                    setInfoMsg("");
                  }}
                  className="text-[10px] tracking-wider uppercase text-coral hover:underline cursor-pointer"
                >
                  Forgot / Set Password?
                </button>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-zinc-200 text-xs px-4 py-3 tracking-wider text-zinc-950 placeholder:text-zinc-300 focus:outline-none focus:border-zinc-500 rounded-none bg-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-zinc-950 hover:bg-coral text-white font-sans text-xs uppercase tracking-[0.2em] font-semibold py-4 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>
        ) : mode === "forgot" ? (
          <form onSubmit={handleRequestReset} className="space-y-5 text-left">
            <p className="text-xs text-zinc-500 leading-relaxed">
              Enter your authorized admin email address. We will send a 15-minute password reset link via Resend.
            </p>
            <div className="space-y-2">
              <label className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase block">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="info@deflorescouture.com"
                className="w-full border border-zinc-200 text-xs px-4 py-3 tracking-wider text-zinc-950 placeholder:text-zinc-300 focus:outline-none focus:border-zinc-500 rounded-none bg-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-zinc-950 hover:bg-coral text-white font-sans text-xs uppercase tracking-[0.2em] font-semibold py-4 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Sending Reset Link..." : "Send Reset Link"}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg("");
                setInfoMsg("");
              }}
              className="w-full text-[10px] text-zinc-500 hover:text-zinc-950 uppercase tracking-widest underline pt-1 cursor-pointer"
            >
              Back to Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleConfirmReset} className="space-y-5 text-left">
            <div className="space-y-2">
              <label className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase block">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-zinc-200 text-xs px-4 py-3 tracking-wider text-zinc-950 focus:outline-none focus:border-zinc-500 rounded-none bg-transparent"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase block">
                New Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-zinc-200 text-xs px-4 py-3 tracking-wider text-zinc-950 focus:outline-none focus:border-zinc-500 rounded-none bg-transparent"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase block">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-zinc-200 text-xs px-4 py-3 tracking-wider text-zinc-950 focus:outline-none focus:border-zinc-500 rounded-none bg-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-zinc-950 hover:bg-coral text-white font-sans text-xs uppercase tracking-[0.2em] font-semibold py-4 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Updating Password..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
