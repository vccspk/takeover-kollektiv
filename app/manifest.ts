import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Takeover Kollektiv",
    short_name: "Takeover Kollektiv",
    description:
      "Rave-Kollektiv aus Aschaffenburg. Underground Raves und Techno-Events in ganz Deutschland.",
    start_url: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    orientation: "portrait-primary",
    categories: ["entertainment", "lifestyle", "music"],
    lang: "de",
    scope: "/",
    icons: [
      {
        src: "/web-app-manifest-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/web-app-manifest-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/imgs/logo.png",
        sizes: "any",
        type: "image/png",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Events",
        short_name: "Events",
        description: "Kommende Raves",
        url: "/events",
        icons: [{ src: "/web-app-manifest-192x192.png", sizes: "192x192" }],
      },
      {
        name: "Galerie",
        short_name: "Galerie",
        description: "Bilder von vergangenen Raves",
        url: "/gallery",
        icons: [{ src: "/web-app-manifest-192x192.png", sizes: "192x192" }],
      },
      {
        name: "News",
        short_name: "News",
        description: "Line-ups, Locations, Ankündigungen",
        url: "/news",
        icons: [{ src: "/web-app-manifest-192x192.png", sizes: "192x192" }],
      },
      {
        name: "Über uns",
        short_name: "Über uns",
        description: "Wer wir sind",
        url: "/about",
        icons: [{ src: "/web-app-manifest-192x192.png", sizes: "192x192" }],
      },
    ],
  };
}
