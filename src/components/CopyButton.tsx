"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

export default function CopyButton({
  value,
  label = "Copier",
  toast = "Copié dans le presse-papiers",
  tone = "light",
  className = "",
}: {
  value: string;
  label?: string;
  toast?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        throw new Error("clipboard indisponible");
      }
    } catch {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }

    setCopied(true);
    setShowToast(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCopied(false);
      setShowToast(false);
    }, 2200);
  }

  const toneClass =
    tone === "dark"
      ? "border-white/20 bg-white/5 text-white hover:border-white/40 hover:bg-white/10"
      : "border-slate-300 bg-white text-navy hover:border-teal hover:text-tealdark";

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition ${toneClass} ${className}`}
      >
        <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />
        <span aria-live="polite">{copied ? "Copié !" : label}</span>
      </button>
      {showToast && (
        <div
          role="status"
          aria-live="polite"
          data-no-print
          className="fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-navy px-4 py-2 text-sm font-medium text-white shadow-lift md:bottom-8"
        >
          {toast}
        </div>
      )}
    </>
  );
}
