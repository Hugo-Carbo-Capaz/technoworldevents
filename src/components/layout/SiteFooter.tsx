"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Portfolio build: legal pages belong to the production site and are not included.
const legalLinks = [
  { href: "/faq", label: "FAQ" },
  { href: "/publicar", label: "Publicar evento (demo)" },
];

export function SiteFooter() {
  const pathname = usePathname();
  // The homepage slideshow is a `fixed inset-0` full-viewport experience —
  // a footer appended after it in flow would be unreachable, so it only
  // renders on the normal-flow secondary pages.
  if (pathname === "/") return null;

  return (
    <footer className="border-t border-border-subtle px-5 py-8 md:px-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 text-center md:flex-row md:justify-between md:text-left">
        <p className="font-mono text-[10px] uppercase tracking-data text-dim">
          © {new Date().getFullYear()} Tecno World Events · demo con datos ficticios
        </p>
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-data text-muted">
          {legalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-accent-secondary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
