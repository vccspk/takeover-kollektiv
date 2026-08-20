"use client";
import { Moon, Sun } from "lucide-react";
import React, { useEffect, useState } from "react";
import { clubInfo } from "@/lib/data/club-info";

/**
 * Location map.
 *
 * The embed is built from `clubInfo.address` rather than a pasted Google
 * "pb=" string: that format encodes both the coordinates and a specific place
 * ID, so it silently keeps pointing at the old venue when the address changes.
 * Driving it from the coordinates keeps the pin correct by construction.
 */
function buildMapSrc(lang: string): string {
  const { lat, lng } = clubInfo.address;
  return `https://maps.google.com/maps?q=${lat},${lng}&z=16&hl=${lang}&output=embed`;
}

export default function Map() {
  const [darkMode, setDarkMode] = useState(true);
  // Rendered on the server too, so the map is present before hydration.
  const [mapSrc, setMapSrc] = useState(() => buildMapSrc("de"));

  useEffect(() => {
    const userLang = navigator.language.split("-")[0] || "de";
    setMapSrc(buildMapSrc(userLang));
  }, []);

  const label = `${clubInfo.name}, ${clubInfo.address.street}, ${clubInfo.address.city}`;

  return (
    <section className="relative aspect-video max-h-96 w-full overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--primary)_25%,transparent)]">
      <button
        onClick={() => setDarkMode((v) => !v)}
        className={`absolute right-4 top-4 z-10 flex aspect-square items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold shadow transition ${
          darkMode
            ? "border border-black/10 bg-white/80 text-black hover:bg-white/90"
            : "bg-black/70 text-white hover:bg-black/90"
        }`}
        type="button"
        aria-label="Toggle map color scheme"
      >
        {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      <iframe
        src={mapSrc}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-full w-full border-0"
        style={
          darkMode
            ? { filter: "invert(1) hue-rotate(180deg)" }
            : { filter: "none" }
        }
        title={label}
        aria-label={label}
      />
    </section>
  );
}
