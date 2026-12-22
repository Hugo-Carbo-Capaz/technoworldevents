import type { ReactNode } from "react";

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="ticket-stub border border-border-subtle px-6 py-12 text-center">
      <p className="font-display text-3xl tracking-tight text-primary md:text-4xl">
        {title}
      </p>
      {children ? (
        <p className="mt-3 font-mono text-[10px] uppercase tracking-data text-muted">
          {children}
        </p>
      ) : null}
    </div>
  );
}
