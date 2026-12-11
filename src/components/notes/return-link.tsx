"use client";

import Link from "next/link";
import { useWorkshopSession } from "@/components/workshop-session";

export function ReturnLink({ slug }: { slug: string }) {
  const { origin } = useWorkshopSession();
  const hasOrigin = origin?.slug === slug;
  const source = hasOrigin ? origin.source : "notebook";

  return (
    <Link
      className="article-return"
      href={source === "versus" ? "/#versus" : "/#notebook"}
      scroll={!hasOrigin}
    >
      {source === "versus" ? "Back to Versus" : "Back to Notebook"}
    </Link>
  );
}
