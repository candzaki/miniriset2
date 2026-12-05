import { cn } from "@/lib/utils";

export interface SafetyAlertItem {
  id: string;
  severity: "emerald" | "amber" | "rose";
  code: string;
  message: string;
}

export interface SafetyToastsAndAlertsProps {
  alerts: SafetyAlertItem[];
}

export function SafetyToastsAndAlerts({ alerts }: SafetyToastsAndAlertsProps) {
  if (!alerts.length) {
    return (
      <div className="ui21-safety-banner safe" role="status">
        <span className="ui21-safety-tag mono">✓ K3LH PASS</span>
        <span>
          Seluruh interlock keselamatan (APD Lengkap, Ventilasi Lemari Asam, dan Netralisasi pH 6,5–7,5) berada dalam batas operasional aman.
        </span>
      </div>
    );
  }

  return (
    <div className="ui21-safety-stack" role="region" aria-label="Peringatan Keselamatan K3LH">
      {alerts.map((a) => (
        <div
          key={a.id}
          className={cn("ui21-safety-banner", `sev-${a.severity}`)}
          role="alert"
        >
          <span className="ui21-safety-tag mono">! {a.code}</span>
          <span>{a.message}</span>
        </div>
      ))}
    </div>
  );
}
