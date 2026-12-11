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
  const { setOrigin } = useWorkshopSession();

  return (
    <Link
      id={id}
      href={`/notes/${slug}`}
      className={className}
      onClick={(event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }

        setOrigin({ slug, source, focusId: id, scrollY: window.scrollY });
      }}
    >
      {children}
    </Link>
  );
}
