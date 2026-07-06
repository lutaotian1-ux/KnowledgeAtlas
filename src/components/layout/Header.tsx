"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ChevronRight, Settings } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href: string;
}

export default function Header({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItem[] }) {
  return (
    <header className="h-14 border-b border-[var(--color-border)] bg-[var(--color-surface)] flex items-center px-4 lg:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-1 text-sm text-[var(--color-text-tertiary)] flex-1 min-w-0">
        <Link href="/" className="hover:text-[var(--color-text-secondary)] flex-shrink-0">
          <Home className="w-4 h-4" />
        </Link>
        {breadcrumbs.length > 0 && (
          <>
            {breadcrumbs.map((item, index) => (
              <span key={item.href} className="flex items-center gap-1 min-w-0">
                <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
                {index === breadcrumbs.length - 1 ? (
                  <span className="text-[var(--color-text-primary)] font-medium truncate">{item.label}</span>
                ) : (
                  <Link href={item.href} className="hover:text-[var(--color-text-secondary)] truncate">{item.label}</Link>
                )}
              </span>
            ))}
          </>
        )}
      </div>
      <Link
        href="/settings"
        className="flex items-center gap-1 text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)] ml-4"
      >
        <Settings className="w-4 h-4" />
      </Link>
    </header>
  );
}
