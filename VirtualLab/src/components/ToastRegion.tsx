import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { TOAST_EXIT, useToasts, type ToastItem } from "@/lib/store";
import { cn } from "@/lib/utils";

/* Motion hanya transform; teks tidak pernah di-fade (bisa terbaca oleh
   pembaca layar dan tetap tajam saat gerak cepat). */
function Toast({ item }: { item: ToastItem }) {
  const dismiss = useToasts((s) => s.dismiss);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!item.hiding) return;
    const timer = setTimeout(() => dismiss(item.id), TOAST_EXIT);
    return () => clearTimeout(timer);
  }, [item.hiding, item.id, dismiss]);

  return (
    // Kelas mengikuti vanilla persis: "toast" + (kind ? " toast-" + kind : ""),
    // jadi "success" memberi toast-success (hijau), bukan tanpa kelas.
    <div
      className={cn("toast", item.kind && "toast-" + item.kind, shown && !item.hiding && "show")}
    >
      <Icon name={item.kind === "warn" ? "alert" : "check"} className="toast-ico" />
      <span>{item.message}</span>
    </div>
  );
}

export function ToastRegion() {
  const items = useToasts((s) => s.items);
  return (
    <div id="toast-region" className="toast-region" aria-live="polite">
      {items.map((item) => (
        <Toast key={item.id} item={item} />
      ))}
    </div>
  );
}
