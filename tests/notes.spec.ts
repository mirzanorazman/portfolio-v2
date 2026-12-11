import { expect, test } from "@playwright/test";
import { getHomeNotes, getNote, noteIsVisible } from "../src/content/notes";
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
