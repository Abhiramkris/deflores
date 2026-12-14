"use client";

import { useEffect, useRef, useState } from "react";
import { apiUrl } from "../lib/api";

interface RampVideoProps {
  url?: string;
  eyebrow?: string;
  title?: string;
  is_visible?: boolean;
}

const FALLBACK_VIDEO_TWO = "/ramp_video_2.mp4";

export default function RampVideoTwo({
  url = FALLBACK_VIDEO_TWO,
  eyebrow = "SECOND LOOK",
  title = "The runway, again.",
  is_visible = true,
}: RampVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [videoSrc, setVideoSrc] = useState(url || FALLBACK_VIDEO_TWO);
  const [sectionEyebrow, setSectionEyebrow] = useState(eyebrow);
  const [sectionTitle, setSectionTitle] = useState(title);
  const [visible, setVisible] = useState(is_visible);

  useEffect(() => {
    const fetchLiveVideo = async () => {
      try {
        const res = await fetch(apiUrl("/api/admin/videos"));
        const data = await res.json();
        const v2 = data?.videos?.video_2;
        if (data?.success && v2) {
          if (v2.url) setVideoSrc(v2.url);
          if (v2.eyebrow) setSectionEyebrow(v2.eyebrow);
          if (v2.title) setSectionTitle(v2.title);
          if (typeof v2.is_visible === "boolean") setVisible(v2.is_visible);
        }
      } catch {
      }
    };

    fetchLiveVideo();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.load();
    video.play().catch(() => {});

    if (videoSrc !== FALLBACK_VIDEO_TWO) {
      const checkTimer = setTimeout(() => {
        if (video.readyState < 2) {
          setVideoSrc(FALLBACK_VIDEO_TWO);
        }
      }, 3500);
      return () => clearTimeout(checkTimer);
    }
  }, [videoSrc]);

  const handleVideoError = () => {
    if (videoSrc !== FALLBACK_VIDEO_TWO) {
      setVideoSrc(FALLBACK_VIDEO_TWO);
    }
  };

  const toggleSound = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextState = !video.muted;
    video.muted = nextState;
    setIsMuted(nextState);
    if (video.paused) {
      video.play().catch(() => {});
    }
  };

  if (visible === false) return null;

  return (
    <section
      aria-labelledby="ramp-two-heading"
      className="w-full py-12 sm:py-16 min-[900px]:py-24 border-t border-line"
    >
      <div className="max-w-[1280px] mx-auto px-6 min-[900px]:px-12 mb-8 text-center flex flex-col items-center gap-3">
        <span className="text-[11px] uppercase tracking-[0.18em] font-medium text-grey">
          {sectionEyebrow}
        </span>
        <h2
          id="ramp-two-heading"
          className="text-[clamp(28px,4vw,48px)] font-serif font-normal text-ink"
        >
          {sectionTitle}
        </h2>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 min-[900px]:px-12 flex justify-center">
        <div
          onClick={() => toggleSound()}
          className="w-full max-w-[420px] aspect-[9/16] relative overflow-hidden bg-ink/5 border border-line cursor-pointer group"
        >
          <video
            ref={videoRef}
            src={videoSrc}
            autoPlay
            loop
            playsInline
            muted={isMuted}
            preload="auto"
            onError={handleVideoError}
            onCanPlay={() => {
              videoRef.current?.play().catch(() => {});
            }}
            className="w-full h-full object-cover"
          />

          <button
            type="button"
            onClick={toggleSound}
            aria-label={isMuted ? "Unmute video" : "Mute video"}
            className="absolute bottom-4 right-4 z-10 p-2.5 bg-paper/85 backdrop-blur-sm text-ink border border-line hover:bg-paper transition-colors duration-200"
          >
            {isMuted ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fillOpacity="0.2" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fillOpacity="0.2" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
