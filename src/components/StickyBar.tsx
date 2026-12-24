import Link from "next/link";
import { site, wa } from "@/lib/site";
import { Icon } from "./Icon";

export default function StickyBar() {
  const item =
    "flex min-h-[54px] flex-1 items-center justify-center gap-2 text-sm font-semibold transition";
  return (
    <div
      data-no-print
      role="group"
      aria-label="Contact rapide"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-200 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <a className={`${item} text-navy`} href={site.phone.href}>
        <Icon name="phone" className="h-4 w-4" />
        Appeler
      </a>
      <a
        className={`${item} border-x border-slate-200 text-navy`}
        href={wa()}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="message" className="h-4 w-4" />
        WhatsApp
      </a>
      <Link className={`${item} bg-navy text-white`} href="/contact">
        <Icon name="file" className="h-4 w-4" />
        Devis
      </Link>
    </div>
  );
}
