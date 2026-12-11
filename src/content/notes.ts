import type { Note, NoteSummary } from "./note-types";
import { versusNote } from "./notes/versus";

const notes: readonly Note[] = [versusNote];
const homeSlugs = ["versus"] as const;

export function allowDraftNotes(): boolean {
  return process.env.NODE_ENV === "development" && process.env.WORKSHOP_NOTE_PREVIEW === "1";
}

export function noteIsVisible(note: Note, preview = false): boolean {
  return preview || (note.status === "published" && Boolean(note.publishedAt) && note.blocks.length > 0);
}

export function getNote(slug: string, preview = false): Note | undefined {
  return notes.find((note) => note.slug === slug && noteIsVisible(note, preview));
}

export function getHomeNotes(preview = false): NoteSummary[] {
  const summaries: NoteSummary[] = [];

  for (const slug of homeSlugs) {
    const note = getNote(slug, preview);
    if (note) {
      const { title, summary, kind, publishedAt } = note;
      summaries.push({ slug, title, summary, kind, publishedAt });
    }
  }

  return summaries;
}
