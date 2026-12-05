import { useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Molecule3D } from "@/components/Molecule3D";
import { CustomVideoPlayer } from "@/components/ui/video-player";
import { SlideUpText } from "@/components/ui/slide-up-text";
import { CONTENT } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const formatTime = (sec: number) =>
  String(Math.floor(sec / 60)).padStart(2, "0") +
  ":" +
  String(Math.floor(sec % 60)).padStart(2, "0");

export function VideoSection() {
  const { t, tl, fill, lang } = useI18n();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [curTime, setCurTime] = useState(0);
  const [vidError, setVidError] = useState(false);

  const seekTo = (at: number) => {
    const video = videoRef.current;
    if (!video) return;
    setCurTime(at);
    const go = () => {
      try {
        video.currentTime = at;
      } catch {
        /* browser ignores before media ready */
      }
      const playing = video.play();
      if (playing && playing.catch) playing.catch(() => {});
    };
    if (video.readyState >= 1) go();
    else video.addEventListener("loadedmetadata", go, { once: true });
  };

  const activeChapterIdx = CONTENT.videoKeyPoints.reduce(
    (acc, kp, idx) => (curTime >= kp.t ? idx : acc),
    0,
  );

  return (
    <>
      <div className="section-head">
        <div className="section-head-top">
          <span className="eyebrow">{t("eyebrow.video")}</span>
          <span className="section-meta-badge">MP4 + WEBGL2 3D</span>
        </div>
        <h2 className="section-title">
          <SlideUpText text={t("vid.title")} />
        </h2>
        <p className="section-lead">{t("vid.lead")}</p>
      </div>

      <div className="video-grid">
        <div className="video-main panel">
          <div className="video-panel-head">
            <span className="ledger-index">01 · VIDEO PENJELASAN HD · 6 BAB LENGKAP</span>
            <span className="video-time-badge mono">{formatTime(curTime)} / 02:22</span>
          </div>
          <div className="video-frame">
            <CustomVideoPlayer
              videoRef={videoRef}
              id="explainer-video"
              src="assets/video/explainer.mp4"
              poster="assets/video/poster.jpg"
              noSupportText={t("vid.noSupport")}
              chapters={CONTENT.videoKeyPoints.map((kp) => ({
                t: kp.t,
                label: tl(kp.label),
              }))}
              onTimeUpdate={(sec) => setCurTime(sec)}
              onError={() => setVidError(true)}
            />
          </div>
          {vidError ? (
            <p className="video-error-msg" role="alert">
              {lang === "id"
                ? "Berkas video lokal tidak dapat dimuat. Pastikan server menyajikan public/assets/video/explainer.mp4."
                : "Local video file could not be loaded. Ensure the server serves public/assets/video/explainer.mp4."}
            </p>
          ) : (
            <p className="video-caption">{t("vid.caption")}</p>
          )}
        </div>

        <div className="molecule-card panel">
          <div className="video-panel-head">
            <span className="ledger-index">02 · GEOMETRI 3D</span>
            <span className="video-time-badge mono">CID 6453902</span>
          </div>
          <h4>{t("vid.molTitle")}</h4>
          <Molecule3D id="molecule3d" width="420" height="300" />
          <div className="cpk-legend" aria-label={lang === "id" ? "Legenda atom CPK" : "CPK atom legend"}>
            <span className="cpk-item">
              <i className="cpk-dot cpk-c" aria-hidden="true" />
              <span>C (16)</span>
            </span>
            <span className="cpk-item">
              <i className="cpk-dot cpk-h" aria-hidden="true" />
              <span>H (12)</span>
            </span>
            <span className="cpk-item">
              <i className="cpk-dot cpk-o" aria-hidden="true" />
              <span>O (5)</span>
            </span>
            <span className="cpk-item">
              <span>284.26 g/mol</span>
            </span>
          </div>
          <p className="molecule-hint">{t("vid.molHint")}</p>
        </div>
      </div>

      {/* 21st.dev Synchronized Video Chapter Rail */}
      <div className="keypoints-panel panel">
        <div className="keypoints-head">
          <div>
            <span className="ledger-index">03 · INDEKS BAB VIDEO</span>
            <h3>{t("vid.keyPointsTitle")}</h3>
          </div>
          <p>{t("vid.keyPointsHint")}</p>
        </div>
        <ol id="video-keypoints" className="keypoints-list">
          {CONTENT.videoKeyPoints.map((kp, idx) => {
            const isCurrent = activeChapterIdx === idx;
            return (
              <li key={kp.t}>
                <button
                  type="button"
                  className={cn("kp-btn", isCurrent && "active")}
                  aria-label={fill(t("vid.atTime"), { t: formatTime(kp.t) })}
                  onClick={() => seekTo(kp.t)}
                >
                  <span className="kp-time">{formatTime(kp.t)}</span>
                  <span className="kp-label">{tl(kp.label)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="video-subhead">
        <div>
          <span className="ledger-index">04 · LITERATUR EKSTERNAL</span>
          <h3 className="video-subtitle">{t("vid.ytTitle")}</h3>
        </div>
        <p className="video-offline-note">{t("vid.offlineNote")}</p>
      </div>

      <div id="yt-grid" className="yt-grid">
        {CONTENT.youtube.map((v) => (
          <a
            key={v.id}
            className="yt-card"
            href={"https://www.youtube.com/watch?v=" + v.id}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={tl(v.title) + ": " + t("vid.watch")}
          >
            <div className="yt-thumb">
              <img
                src={"https://img.youtube.com/vi/" + v.id + "/hqdefault.jpg"}
                alt=""
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <div className="yt-play">
                <span>
                  <Icon name="play" />
                </span>
              </div>
            </div>
            <div className="yt-body">
              <span className="yt-tag">{tl(v.tag)}</span>
              <h5>{tl(v.title)}</h5>
              <p>{v.channel}</p>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}
