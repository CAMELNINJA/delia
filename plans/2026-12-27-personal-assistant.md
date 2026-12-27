# Personal assistant direction

Proposed evolution of Delia from a private meeting notetaker towards personal
assistance. This plan is not an implemented assistant, sharing service, account
system or authorization mechanism. Existing native recording, Markdown export,
local note storage and the explicit network choices in
[privacy](../docs/architecture/privacy.md) remain unchanged.

## Product boundary

Keep Delia responsible for capturing and understanding explicitly chosen
conversations, preparing useful drafts and helping its user recall what happened.
A separate consumer can retain selected evidence or publish an approved artifact.
Neither needs raw audio or the entire local note store. Keep these integrations
optional; Delia works without either. Do not duplicate a remote memory database,
shared artifact registry, identity provider or agent execution service in Delia.

```mermaid
flowchart LR
    A[Local audio and imported files] --> B[On-device ASR and local notes]
    B --> C[Local model by default]
    B --> D[Developer local preview]
    C -. proposed scoped draft input .-> D
    D --> E[New local handoff file]
    E -. proposed reviewed transfer .-> F[Independent memory consumer]
    E -. proposed reviewed transfer .-> G[Independent artifact consumer]
    D -. proposed reviewed assistant request .-> H[Chosen remote model]
    I[Future opt-in message or email source] -. separate connector review .-> B
```

Solid arrows describe the current local path in native apps or the existing
development helper. Native context preview is proposed, not shipped; dashed arrows are proposed separate capabilities, not shipped
transfer or ingestion. External model requests already exist for chosen engines;
the additional scoped review shown here applies to future assistant workflows,
not a claim of changed current summary behavior.

Today ASR is local, but choosing an external summary engine may send transcript
and note content to that engine when automatic summaries are enabled for newly
ready notes or when the user requests a summary. A connected local MCP client
can independently send data to its own provider. Consult the current privacy
guide for each exact trigger and data field; local capture is not a guarantee of
offline processing. These existing paths retain their current behavior.

## Keep contexts distinct

A context is a user-chosen local grouping, not a security grant. Start with
personal, family, work, project and product as useful examples, not hard-coded
hierarchy or globally unique identifiers. A project can belong to an organization
or to a person. Separate independent human principals and service agents:
membership in a family does not imply access to a partner's notes, and a work
project does not imply access to all employee conversations. A service agent
receives only the items and operations explicitly approved for that principal.

Before a future multi-user implementation, define authorization and storage
boundaries, test denied reads/writes/search/model inputs and prove that labels
alone cannot grant access. Use existing OS-local access controls on the current
single-user application. Context switches must clear a future assistant's working
selection and not carry prior conversation text, cached results, credentials or
model inputs across boundaries. The destination's membership, retention and
allowed uses are reviewed independently; never infer them from source membership.
Recipient and workspace permission do not authorize the model processor, host,
or downstream subprocessor. Treat selection, recipient authorization and
processor authorization as separate required decisions. A consumer or MCP
client that controls its own model requests must enforce the processor boundary
itself; Delia cannot certify or prevent independent downstream egress.

## Model and channel roadmap

| Phase | Proposed scope | Required evidence before claiming completion |
|---|---|---|
| 0: current baseline | Local recording and ASR, native notes, existing local/default and explicitly chosen external model engines, local Markdown and developer handoff | Existing platform and shared fixtures; no new assistant or consumer implied |
| 1: context review | Local selection of notes and source excerpts for drafting and recall; clear source, context and model-route preview | Native UI tests on each supported platform, no unapproved network call, unchanged existing exports, source labels distinct from model inference |
| 2: scoped assistant | Choose local model or explicit remote destination per assistant use; no silent fallback to a remote model or change of provider; review bytes and purpose before remote requests | Synthetic local and mocked remote route tests, unavailable local model fails closed, cancellation leaves no output or transfer |
| 3: selected exchange | Native preview and local save of a selected portable representation; separate reviewed transfer to an independent consumer only when an adapter is approved | Exact bytes, selected fields, recipient and destination authorization, revisions and disclosure tested; receiving application tests and explicit receipt required |
| 4: optional channels | Independently opt-in read-only email/message inputs, selected accounts and folders, narrowly scoped retrieval, drafts for human review | Connector-specific authorization and revocation tests, no auto-send, cross-account attribution, no background ingestion absent separate approval |
| 5: lifecycle | Scoped retention and backup/restore, correction and withdrawal propagation to approved consumers, independent human and service principals | Restore and denial tests plus real-platform qualification; no claim of recall for downloaded copies |

Do not add a scheduler, remote connector, background reader or message sender
just to satisfy this plan. Each channel needs separately reviewed data types,
destination, retention, consent and permission controls. Meeting consent and
recording rules still apply. Avoid automatic cross-channel identity matching.

## Portable evidence and independent recipients

Use the [portable note handoff](2026-12-24-portable-note-handoff.md) plan and
current developer CLI as the starting point. The existing JSON v1 format is a
partial local projection with explicit omissions, exact selected line ids and
timestamps, optional original identity/digest and a new artifact id. It has no
global scope namespace, destination identity or permission envelope. Do not add
such fields to v1 or manufacture missing metadata. Any future interoperable
context/recipient contract needs a separately versioned specification and native
consumer validation.

For each proposed transfer, review the actual source selection, exact
representation, intended recipient and destination. The author retains the
original; consumers receive separate selected artifacts, not inherited rights.
Record source item and revision identity when available and allowed, exact-byte
digest and media type, observation time, selection/withheld/unavailable status.
An opaque scope namespace is not an ACL; a digest is not a signature or proof
of accuracy. Preserve distinctions among observed text, user notes, generated
summaries, corrections and consumer-derived material. Do not infer identity from
speaker labels. A new consumer fork has distinct identity and parent revision;
it must not overwrite the original.

A source correction can mark previously exported evidence stale without rewriting
historical bytes. A mandatory withdrawal suspends future release/access where the
system controls it until affected material and derived results are reviewed.
An offline or downloaded copy cannot be recalled by Delia. Require separate
local retention rules and verified restore; a projection or digest alone is not
a backup. Audit records must not repeat withheld text or disclose inaccessible
source identity. A recipient cannot restore source audio, sidecars or omitted
text from the handoff.

## Acceptance and current limits

The current developer CLI remains local-only, JSON-only and partial. Its
synthetic native fixtures cover independent selections of the same saved note,
withheld repeated text, separate artifact identities, optional origin, exact
payload bytes, cancellation and no-clobber. They do not prove multi-user
authorization, destination review, model routing, transfer, native UI integration,
fork import, withdrawal or restore. The following tests are required for future
implementation, not implemented gates:

- Two principals and one service agent with independent personal, family and work
  permissions: denied search, retrieval, model input, export and consumer import
  must not disclose other context; local selection is not permission.
- A project transfer to two separately approved recipients with different
  selections preserves the source, produces distinct identities and receipts,
  withholds repeated derived material, and rejects stale or changed review bytes.
- A synthetic note contains distinct personal, family and work markers. Select
  only the work line for an allowed recipient. A prohibited remote model
  processor or host must be denied before a request is issued, even when the
  recipient is authorized. An approved local/in-process test stub sees only
  the selected bytes. Changing the processor after preview invalidates the
  review and requires a new approval. No silent remote fallback. This is a
  future adapter/consumer acceptance case, not a claim about today's CLI.
- An unavailable local model, changed destination, revoked connector or expired
  approval cannot cause fallback, upload, send or new access.
- A corrected source preserves history and identifies stale derivatives; withdrawal
  suspends future managed disclosure, and the system reports the limit for
  already downloaded files. A verified backup restore preserves only the
  authorized context while omissions remain explicit.

Keep phase 0 behavior and current privacy guarantees intact. Each new phase
requires focused synthetic checks, platform-specific review, and explicit
approval before any new external processing or permissions.
