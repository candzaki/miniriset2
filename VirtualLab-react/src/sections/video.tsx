/* Dihasilkan oleh scripts/html-to-jsx.mjs dari VirtualLab/index.html.
   JANGAN menyunting hal kosmetik di sini: ubah markup sumber lalu regenerasi,
   kalau tidak React dan oracle vanilla diam-diam berbeda rupa. Perilaku dinamis
   (input, chart, tabel, tombol) memang ditambahkan di sini dengan tangan. */
import { useI18n } from "@/lib/i18n";

export function VideoSection() {
  const { t } = useI18n();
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
            <video id="explainer-video" controls playsInline preload="metadata" poster="assets/video/poster.jpg">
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
          <canvas id="molecule3d" width="420" height="300">
          </canvas>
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
      </div>
    </>
  );
}
