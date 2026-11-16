/* LkpdSheet — lembar kerja cetak, port renderLKPD() + fillLkpdTable()
   (js/main.js:251-415).

   Versi vanilla membangunnya dengan ~130 panggilan createElement; isinya
   tetap sama di sini, hanya deklaratif. Gaya inline ikut dipertahankan
   (label identitas, garis jawaban, warna mata pelajaran) karena CSS cetak
   mengandalkan kombinasi kelas + gaya ini, dan lembar ini adalah satu-satunya
   bagian yang harus tampak sama di atas kertas.

   Semua section selalu ter-mount (F-A), jadi tabel lembar kerja ikut terisi
   walau tab LKPD tidak sedang dibuka — pratinjau cetak dari tab mana pun
   menghasilkan lembar yang sama. */
import { useI18n } from "@/lib/i18n";
import { CONTENT } from "@/lib/content";
import { useLabData } from "@/lib/store";

const L = CONTENT.lkpd;

/* Baris kosong minimal CONTENT.lkpd.dataTable.rows; kalau guru menyimpan lebih
   banyak, tabel memanjang (js/main.js:388). */
function ObservationRows() {
  const rows = useLabData((s) => s.rows);
  const total = Math.max(L.dataTable.rows, rows.length);
  const cells = Array.from({ length: 8 }, (_, i) => i);
  return (
    <>
      {Array.from({ length: total }, (_, i) => {
        const r = rows[i];
        const values = r
          ? [r.temp, null, r.A.toFixed(3), r.L.toFixed(1), r.a.toFixed(1), r.b.toFixed(1), r.KS.toFixed(2), r.yield.toFixed(1)]
          : [null, null, null, null, null, null, null, null];
        return (
          <tr key={i}>
            {cells.map((ci) =>
              r && ci === 1 ? (
                <td key={ci}><span className="color-swatch" style={{ background: r.color }} title={r.color}></span></td>
              ) : (
                <td key={ci}>{values[ci] != null ? values[ci] : "\u00A0"}</td>
              ),
            )}
          </tr>
        );
      })}
    </>
  );
}

export function LkpdSheet() {
  const { t, tl, tlArr } = useI18n();

  return (
    <div id="lkpd-container" className="lkpd-sheet">
      <h3>{tl(L.heading)}</h3>
      <p style={{ color: "var(--muted)" }}>{tl(L.subject)}</p>

      {([L.identity, L.class, L.date] as const).map((label, i) => (
        <div key={i} style={{ display: "flex", gap: "8px" }}>
          <strong>{tl(label)}</strong>
          <span className="answer-line" style={{ flex: "1" }}></span>
        </div>
      ))}

      <h4>{tl(L.objective.title)}</h4>
      <p>{tl(L.objective.body)}</p>

      <h4>{tl(L.hypothesis.title)}</h4>
      <p>{tl(L.hypothesis.body)}</p>
      <div className="answer-box"></div>

      <h4>{tl(L.tools.title)}</h4>
      <ul>
        {L.tools.items.map((it, i) => (
          <li key={i}>{tl(it)}</li>
        ))}
      </ul>

      <h4>{tl(L.procedure.title)}</h4>
      <ol>
        {L.procedure.steps.map((s, i) => (
          <li key={i}>{tl(s)}</li>
        ))}
      </ol>

      <h4>{tl(L.dataTable.title)}</h4>
      <p>{tl(L.dataTable.caption)}</p>
      <p className="lkpd-auto-note">{t("lkpd.autoNote")}</p>
      <div className="lkpd-table-scroll">
        <table className="lkpd-table">
          <thead>
            <tr>
              {tlArr(L.dataTable.headers).map((h, i) => (
                <th key={i}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody id="lkpd-tbody">
            <ObservationRows />
          </tbody>
        </table>
      </div>

      <h4>{tl(L.analysis.title)}</h4>
      <ol>
        {L.analysis.questions.map((q, i) => (
          <li key={i}>
            <p>{tl(q)}</p>
            <div className="answer-box"></div>
          </li>
        ))}
      </ol>

      <h4>{tl(L.conclusion.title)}</h4>
      <p>{tl(L.conclusion.body)}</p>
      <div className="answer-box"></div>
    </div>
  );
}
