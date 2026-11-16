/* =========================================================
   icons.js — Set ikon SVG inline (tanpa dependensi jaringan).
   API: iconSvg(name, className) → string SVG markup.
   ========================================================= */
"use strict";

const ICONS = {
  wood:
    '<ellipse cx="12" cy="12" rx="9" ry="5.5"/><ellipse cx="12" cy="12" rx="5" ry="2.8"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M3 12c0 2 1.6 3.6 4 4.4"/>',
  molecule:
    '<circle cx="12" cy="12" r="2.2"/><circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="6" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="18" r="2.2"/><path d="m6.7 7.5 3.4 3M17.3 7.5l-3.4 3M6.7 16.5l3.4-3M17.3 16.5l-3.4-3"/>',
  leaf:
    '<path d="M20 4C11 4 4 11 4 20c9 0 16-7 16-16z"/><path d="M5 19C9 13 13 9 19 5"/>',
  layers:
    '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
  chart:
    '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M2 20h20"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  flask:
    '<path d="M9 3h6"/><path d="M10 3v6.5L5.5 18a2 2 0 0 0 1.8 3h9.4a2 2 0 0 0 1.8-3L14 9.5V3"/><path d="M7.5 15h9"/>',
  compass:
    '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9 4.9-2.1z"/>',
  info:
    '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  bulb:
    '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6V17h5.4v-1.5c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3z"/>',
  sun:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:
    '<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/>',
  play:
    '<path d="M8 5.2 19 12 8 18.8z" fill="currentColor" stroke="none"/>',
  check:
    '<path d="m4 12.5 5 5L20 6.5"/>',
  alert:
    '<path d="M12 3 2.8 20h18.4L12 3z"/><path d="M12 9v5"/><path d="M12 17h.01"/>',
  download:
    '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 19h16"/>',
  "arrow-up":
    '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
  book:
    '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'
};

function iconSvg(name, cls) {
  const body = ICONS[name];
  if (!body) return "";
  const extra = cls ? " " + cls : "";
  return '<svg class="ico' + extra + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
}

/* Isi elemen [data-icon] dengan SVG yang sesuai. */
function hydrateIcons(root) {
  (root || document).querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = iconSvg(el.getAttribute("data-icon"), "ico-static");
  });
}
