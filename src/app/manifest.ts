import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "INFO-MEDIA",
    description:
      "Installation, dépannage, maintenance et assistance informatique à Antananarivo et en Analamanga.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F1",
    theme_color: "#17324D",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
