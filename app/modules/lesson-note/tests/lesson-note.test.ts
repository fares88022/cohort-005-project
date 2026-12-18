import { describe, it, expect } from "vitest";
import { MAX_NOTE_LENGTH } from "~/lib/notes";
import { noteComposer } from "../index";

const saved = { body: "Tokens first.", updatedAt: "2026-12-18T10:00:00Z" };
const idle = { error: undefined, saving: false };

describe("noteComposer", () => {
  it("invites a first note and keeps Save off while the draft is blank", () => {
    const composer = noteComposer({ draft: "   ", saved: null, ...idle });
    expect(composer.status).toEqual({ kind: "empty" });
    expect(composer.canSave).toBe(false);
  });

  it("allows saving a new draft and flags it unsaved", () => {
    const composer = noteComposer({ draft: "Hi", saved: null, ...idle });
    expect(composer.status).toEqual({ kind: "unsaved" });
    expect(composer.canSave).toBe(true);
  });

  it("shows when an unchanged note was saved, with Save off", () => {
    const composer = noteComposer({ draft: saved.body, saved, ...idle });
    expect(composer.status).toEqual({
      kind: "saved",
      updatedAt: saved.updatedAt,
    });
    expect(composer.canSave).toBe(false);
  });

  it("flags an edit to a saved note as unsaved", () => {
    const composer = noteComposer({ draft: "Tokens second.", saved, ...idle });
    expect(composer.status).toEqual({ kind: "unsaved" });
    expect(composer.canSave).toBe(true);
  });

  it("treats a draft that differs from the saved note only in surrounding whitespace as saved", () => {
    const composer = noteComposer({
      draft: `${saved.body}\n`,
      saved,
      ...idle,
    });
    expect(composer.status).toEqual({
      kind: "saved",
      updatedAt: saved.updatedAt,
    });
    expect(composer.canSave).toBe(false);
  });

  it("does not count surrounding whitespace against the limit, as the server trims it", () => {
    const composer = noteComposer({
      draft: `${"a".repeat(MAX_NOTE_LENGTH)}\n`,
      saved: null,
      ...idle,
    });
    expect(composer).toMatchObject({
      length: MAX_NOTE_LENGTH,
      tooLong: false,
      canSave: true,
    });
  });

  it("does not let a saved note be cleared to blank", () => {
    const composer = noteComposer({ draft: "", saved, ...idle });
    expect(composer.canSave).toBe(false);
  });

  it("reports saving and blocks a second submit", () => {
    const composer = noteComposer({
      draft: "Hi",
      saved: null,
      error: undefined,
      saving: true,
    });
    expect(composer.status).toEqual({ kind: "saving" });
    expect(composer.canSave).toBe(false);
  });

  it("shows the error from the last save", () => {
    const composer = noteComposer({
      draft: "Hi",
      saved: null,
      error: "Too long",
      saving: false,
    });
    expect(composer.status).toEqual({ kind: "error", message: "Too long" });
  });

  it("counts characters against the limit", () => {
    const atLimit = noteComposer({
      draft: "a".repeat(MAX_NOTE_LENGTH),
      saved: null,
      ...idle,
    });
    expect(atLimit).toMatchObject({
      length: MAX_NOTE_LENGTH,
      maxLength: MAX_NOTE_LENGTH,
      tooLong: false,
      canSave: true,
    });

    const over = noteComposer({
      draft: "a".repeat(MAX_NOTE_LENGTH + 1),
      saved: null,
      ...idle,
    });
    expect(over.tooLong).toBe(true);
    expect(over.canSave).toBe(false);
  });
});
