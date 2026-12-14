"use client";

import { useState } from "react";
import Link from "next/link";
import Nav from "../../components/Nav";
import Footer from "../../components/Footer";
import { apiUrl } from "../../lib/api";

export default function KidsWearPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatus(null);

    try {
      const deviceId =
        typeof window !== "undefined" ? localStorage.getItem("df_device_id") || undefined : undefined;
      const res = await fetch(apiUrl("/api/newsletter/subscribe"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          deviceId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setStatus({
          type: "success",
          text: "You're on the priority list! We'll notify you before anyone else when Kids Wear launches.",
        });
        setEmail("");
      } else {
        setStatus({
          type: "error",
          text: data.error || "Could not add your email right now. Please try again.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        text: "Network error occurred. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between selection:bg-blush selection:text-ink">
      <Nav />

      <main className="w-full py-16 sm:py-24 md:py-32">
        <div className="max-w-[760px] mx-auto px-6 text-center space-y-8">
          <div className="inline-flex items-center gap-2 border border-coral/40 bg-coral/10 px-4 py-1.5">
            <span className="w-1.5 h-1.5 bg-coral" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-coral">
              New · Launching Soon
            </span>
          </div>

          <h1 className="font-serif text-[clamp(34px,5.5vw,60px)] font-normal leading-[1.08] tracking-wide text-ink uppercase">
            De Flores Kids Wear
          </h1>

          <div className="w-16 h-[1px] bg-line mx-auto" />

          <p className="text-[15px] sm:text-[17px] text-ink/85 leading-[1.8] font-light max-w-[56ch] mx-auto">
            De Flores is getting ready to launch our bespoke Kids Wear collection — and we are just as excited as you are. We can&apos;t wait to roll it out to you before anyone else.
          </p>

          <p className="text-[13px] sm:text-[14px] text-grey leading-relaxed font-light max-w-[52ch] mx-auto">
            Leave your email below to join our priority launch list for first-look previews, early studio bookings, and launch day access.
          </p>

          <form
            onSubmit={handleSubmit}
            className="max-w-[480px] mx-auto pt-2 flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address..."
              className="flex-1 bg-white border border-line px-4 py-3.5 text-xs tracking-wider text-ink placeholder:text-grey focus:outline-none focus:border-ink rounded-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-coral text-white hover:bg-ink transition-colors duration-200 px-7 py-3.5 text-[11px] uppercase tracking-[0.2em] font-medium whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {submitting ? "Joining..." : "Notify Me First"}
            </button>
          </form>

          {status && (
            <div
              className={`max-w-[480px] mx-auto px-4 py-3 border text-xs tracking-wide ${
                status.type === "success"
                  ? "bg-white border-emerald-300 text-emerald-800"
                  : "bg-white border-red-300 text-red-700"
              }`}
            >
              {status.text}
            </div>
          )}

          <div className="pt-6">
            <Link
              href="/explore/"
              className="text-[11px] uppercase tracking-[0.2em] font-medium text-grey hover:text-ink transition-colors underline"
            >
              Explore Current Couture Archive →
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
