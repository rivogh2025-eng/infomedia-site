import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "light" | "outline" | "ghost" | "teal";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-navy text-white shadow-sm hover:bg-navydark",
  light: "bg-white text-navy shadow-sm hover:bg-mist",
  outline: "border border-white/30 text-white hover:bg-white/10",
  ghost: "border border-slate-300 bg-white text-navy hover:border-teal hover:text-tealdark",
  teal: "bg-tealdark text-white hover:bg-[#0b6666]",
};

const sizes: Record<Size, string> = {
  sm: "min-h-[40px] px-4 text-sm",
  md: "min-h-[44px] px-5 text-sm",
  lg: "min-h-[50px] px-6 text-base",
};

export function Btn({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
}) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition ${variants[variant]} ${sizes[size]} ${className}`;

  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={cls}
      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
