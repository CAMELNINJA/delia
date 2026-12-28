<script lang="ts">
  // Setup R13: why calls are not offered or recorded automatically: a check still runs, or none is left that can pass.
  import { invoke } from "@tauri-apps/api/core";
  import { captureChecksPending } from "../lib/setup.ts";
  import type { CaptureChecks, StepView } from "../lib/setup.ts";
  import { S } from "../lib/strings.ts";

  let { steps }: { steps: StepView[] } = $props();

  let told = $state<CaptureChecks | null>(null);
  const shown = $derived(told ?? (captureChecksPending(steps) ? "waiting" : "ready"));

  // The shell also knows the computer's sound switch and a microphone just chosen, which the steps do not say.
  $effect(() => {
    void steps;
    let late = false;
    void invoke<CaptureChecks>("setup_capture").then((answer) => {
      if (!late) {
        told = answer;
      }
    });
    return () => {
      late = true;
    };
  });
</script>

{#if shown === "waiting"}
  <p>{S.welcomeCaptureWait()}</p>
{:else if shown === "blocked" && steps.length > 0}
  <p>{S.setupCaptureBlocked()}</p>
{/if}

<style>
  p {
    margin: 0 0 16px;
    color: var(--delia-muted);
  }
</style>
