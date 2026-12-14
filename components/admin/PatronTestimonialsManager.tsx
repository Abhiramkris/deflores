"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface PatronCard {
  id: string;
  quote: string;
  author: string;
  title?: string;
  image?: string;
  productId?: string;
}

interface Props {
  actorEmail?: string;
  showNotification: (msg: string, err?: boolean) => void;
  onSaved?: () => void;
}

export default function PatronTestimonialsManager({
  actorEmail = "admin@deflores.com",
  showNotification,
  onSaved,
}: Props) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [eyebrow, setEyebrow] = useState("IN THEIR WORDS");
  const [title, setTitle] = useState("What our patrons say.");
  const [isVisible, setIsVisible] = useState(true);
  const [items, setItems] = useState<PatronCard[]>([]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/testimonials");
        const data = await res.json();
        if (ignore) return;
        if (data.success) {
          setEyebrow(data.eyebrow || "IN THEIR WORDS");
          setTitle(data.title || "What our patrons say.");
          setIsVisible(data.is_visible !== false);
          setItems(Array.isArray(data.items) ? data.items : []);
        } else {
          showNotification(data.error || "Failed to load testimonials", true);
        }
      } catch {
        if (!ignore) showNotification("Error loading testimonials", true);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [showNotification]);

  const handleAddCard = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `patron-${Date.now()}`,
        quote: "",
        author: "",
        title: "",
        image: "",
      },
    ]);
  };

  const handleUpdateCard = (idx: number, field: keyof PatronCard, value: string) => {
    setItems((prev) =>
      prev.map((card, i) => (i === idx ? { ...card, [field]: value } : card))
    );
  };

  const handleRemoveCard = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUploadImage = async (idx: number, file: File) => {
    setUploadingIdx(idx);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("sectionKey", "patrons");
      form.append("fieldKey", `card_${idx}`);
      const res = await fetch("/api/admin/cms/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (res.ok && data.success && data.url) {
        handleUpdateCard(idx, "image", data.url);
        showNotification("Patron photo uploaded.");
      } else {
        showNotification(data.error || "Failed to upload photo", true);
      }
    } catch {
      showNotification("Error uploading photo", true);
    } finally {
      setUploadingIdx(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eyebrow,
          title,
          is_visible: isVisible,
          items,
          actorEmail,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showNotification("Patron testimonials published live.");
        onSaved?.();
      } else {
        showNotification(data.error || "Failed to save testimonials", true);
      }
    } catch {
      showNotification("Network error saving testimonials", true);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-zinc-200 rounded-xl p-8 text-center text-xs uppercase tracking-widest text-zinc-500">
        Loading Patron Testimonials...
      </div>
    );
  }

  return (
    <div className="bg-white border border-zinc-200 rounded-xl p-6 md:p-8 flex flex-col gap-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100">
        <div>
          <h3 className="text-lg font-serif text-zinc-950 font-normal">
            Patron Testimonials
          </h3>
          <p className="text-xs text-zinc-500 mt-1">
            Add, edit, or remove the testimonial cards displayed in &ldquo;What our patrons say.&rdquo; on the homepage.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleAddCard}
            className="px-4 py-2 border border-zinc-300 hover:border-zinc-950 text-zinc-800 rounded-lg text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            + Add Card
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 bg-zinc-950 hover:bg-coral text-white rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving ? "Saving..." : "Publish Live"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
            Eyebrow
          </label>
          <input
            type="text"
            value={eyebrow}
            onChange={(e) => setEyebrow(e.target.value)}
            className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:outline-none focus:border-zinc-950"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
            Section Heading
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:outline-none focus:border-zinc-950"
          />
        </div>
        <label className="flex items-center gap-2.5 pb-2 cursor-pointer text-xs font-medium text-zinc-700">
          <input
            type="checkbox"
            checked={isVisible}
            onChange={(e) => setIsVisible(e.target.checked)}
            className="w-4 h-4 accent-zinc-950"
          />
          <span>Display Section on Homepage</span>
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((card, idx) => (
          <div
            key={card.id || idx}
            className="border border-zinc-200 rounded-xl p-4 flex flex-col gap-3 bg-zinc-50/50"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                Testimonial Card #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() => handleRemoveCard(idx)}
                className="text-[10px] font-semibold uppercase tracking-wider text-red-600 hover:underline cursor-pointer"
              >
                Remove
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-zinc-500 mb-1">
                  Patron Name
                </label>
                <input
                  type="text"
                  value={card.author}
                  onChange={(e) => handleUpdateCard(idx, "author", e.target.value)}
                  placeholder="e.g. Meera Nair"
                  className="w-full bg-white border border-zinc-300 rounded-lg px-3 py-2 text-xs text-zinc-900"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-zinc-500 mb-1">
                  Attire / Creation
                </label>
                <input
                  type="text"
                  value={card.title || ""}
                  onChange={(e) => handleUpdateCard(idx, "title", e.target.value)}
                  placeholder="e.g. Ivory Bridal Gown"
                  className="w-full bg-white border border-zinc-300 rounded-lg px-3 py-2 text-xs text-zinc-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-zinc-500 mb-1">
                Testimonial Quote
              </label>
              <textarea
                rows={3}
                value={card.quote}
                onChange={(e) => handleUpdateCard(idx, "quote", e.target.value)}
                placeholder="Write the patron's review..."
                className="w-full bg-white border border-zinc-300 rounded-lg px-3 py-2 text-xs text-zinc-900 resize-none"
              />
            </div>

            <div className="flex items-center gap-3">
              {card.image && (
                <div className="relative w-12 h-14 shrink-0 border border-zinc-200 overflow-hidden bg-white">
                  <Image
                    src={card.image}
                    alt={card.author || "Patron"}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              )}
              <div className="flex-1 flex flex-col gap-1">
                <input
                  type="text"
                  value={card.image || ""}
                  onChange={(e) => handleUpdateCard(idx, "image", e.target.value)}
                  placeholder="Image URL (/uploads/... or https://...)"
                  className="w-full bg-white border border-zinc-300 rounded-lg px-3 py-1.5 text-xs text-zinc-900"
                />
                <label className="inline-block text-[10px] uppercase tracking-wider font-semibold text-coral hover:underline cursor-pointer">
                  {uploadingIdx === idx ? "Uploading..." : "Upload Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadImage(idx, f);
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
