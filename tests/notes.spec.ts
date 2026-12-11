import { expect, test } from "@playwright/test";
import { allowDraftNotes, getHomeNotes, getNote, noteIsVisible } from "../src/content/notes";
import { versusNote } from "../src/content/notes/versus";

test.describe("note curation", () => {
  test("finds only visible notes", () => {
    expect(getNote("missing")).toBeUndefined();
    expect(noteIsVisible({ ...versusNote, status: "draft" })).toBe(false);
    expect(noteIsVisible({ ...versusNote, status: "draft" }, true)).toBe(true);
    expect(getNote("versus", true)).toEqual(versusNote);
  });

  test("lists curated notes subject to publication", () => {
    expect(getHomeNotes(true).map((note) => note.slug)).toEqual(["versus"]);
    expect(getHomeNotes(false).map((note) => note.slug)).toEqual(
      versusNote.status === "published" ? ["versus"] : [],
    );
  });

  test("shows published notes with a date and content", () => {
    expect(noteIsVisible({
      ...versusNote,
      status: "published",
      publishedAt: "2026-12-11",
    })).toBe(true);
  });

  test("allows preview only with the flag enabled in development", () => {
    const env: NodeJS.Dict<string> = process.env;
    const previousNodeEnv = env.NODE_ENV;
    const previousPreview = env.WORKSHOP_NOTE_PREVIEW;

    try {
      env.NODE_ENV = "development";
      env.WORKSHOP_NOTE_PREVIEW = "1";
      expect(allowDraftNotes()).toBe(true);

      env.NODE_ENV = "production";
      expect(allowDraftNotes()).toBe(false);

      env.NODE_ENV = "development";
      delete env.WORKSHOP_NOTE_PREVIEW;
      expect(allowDraftNotes()).toBe(false);
    } finally {
      if (previousNodeEnv === undefined) {
        delete env.NODE_ENV;
      } else {
        env.NODE_ENV = previousNodeEnv;
      }
      if (previousPreview === undefined) {
        delete env.WORKSHOP_NOTE_PREVIEW;
      } else {
        env.WORKSHOP_NOTE_PREVIEW = previousPreview;
      }
    }
  });

  test("requires a date and content for publication", () => {
    expect(noteIsVisible({ ...versusNote, status: "published", publishedAt: undefined })).toBe(false);
    expect(noteIsVisible({
      ...versusNote,
      status: "published",
      publishedAt: "2026-12-11",
      blocks: [],
    })).toBe(false);
  });
});
