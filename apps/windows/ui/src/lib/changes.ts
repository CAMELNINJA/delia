// What each version changed, in the user's words, and whether this one's were seen (docs/specs/updates.md R6).
import { S } from "./strings.ts";

export interface Changes {
  version: string;
  lines: (() => string)[];
}

/** The versions given out, the newest first. Raising Delia's version adds its lines here (docs/operations/build.md). */
export const CHANGES: Changes[] = [
  { version: "0.7.0", lines: [S.changesWhatsNew] },
  { version: "0.6.0", lines: [S.changesClaudeRequest, S.changesSidebarFits, S.changesInstallerNotesStay] },
  { version: "0.5.0", lines: [S.changesAssistantsPage, S.changesToolbarHidden, S.changesNextCallOffered] },
];

const KEY = "deliaChangesSeen";

/** Whether the sidebar offers what `version` changed: it was not seen, and Delia was set up before this launch, so a
 * first install, to which nothing changed, is offered none. */
export function changesUnseen(version: string, setUpBefore: boolean, storage: Storage = localStorage): boolean {
  return setUpBefore && storage.getItem(KEY) !== version;
}

export function changesSeen(version: string, storage: Storage = localStorage): void {
  storage.setItem(KEY, version);
}
