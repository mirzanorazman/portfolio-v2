export type NoteBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; id: string; text: string }
  | { type: "figure"; src: string; alt: string; caption: string; width: number; height: number }
  | { type: "code"; language: string; text: string };

export type NoteSummary = {
  slug: string;
  title: string;
  summary: string;
  kind: "Build log" | "Reflection";
  publishedAt?: string;
};

export type Note = NoteSummary & {
  author: string;
  status: "draft" | "published";
  blocks: readonly NoteBlock[];
};
