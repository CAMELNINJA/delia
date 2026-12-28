<script lang="ts">
  // Settings' first lines: the version (docs/specs/setup.md R25) and, in a build that updates itself, where its update
  // is, Check for updates, Restart to update and the switch (docs/specs/updates.md R1, R4, R5); then what the versions
  // changed (R6), open the first time a version's are there.
  import { invoke } from "@tauri-apps/api/core";
  import { listen } from "@tauri-apps/api/event";
  import { onMount } from "svelte";
  import { CHANGES, changesSeen, changesUnseen } from "../lib/changes.ts";
  import { pillSwitch } from "../lib/pill.ts";
  import { COMPLETE_AT_LAUNCH } from "../lib/setup.ts";
  import { checking, phaseText, type UpdateView } from "../lib/update.ts";
  import { S } from "../lib/strings.ts";
  import { version } from "../lib/version.ts";

  const unseen = changesUnseen(version, COMPLETE_AT_LAUNCH);
  changesSeen(version);

  let view = $state<UpdateView | null>(null);
  let auto = $state<boolean | null>(null);
  let error = $state<string | null>(null);
  const read = async () => (view = await invoke<UpdateView>("update_get"));
  const saved = pillSwitch(
    () => read().then((answer) => answer.auto),
    (on) => invoke("update_auto_set", { on }),
    (on) => (auto = on),
    (e) => (error = e),
  );

  onMount(() => {
    const heard = listen("update-changed", () => void read());
    void heard.then(() => saved.refresh());
    return () => void heard.then((stop) => stop());
  });

  function restart() {
    error = null;
    invoke("update_install").catch((e: unknown) => (error = String(e)));
  }
</script>

<p class="version">{S.appName()} {version}</p>
{#if view?.available}
  {@const phase = view.phase}
  <div class="updates">
    <p role="status">{phaseText(phase)}</p>
    <div class="row">
      {#if phase.kind === "ready"}
        <button type="button" class="primary" onclick={restart}>{S.updateRestart()}</button>
      {/if}
      <button
        type="button"
        aria-disabled={checking(phase)}
        onclick={() => !checking(phase) && void invoke("update_check")}>{S.updateCheck()}</button
      >
      <label>
        <input
          type="checkbox"
          role="switch"
          checked={auto === true}
          disabled={auto === null}
          onchange={(event) => {
            error = null;
            void saved.change(event.currentTarget.checked);
          }}
        />
        {S.updateAuto()}
      </label>
    </div>
    {#if error !== null}
      <p class="error" role="alert">{error}</p>
    {/if}
  </div>
{/if}
<details class="news" open={unseen}>
  <summary>{S.updateNews()}</summary>
  {#each CHANGES as changes (changes.version)}
    <p class="when">{S.appName()} {changes.version}</p>
    <ul>
      {#each changes.lines as line (line)}
        <li>{line()}</li>
      {/each}
    </ul>
  {/each}
</details>

<style>
  .version {
    margin: 0 0 16px;
    color: var(--delia-muted);
    user-select: text;
  }
  .updates {
    margin: -8px 0 16px;
  }
  .updates p {
    margin: 0 0 8px;
  }
  /* Kept in the accessibility tree while empty, so what it says next is announced. */
  .updates p:empty {
    margin: 0;
  }
  .news {
    margin: -8px 0 16px;
  }
  .news summary {
    width: fit-content;
    cursor: pointer;
  }
  .news .when {
    margin: 12px 0 4px;
    font-weight: 600;
  }
  .news ul {
    margin: 0;
    padding-left: 20px;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
  }
</style>
