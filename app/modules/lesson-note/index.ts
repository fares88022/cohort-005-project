import { describeComposer } from "./lib/composer";
import type { NoteComposer, NoteComposerInput } from "./lib/composer";

export type {
  NoteComposer,
  NoteComposerStatus,
  SavedNote,
} from "./lib/composer";

/**
 * What the Student's note editor shows: whether Save is allowed, the
 * character count, and the one status line under the textarea.
 */
export function noteComposer(input: NoteComposerInput): NoteComposer {
  return describeComposer(input);
}
