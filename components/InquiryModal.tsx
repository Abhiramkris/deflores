"use client";

import { useState } from "react";
import { submitContactInquiry } from "../lib/api";

interface InquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSubject?: string;
  defaultMessage?: string;
}

export default function InquiryModal({
  isOpen,
  onClose,
  defaultSubject = "Bespoke Couture Inquiry",
  defaultMessage = "",
}: InquiryModalProps) {
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState(defaultMessage);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const result = await submitContactInquiry({
      sender_name: senderName.trim(),
      sender_email: senderEmail.trim(),
      phone_number: phoneNumber.trim(),
      subject: subject.trim() || defaultSubject,
      message: message.trim(),
    });

    setSubmitting(false);

    if (result.ok) {
      setStatus({
        type: "success",
        text: "Inquiry sent successfully! Our Cochin studio team will contact you shortly.",
      });
      setSenderName("");
      setSenderEmail("");
      setPhoneNumber("");
      setMessage("");
    } else {
      setStatus({
        type: "error",
        text: result.error || "Failed to submit inquiry. Please try again.",
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-paper border border-line max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] font-semibold text-coral block">
              DE FLORES ATELIER CONCIERGE
            </span>
            <h3 className="font-serif text-2xl font-normal text-ink mt-1">
              Request Callback & Consultation
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry modal"
            className="text-grey hover:text-ink text-xl leading-none px-2 py-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {status && (
          <div
            className={`p-3.5 text-xs tracking-wide border ${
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
              placeholder="YOUR FULL NAME *"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="border border-line text-xs px-3.5 py-3 tracking-wider text-ink placeholder:text-grey/60 focus:outline-none focus:border-ink bg-white"
            />
            <input
              type="tel"
              required
              placeholder="PHONE NUMBER *"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="border border-line text-xs px-3.5 py-3 tracking-wider text-ink placeholder:text-grey/60 focus:outline-none focus:border-ink bg-white"
            />
          </div>

          <input
            type="email"
            required
            placeholder="EMAIL ADDRESS *"
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
            className="w-full border border-line text-xs px-3.5 py-3 tracking-wider text-ink placeholder:text-grey/60 focus:outline-none focus:border-ink bg-white"
          />

          <input
            type="text"
            required
            placeholder="SUBJECT *"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full border border-line text-xs px-3.5 py-3 tracking-wider text-ink placeholder:text-grey/60 focus:outline-none focus:border-ink bg-white"
          />

          <textarea
            required
            rows={4}
            placeholder="TELL US YOUR PREFERRED DATE, SIZING OR CUSTOMIZATION DETAILS *"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full border border-line text-xs px-3.5 py-3 tracking-wider text-ink placeholder:text-grey/60 focus:outline-none focus:border-ink bg-white resize-none"
          />

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="border border-line hover:border-ink text-grey hover:text-ink text-[11px] uppercase tracking-[0.18em] px-5 py-3 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-ink hover:bg-coral text-white text-[11px] uppercase tracking-[0.18em] font-medium px-6 py-3 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Sending..." : "Submit Inquiry →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
