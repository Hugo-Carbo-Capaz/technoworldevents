import type { ReactNode } from "react";

export function PageBackdrop({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <div
        className="grain-static absolute inset-0 z-0 opacity-[0.07]"
        aria-hidden
      />
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}
