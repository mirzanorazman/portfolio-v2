import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NoteBody } from "@/components/notes/note-body";
import { ReturnLink } from "@/components/notes/return-link";
import { SiteFooter, SiteHeader } from "@/components/site-frame";
import { allowDraftNotes, getNote } from "@/content/notes";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug, allowDraftNotes());
  if (!note) notFound();

  return {
    title: `${note.title} — Mirza`,
    description: note.summary,
    robots: note.status === "draft" ? { index: false, follow: false } : undefined,
  };
}

export default async function NotePage({ params }: Props) {
  const { slug } = await params;
  const note = getNote(slug, allowDraftNotes());
  if (!note) notFound();

  return (
    <div className="workshop-shell reading-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <article className="note-article" aria-labelledby="article-title">
          <ReturnLink slug={slug} />
          <header className="article-header">
            <h1 id="article-title">{note.title}</h1>
            <p className="article-meta">
              {note.author} · {note.kind}
              {note.status === "draft" && " · Draft preview"}
              {note.publishedAt && (
                <> · <time dateTime={note.publishedAt}>{note.publishedAt}</time></>
              )}
            </p>
          </header>
          <NoteBody blocks={note.blocks} />
          <ReturnLink slug={slug} />
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
