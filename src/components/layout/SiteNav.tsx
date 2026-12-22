"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FavoritesNavLink } from "@/components/layout/FavoritesNavLink";

const links = [
  { href: "/", label: "Slides" },
  { href: "/listado", label: "Listado" },
  { href: "/mapa", label: "Mapa" },
  { href: "/globo", label: "Globo" },
  { href: "/faq", label: "FAQ" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] isolate border-b border-border-subtle bg-base/92 backdrop-blur-md">
      <div className="pointer-events-none flex items-center justify-between px-3 py-3 md:px-4 md:py-3.5">
        <Link
          href="/"
          className="pointer-events-auto font-display text-base tracking-tight text-primary transition-colors hover:text-accent md:text-xl"
        >
          TECNO WORLD <span className="text-accent">EVENTS</span>
        </Link>

        <button
          type="button"
          className="pointer-events-auto border border-border-medium px-3 py-1.5 font-mono text-[10px] uppercase tracking-data text-muted transition-colors hover:border-accent-secondary hover:text-accent-secondary md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          Menú
        </button>

        <nav
          className={`pointer-events-auto ${
            open
              ? "ticket-stub absolute right-3 top-14 z-[61] flex flex-col gap-1 border border-border-medium bg-base p-3"
              : "hidden"
          } md:static md:flex md:flex-row md:items-center md:gap-1 md:border-0 md:bg-transparent md:p-0`}
        >
          {links.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`relative px-3 py-2 font-mono text-[10px] uppercase tracking-data transition-colors ${
                  active
                    ? "text-accent before:absolute before:inset-x-3 before:bottom-0 before:h-px before:bg-accent"
                    : "text-muted hover:text-accent-secondary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <FavoritesNavLink
            active={pathname.startsWith("/guardados")}
            onNavigate={() => setOpen(false)}
          />
        </nav>
      </div>
    </header>
  );
}
