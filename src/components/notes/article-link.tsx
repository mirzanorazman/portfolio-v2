"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useWorkshopSession, type ReadingOrigin } from "@/components/workshop-session";

type ArticleLinkProps = {
  slug: string;
  source: ReadingOrigin["source"];
  id: string;
  className?: string;
  children: ReactNode;
};

export function ArticleLink({ slug, source, id, className, children }: ArticleLinkProps) {
  const { beginReading } = useWorkshopSession();
  const href = `/notes/${slug}`;

  return (
    <Link
      id={id}
      href={href}
      className={className}
      onNavigate={() => beginReading(href, { slug, source, focusId: id, scrollY: window.scrollY })}
    >
      {children}
    </Link>
  );
}
