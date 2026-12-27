<script lang="ts">
  // One optional first-run invitation, not an authorization or a connection.
  import { invoke } from "@tauri-apps/api/core";
  import { S } from "../lib/strings.ts";

  let busy = $state(false);
  let error = $state<string | null>(null);

  async function answer(open: boolean) {
    if (busy) return;
    busy = true;
    error = null;
    const origin = location.hash;
    try {
      await invoke(open ? "setup_card_done" : "setup_skip", { id: "ai-assistants" });
      if (open && location.hash === origin) location.hash = "#assistants";
    } catch (e) {
      error = String(e);
    } finally {
      busy = false;
    }
  }
</script>

<div class="invitation">
  <p class="title">{S.welcomeAssistantsTitle()}</p>
  <p>{S.mcpAssistantsIntro()}</p>
  <p>{S.welcomeAssistantsDetail()}</p>
  <div class="actions">
    <button type="button" class="primary" disabled={busy} onclick={() => answer(true)}>{S.welcomeAssistantsOpen()}</button>
    <button type="button" disabled={busy} onclick={() => answer(false)}>{S.welcomeAssistantsSkip()}</button>
  </div>
  {#if error}
    <p class="error" role="alert">{error}</p>
  {/if}
</div>

<style>
  .invitation {
    max-width: 860px;
    margin: 8px 0 16px;
    padding: 12px 16px;
    border: 1px solid var(--stroke-card);
    border-radius: var(--radius-control);
    background: var(--fill-card);
  }
  .title {
    font-weight: 600;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
</style>
