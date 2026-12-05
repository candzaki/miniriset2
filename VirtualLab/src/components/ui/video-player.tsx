"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface VideoChapterPoint {
  t: number;
  label: string;
}

export interface CustomVideoPlayerProps {
  /** Ref forwarded to the underlying <video> element for external chapter seeking. */
  videoRef: React.RefObject<HTMLVideoElement | null>;
  /** Video ID attribute (e.g. "explainer-video"). */
  id?: string;
  src: string;
  poster?: string;
  noSupportText?: string;
  chapters?: VideoChapterPoint[];
  onTimeUpdate?: (currentTime: number) => void;
  onError?: () => void;
  className?: string;
}

const formatSec = (sec: number) => {
  const safe = Number.isFinite(sec) && sec >= 0 ? sec : 0;
  return (
    String(Math.floor(safe / 60)).padStart(2, "0") +
    ":" +
    String(Math.floor(safe % 60)).padStart(2, "0")
  );
};

const SPEEDS = [0.75, 1, 1.25, 1.5] as const;

/**
 * CustomVideoPlayer (21st.dev @chetanverma16/components/video-player)
 * Interactive Framer Motion video player with custom timeline scrubber,
 * chapter tick markers, playback speed pill switcher, volume/mute control,
 * and fullscreen trigger while preserving native <video> accessibility.
 */
export function CustomVideoPlayer({
  videoRef,
  id = "explainer-video",
  src,
  poster,
  noSupportText = "Browser does not support HTML5 video.",
  chapters = [],
  onTimeUpdate,
  onError,
  className,
}: CustomVideoPlayerProps) {
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = React.useState(false);
  const [curTime, setCurTime] = React.useState(0);
  const [duration, setDuration] = React.useState(142);
  const [muted, setMuted] = React.useState(false);
  const [rate, setRate] = React.useState<number>(1);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      v.pause();
    }
  };

  const handleScrub = (nextSec: number) => {
    const v = videoRef.current;
    setCurTime(nextSec);
    onTimeUpdate?.(nextSec);
    if (!v) return;
    try {
      v.currentTime = nextSec;
    } catch {
      /* ignore before metadata */
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const cycleSpeed = () => {
    const v = videoRef.current;
    const idx = SPEEDS.indexOf(rate as (typeof SPEEDS)[number]);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setRate(next);
    if (v) v.playbackRate = next;
  };

  const toggleFullscreen = () => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  const pct = duration > 0 ? Math.min(100, (curTime / duration) * 100) : 0;

  return (
    <div ref={wrapRef} className={cn("ui21-vplayer-shell", className)}>
      <div className="ui21-vplayer-stage">
        <video
          ref={videoRef}
          id={id}
          controls
          playsInline
          preload="metadata"
          poster={poster}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onLoadedMetadata={(e) => {
            if (e.currentTarget.duration && Number.isFinite(e.currentTarget.duration)) {
              setDuration(e.currentTarget.duration);
            }
          }}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            setCurTime(t);
            onTimeUpdate?.(t);
          }}
          onError={() => onError?.()}
        >
          <source src={src} type="video/mp4" />
          <span>{noSupportText}</span>
        </video>

        {/* Floating Center Play Badge when paused — wrapped in grid overlay so Motion scale never shifts center */}
        {!playing && (
          <div className="ui21-vplayer-overlay print:hidden">
            <motion.button
              type="button"
              className="ui21-vplayer-bigplay"
              onClick={togglePlay}
              initial={reduce ? false : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={reduce ? undefined : { scale: 1.06 }}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              aria-label="Putar video penjelasan"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5-11-6.5Z" />
              </svg>
              <span>PUTAR VIDEO</span>
            </motion.button>
          </div>
        )}
      </div>

      {/* @chetanverma16 Custom Interactive Control Deck */}
      <div className="ui21-vplayer-bar print:hidden">
        <button
          type="button"
          className="ui21-vp-btn"
          onClick={togglePlay}
          aria-label={playing ? "Jeda video" : "Putar video"}
        >
          {playing ? "JEDA" : "PUTAR"}
        </button>

        <div className="ui21-vp-scrub-wrap">
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.round(duration))}
            step={0.5}
            value={curTime}
            onChange={(e) => handleScrub(Number(e.target.value))}
            aria-label="Garis waktu video"
            className="ui21-vp-range"
          />
          <div className="ui21-vp-progress-fill" style={{ width: `${pct}%` }} aria-hidden="true" />
          <div className="ui21-vp-chapter-ticks" aria-hidden="true">
            {chapters.map((ch) => {
              const leftPct = duration > 0 ? Math.min(98, (ch.t / duration) * 100) : 0;
              return (
                <span
                  key={ch.t}
                  className="ui21-vp-tick"
                  style={{ left: `${leftPct}%` }}
                  title={`${formatSec(ch.t)} · ${ch.label}`}
                />
              );
            })}
          </div>
        </div>

        <span className="ui21-vp-time mono">
          {formatSec(curTime)} / {formatSec(duration)}
        </span>

        <button
          type="button"
          className="ui21-vp-btn mono"
          onClick={cycleSpeed}
          aria-label={`Kecepatan putar ${rate}x`}
          title="Ubah kecepatan video"
        >
          {rate}x
        </button>

        <button
          type="button"
          className="ui21-vp-btn"
          onClick={toggleMute}
          aria-label={muted ? "Suarakan video" : "Bisukan video"}
        >
          {muted ? "MUTE" : "AUDIO"}
        </button>

        <button
          type="button"
          className="ui21-vp-btn"
          onClick={toggleFullscreen}
          aria-label="Layar penuh"
          title="Layar penuh"
        >
          PENUH
        </button>
      </div>
    </div>
  );
}
