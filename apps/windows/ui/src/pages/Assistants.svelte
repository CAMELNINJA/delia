<script lang="ts">
  import { onMount } from "svelte";
  import McpServer from "../components/McpServer.svelte";
  import { S } from "../lib/strings.ts";

  let heading: HTMLHeadingElement;
  onMount(() => heading.focus({ preventScroll: true }));
</script>

<div class="assistants">
  <h1 bind:this={heading} tabindex="-1">{S.mcpOpenAssistants()}</h1>
  <p>{S.mcpAssistantsIntro()}</p>
  <p>{S.mcpSeparateSummaryEngine()}</p>
  <div class="card"><McpServer /></div>
</div>

<style>
  .assistants {
    max-width: 860px;
  }
  .card {
    padding: 12px 16px;
    border: 1px solid var(--stroke-card);
    border-radius: var(--radius-control);
    background: var(--fill-card);
  }
  .card :global(h2) {
    margin-top: 0;
  }
</style>
