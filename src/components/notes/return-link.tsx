"use client";

import Link from "next/link";
import { useWorkshopSession } from "@/components/workshop-session";

export function ReturnLink({ slug }: { slug: string }) {
  const { origin, returnFromReading } = useWorkshopSession();
  const hasOrigin = origin?.slug === slug;
  const source = hasOrigin ? origin.source : "notebook";
  const href = source === "versus" ? "/#versus" : "/#notebook";

  return (
    <Link
      className="article-return"
      href={href}
      onNavigate={hasOrigin ? () => returnFromReading(href) : undefined}
      scroll={!hasOrigin}
    >
      {source === "versus" ? "Back to Versus" : "Back to Notebook"}
    </Link>
  );
}
