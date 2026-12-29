<script module lang="ts">
  import type { NoteTab } from "../lib/notes.ts";
  // Note R23: the tab the user last chose for each note, kept while the window lives and never saved.
  const chosen = new Map<string, NoteTab>();
</script>

<script lang="ts">
  // The note page's tabs (note R23), Summary once the note is ready, My notes and Transcript. Every panel stays in the
  // page, the hidden ones `hidden`, so nothing typed, playing or followed in one is lost. The note page makes one per note: the tab it opens on is
  // picked when the note is shown, and then only the user changes it, so a note that starts or stops recording while
  // shown keeps its tab.
  import { untrack, type Snippet } from "svelte";
  import type { NoteFile } from "../lib/note-file.ts";
  import { noteTabs, openTab, tabAfterKey } from "../lib/notes.ts";
  import { S } from "../lib/strings.ts";

  let {
    id,
    status,
    transcriptControl,
    summary,
    notes,
    transcript,
    onselect,
  }: {
    id: string;
    status: NoteFile["status"];
    /** Whether the Transcript panel starts with a control, the player, so the panel itself needs no tab stop. */
    transcriptControl: boolean;
    summary: Snippet;
    notes: Snippet;
    transcript: Snippet;
    /** Hears each tab shown by a choice, after the panels changed. */
    onselect?: (tab: NoteTab) => void;
  } = $props();

  const uid = $props.id();
  let tab = $state(untrack(() => openTab(status, chosen.get(id))));
  // A remembered choice the note does not show now gives way for good, so it never takes the page back later.
  untrack(() => {
    if (chosen.has(id)) {
      chosen.set(id, tab);
    }
  });
  // The tabs the note's status shows; a tab it no longer shows, as Summary of a note transcribed again or any of a
  // note made a draft again, gives way to the one it would open on (R23).
  const tabs = $derived(noteTabs(status));
  $effect.pre(() => {
    if (!tabs.includes(tab)) {
      tab = openTab(status, undefined);
      if (chosen.has(id)) {
        chosen.set(id, tab);
      }
    }
  });
  const shown = $derived(tabs.includes(tab) ? tab : openTab(status, undefined));
  const names = { summary: S.noteTabSummary(), notes: S.noteTabNotes(), transcript: S.noteTabTranscript() };

  /** The tab shown. */
  export function current(): NoteTab {
    return shown;
  }

  /** Shows `next`, kept as the user's choice for this note. The focus never stays in the panel it hides: it goes to
   * `next`'s tab, as after a time in the summary or an answer (summary R22). */
  export function select(next: NoteTab) {
    chosen.set(id, next);
    if (next === tab) {
      return;
    }
    const hiding = document.getElementById(`${uid}-${shown}-panel`);
    tab = next;
    if (hiding?.contains(document.activeElement)) {
      document.getElementById(`${uid}-${next}`)?.focus({ preventScroll: true });
    }
    onselect?.(next);
  }

  function onkeydown(event: KeyboardEvent) {
    const next = tabAfterKey(event.key, tabs, shown);
    if (next !== null) {
      event.preventDefault();
      select(next);
      document.getElementById(`${uid}-${next}`)?.focus();
    }
  }
</script>

<!-- A draft has no transcript yet: it shows My notes with no tabs (note R23). -->
<div class="selector tabs" role="tablist" hidden={tabs.length < 2}>
  {#each tabs as t (t)}
    <button
      type="button"
      role="tab"
      id="{uid}-{t}"
      aria-selected={shown === t}
      aria-controls="{uid}-{t}-panel"
      tabindex={shown === t ? 0 : -1}
      onclick={() => select(t)}
      {onkeydown}>{names[t]}</button
    >
  {/each}
</div>
{#if tabs.includes("summary")}
  <div role="tabpanel" id="{uid}-summary-panel" aria-labelledby="{uid}-summary" hidden={shown !== "summary"}>
    {@render summary()}
  </div>
{/if}
<div role="tabpanel" id="{uid}-notes-panel" aria-labelledby="{uid}-notes" hidden={shown !== "notes"}>
  {@render notes()}
</div>
{#if tabs.includes("transcript")}
<div
  role="tabpanel"
  id="{uid}-transcript-panel"
  aria-labelledby="{uid}-transcript"
  tabindex={transcriptControl ? undefined : 0}
  hidden={shown !== "transcript"}
>
  {@render transcript()}
</div>
{/if}

<style>
  .tabs {
    margin: 12px 0 4px;
    border-bottom: 1px solid var(--stroke-divider);
  }
  /* `display: flex` above would win over the browser's own `[hidden]`. */
  .tabs[hidden] {
    display: none;
  }
  /* The first tab's text where the note's text starts, as the title's is. */
  [role="tab"]:first-child {
    margin-left: -12px;
  }
  /* A panel shown fades in. */
  [role="tabpanel"] {
    animation: fade-in var(--motion-normal) var(--motion-ease);
  }
</style>
