"use client";

import { useState } from "react";
import Link from "next/link";
import Nav from "../../components/Nav";
import Footer from "../../components/Footer";
import { submitContactInquiry } from "../../lib/api";

export default function ContactPage() {
  const mapAddressQuery =
    "de flores Haute Couture, AVRA 38, AVRA line, Near Airport Road, Athani, Cochin Pin 683585";
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    mapAddressQuery
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("Studio Consultation Inquiry");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !message) return;

    setSubmitting(true);
    setStatus(null);

    const result = await submitContactInquiry({
      sender_name: name.trim(),
      sender_email: email.trim(),
      phone_number: phone.trim(),
      subject: subject.trim() || "Studio Consultation Inquiry",
      message: message.trim(),
    });

    setSubmitting(false);

    if (result.ok) {
      setStatus({
        type: "success",
        text: "Message sent successfully! Our Cochin studio will reach out to confirm your consultation.",
      });
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } else {
      setStatus({
        type: "error",
        text: result.error || "Failed to submit form. Please try again.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between">
      <Nav />
      <main className="w-full py-12 sm:py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-12 space-y-12">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-grey">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-ink font-semibold">Contact & Appointments</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 md:gap-16 items-start">
            <div className="lg:col-span-5 space-y-10 text-left">
              <div className="space-y-4">
                <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-coral block">
                  COCHIN ATELIER · APPOINTMENTS
                </span>
                <h1 className="font-serif text-[clamp(32px,4.5vw,48px)] font-normal leading-tight text-ink">
                  Connect With Us
                </h1>
                <div className="w-16 h-[1px] bg-line" />
              </div>

              <div className="space-y-2.5">
                <h2 className="font-serif text-sm font-normal tracking-wider text-ink uppercase">
                  Atelier Location
                </h2>
                <p className="text-xs sm:text-sm text-grey leading-relaxed font-light max-w-sm">
                  De Flores Haute Couture,<br />
                  AVRA 38, AVRA Line,<br />
                  Near Airport Road, Athani,<br />
                  Cochin, Kerala, Pin 683585
                </p>
              </div>

              <div className="space-y-2.5">
                <h2 className="font-serif text-sm font-normal tracking-wider text-ink uppercase">
                  Inquiries & Appointments
                </h2>
                <div className="flex flex-col gap-1 text-xs sm:text-sm text-ink font-medium tracking-wider">
                  <a href="tel:+918848200541" className="hover:text-coral transition-colors">
                    +91 8848 200 541
                  </a>
                  <a href="tel:+918714274890" className="hover:text-coral transition-colors">
                    +91 8714 274 890
                  </a>
                </div>
              </div>

              <div className="space-y-2 text-left">
                <h2 className="font-serif text-sm font-normal tracking-wider text-ink uppercase">
                  Atelier Hours
                </h2>
                <p className="text-[11px] font-medium text-grey tracking-wider">
                  MONDAY – SATURDAY: 10:00 AM – 7:00 PM
                </p>
              </div>

              <div className="border-t border-line pt-8 space-y-6">
                <h2 className="font-serif text-sm font-normal tracking-wider text-ink uppercase">
                  Book a Studio or Virtual Consultation
                </h2>

                {status && (
                  <div
                    className={`p-4 text-xs tracking-wider border ${
                      status.type === "success"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                        : "bg-red-50 border-red-200 text-red-900"
                    }`}
                  >
                    {status.text}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      placeholder="YOUR NAME *"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="border border-line text-xs px-4 py-3 tracking-wider text-ink placeholder:text-grey/60 focus:outline-none focus:border-ink bg-white"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="PHONE NUMBER *"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="border border-line text-xs px-4 py-3 tracking-wider text-ink placeholder:text-grey/60 focus:outline-none focus:border-ink bg-white"
                    />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="YOUR EMAIL *"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-line text-xs px-4 py-3 tracking-wider text-ink placeholder:text-grey/60 focus:outline-none focus:border-ink bg-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="SUBJECT *"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full border border-line text-xs px-4 py-3 tracking-wider text-ink placeholder:text-grey/60 focus:outline-none focus:border-ink bg-white"
                  />
                  <textarea
                    required
                    rows={4}
                    placeholder="TELL US YOUR OCCASION, PREFERRED DATES & SILHOUETTE *"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full border border-line text-xs px-4 py-3 tracking-wider text-ink placeholder:text-grey/60 focus:outline-none focus:border-ink bg-white resize-none"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-ink text-white text-[11px] font-medium tracking-[0.2em] uppercase py-3.5 hover:bg-coral transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "Sending Inquiry..." : "Request Consultation →"}
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="w-full aspect-video md:aspect-[4/3] overflow-hidden border border-line bg-phBg relative">
                <iframe
                  src={embedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={true}
                  loading="lazy"
                  title="De Flores Haute Couture Map Location"
                />
              </div>

              <p className="text-[10px] text-grey uppercase tracking-widest text-left font-medium">
                Located near Airport Road, Athani, Cochin. Private parking available on premise.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
