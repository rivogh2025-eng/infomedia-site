"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    Tally?: { loadEmbeds?: () => void };
  }
}

/**
 * Intègre un formulaire Tally (https://tally.so/r/Nq0N00) directement dans la page.
 * Le script officiel Tally charge l'iframe et adapte sa hauteur au contenu.
 */
export default function TallyEmbed({ src, title }: { src: string; title: string }) {
  useEffect(() => {
    const widgetUrl = "https://tally.so/widgets/embed.js";

    const loadEmbeds = () => {
      if (typeof window.Tally?.loadEmbeds === "function") {
        window.Tally.loadEmbeds();
        return;
      }
      document
        .querySelectorAll<HTMLIFrameElement>("iframe[data-tally-src]:not([src])")
        .forEach((frame) => {
          frame.src = frame.dataset.tallySrc ?? "";
        });
    };

    if (window.Tally) {
      loadEmbeds();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${widgetUrl}"]`);
    if (existing) {
      existing.addEventListener("load", loadEmbeds);
      existing.addEventListener("error", loadEmbeds);
      return () => {
        existing.removeEventListener("load", loadEmbeds);
        existing.removeEventListener("error", loadEmbeds);
      };
    }

    const script = document.createElement("script");
    script.src = widgetUrl;
    script.async = true;
    script.onload = loadEmbeds;
    script.onerror = loadEmbeds;
    document.body.appendChild(script);
    return () => {
      script.onload = null;
      script.onerror = null;
    };
  }, [src]);

  return (
    <iframe
      key={src}
      data-tally-src={src}
      loading="lazy"
      width="100%"
      height="760"
      style={{ border: 0, minHeight: 760 }}
      title={title}
    />
  );
}
