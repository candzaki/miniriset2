/* Kerangka dari index.html vanilla (scripts/html-to-jsx.mjs); daftar poin
   utama dan grid YouTube diisi di sini, memetakan renderVideoKeyPoints()
   (js/main.js:676-714) dan renderYouTube() (js/main.js:27-54). */
import { useRef } from "react";
import { Icon } from "@/components/Icon";
import { Molecule3D } from "@/components/Molecule3D";
import { CONTENT } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

/* Menit:detik, dua digit — sama persis dengan formatTime() vanilla. */
const formatTime = (sec: number) =>
  String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");

export function VideoSection() {
  const { t, tl, fill } = useI18n();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  /* Lompat bab: kalau metadata belum tiba, tunggu satu event lalu cari.
     play() bisa ditolak autoplay policy dan set currentTime bisa gagal
     sebelum media siap — vanilla menelan keduanya diam-diam, begitu juga
     di sini, supaya klik tidak pernah melempar error ke konsol. */
  const seekTo = (at: number) => {
    const video = videoRef.current;
    if (!video) return;
    const go = () => {
      try {
        video.currentTime = at;
      } catch {
        /* browser menolak sebelum media siap */
      }
      const playing = video.play();
      if (playing && playing.catch) playing.catch(() => {});
    };
    if (video.readyState >= 1) go();
    else video.addEventListener("loadedmetadata", go, { once: true });
  };

  return (
    <>
      <div className="section-head">
        <span className="eyebrow">
          {t("eyebrow.video")}
        </span>
        <h2 className="section-title">
          {t("vid.title")}
        </h2>
        <p className="section-lead">
          {t("vid.lead")}
        </p>
      </div>
      <div className="video-grid">
        <div className="video-main">
          <div className="video-frame">
            <video ref={videoRef} id="explainer-video" controls playsInline preload="metadata" poster="assets/video/poster.jpg">
              <source src="assets/video/explainer.mp4" type="video/mp4" />
              <span>
                {t("vid.noSupport")}
              </span>
            </video>
          </div>
          <p className="video-caption">
            {t("vid.caption")}
          </p>
        </div>
        <div className="molecule-card panel">
          <h4>
            {t("vid.molTitle")}
          </h4>
          {/* Tanpa kelas tambahan: compare-dom membandingkan kelas per elemen,
              dan di cetak seluruh section ini memang display:none
              (styles/lab.css:2105) sehingga print:hidden tidak ada gunanya. */}
          <Molecule3D id="molecule3d" width="420" height="300" />
          <p className="molecule-hint">
            {t("vid.molHint")}
          </p>
        </div>
      </div>
      <div className="keypoints-panel panel">
        <div className="keypoints-head">
          <h3>
            {t("vid.keyPointsTitle")}
          </h3>
          <p>
            {t("vid.keyPointsHint")}
          </p>
        </div>
        <ol id="video-keypoints" className="keypoints-list">
          {CONTENT.videoKeyPoints.map((kp) => (
            <li key={kp.t}>
              <button
                type="button"
                className="kp-btn"
                aria-label={fill(t("vid.atTime"), { t: formatTime(kp.t) })}
                onClick={() => seekTo(kp.t)}
              >
                <span className="kp-time">{formatTime(kp.t)}</span>
                <span className="kp-label">{tl(kp.label)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="video-subhead">
        <h3 className="video-subtitle">
          {t("vid.ytTitle")}
        </h3>
        <p className="video-offline-note">
          {t("vid.offlineNote")}
        </p>
      </div>
      <div id="yt-grid" className="yt-grid">
        {CONTENT.youtube.map((v) => (
          <a
            key={v.id}
            className="yt-card"
            href={"https://www.youtube.com/watch?v=" + v.id}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={tl(v.title) + " — " + t("vid.watch")}
          >
            <div className="yt-thumb">
              {/* escapeHtml() vanilla tidak diperlukan lagi: React menulis teks
                  sebagai text node, jadi judul/channel dari content.js tidak
                  bisa pernah menjadi markup. */}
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
