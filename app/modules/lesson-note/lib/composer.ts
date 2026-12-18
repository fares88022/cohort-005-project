import { MAX_NOTE_LENGTH } from "~/lib/notes";

/** The Student's note as last saved. */
export type SavedNote = { body: string; updatedAt: string };

export type NoteComposerInput = {
  /** What is in the textarea now. */
  draft: string;
  /** The note as last saved, or null when the Student has none. */
  saved: SavedNote | null;
  /** The error from the last save attempt, if it failed. */
  error: string | undefined;
  saving: boolean;
};

export type NoteComposerStatus =
  | { kind: "error"; message: string }
  | { kind: "saving" }
  | { kind: "unsaved" }
  | { kind: "saved"; updatedAt: string }
  | { kind: "empty" };

export type NoteComposer = {
  status: NoteComposerStatus;
  canSave: boolean;
  length: number;
  maxLength: number;
  tooLong: boolean;
};

export function describeComposer(input: NoteComposerInput): NoteComposer {
  const { draft, saved, error, saving } = input;
  // The server trims before it checks the length and stores the body, so
  // surrounding whitespace is neither a change nor part of the count.
  const body = draft.trim();
  const length = body.length;
  const tooLong = length > MAX_NOTE_LENGTH;
  const blank = length === 0;
  const changed = saved ? body !== saved.body : !blank;

  return {
    status: statusOf({ changed, saved, error, saving }),
    canSave: changed && !blank && !tooLong && !saving,
    length,
    maxLength: MAX_NOTE_LENGTH,
    tooLong,
  };
}

function statusOf({
  changed,
  saved,
  error,
  saving,
}: {
  changed: boolean;
  saved: NoteComposerInput["saved"];
  error: string | undefined;
  saving: boolean;
}): NoteComposerStatus {
  if (saving) return { kind: "saving" };
  if (error) return { kind: "error", message: error };
  if (changed) return { kind: "unsaved" };
  if (saved) return { kind: "saved", updatedAt: saved.updatedAt };
  return { kind: "empty" };
}
