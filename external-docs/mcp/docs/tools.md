---
title: "All tools"
description: "Every Stately MCP tool, what it does, what it needs, and an example."
sourcePath: "packages/mcp/docs/tools.md"
sourceUrl: "https://github.com/statelyai/docs/blob/main/external-docs/mcp/docs/tools.md"
---

You don't need to call these tools yourself. Ask your agent in plain words and
it picks the right one. Each tool below has an example of what to ask, and the
input that the agent sends.

**Pro** marks tools that need a [Pro plan](/docs/studio-pro-plan). **Hosted**
tools need the hosted server or, where noted, local storage. **Local** tools
work only when the server runs on your computer.

| I want to                      | Tools                                                                                                                                                                                                                                    |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| See a flow                     | [`visualize_machine`](#visualize_machine), [`visualize_machines`](#visualize_machines), [`visualize_mermaid`](#visualize_mermaid), [`visualize_sequence`](#visualize_sequence), [`export_machine_image`](#export_machine_image)           |
| Find mistakes                  | [`check_machine`](#check_machine), [`validate_machine`](#validate_machine)                                                                                                                                                                |
| Try it out                     | [`simulate_machine`](#simulate_machine), [`generate_graph_paths`](#generate_graph_paths), [`replay_session`](#replay_session), [`read_live_inspection`](#read_live_inspection)                                                            |
| Compare and change             | [`visualize_machine_diff`](#visualize_machine_diff), [`diff_machines`](#diff_machines), [`apply_machine_patches`](#apply_machine_patches), [`review_machine_implementation`](#review_machine_implementation)                             |
| Convert                        | [`convert_machine`](#convert_machine), [`extract_machines_from_code`](#extract_machines_from_code)                                                                                                                                        |
| Save flows and approve changes | [`save_stately_models`](#save_stately_models), [`open_stately_editor`](#open_stately_editor), [`propose_stately_change`](#propose_stately_change), and [more](#save-flows-and-approve-changes)                                              |
| Manage projects                | [`list_stately_projects`](#list_stately_projects), [`create_stately_project`](#create_stately_project), and [more](#projects-and-saved-machines)                                                                                          |

## Machine input

Most tools take a machine in one of two ways. Pass a config directly:

```json
{ "machine": { "id": "checkout", "initial": "cart", "states": { "cart": {} } } }
```

Or pass a source with its format:

```json
{ "source": { "format": "mermaid", "content": "stateDiagram-v2\n  cart --> paid" } }
```

Formats are `xstate` (TypeScript or JavaScript source, or a config), `json`,
`scxml`, `mermaid`, `d2`, and `xgraph` (Stately's own graph format).
`validate_machine` also takes `yaml`.

The examples on this page use this checkout flow, shortened to `…` in most
calls:

```json
{
  "id": "checkout",
  "initial": "cart",
  "states": {
    "cart": { "on": { "CHECKOUT": { "target": "payment", "guard": "cartHasItems" } } },
    "payment": {
      "on": {
        "PAYMENT_ACCEPTED": { "target": "paid" },
        "PAYMENT_DECLINED": { "target": "failed" }
      }
    },
    "failed": { "on": { "RETRY": { "target": "payment" } } },
    "paid": { "type": "final" }
  }
}
```

## See a flow

### `visualize_machine`

Draws one machine as an interactive diagram, without saving it. Clients that
show MCP Apps display it in the chat. Others get a picture and a link.

> Draw this machine.

```json
{ "source": { "format": "xstate", "content": "…" } }
```

![An interactive checkout diagram in a chat](./_assets/packages/mcp/docs/images/chat-visualize.png)

To walk through a scenario, send the events in order. The diagram opens at the
first step, and you play it from there:

```json
{
  "machine": { "id": "checkout", "…": "…" },
  "session": {
    "simulation": {
      "events": [{ "type": "CHECKOUT" }, { "type": "PAYMENT_DECLINED" }, { "type": "RETRY" }]
    }
  }
}
```

![The checkout diagram with playback controls for a failed payment and a retry](./_assets/packages/mcp/docs/images/chat-simulate.png)

Pass `"presentation": "unicode"` for a diagram drawn with text characters.

### `visualize_machines`

Draws up to 20 machines together, with one place to switch between them.
Nothing is saved to your account.

> Show me the checkout and refund flows together.

```json
{
  "models": [
    { "machineId": "checkout", "name": "Checkout", "source": { "format": "json", "content": "…" } },
    { "machineId": "refund", "name": "Refund", "source": { "format": "json", "content": "…" } }
  ]
}
```

![Checkout and refund flows in one workspace](./_assets/packages/mcp/docs/images/chat-machines.png)

### `read_visualization_workspace`

Reopens the result of `visualize_machines` with the `workspaceId` it returned.
Hosted results last one hour.

> Show me those two flows again.

```json
{ "workspaceId": "e2316efb-0b6f-429b-b825-d001093586f0" }
```

### `visualize_mermaid`

Shows a Mermaid flowchart or state diagram in Stately, with a link to edit it.

> Show this flowchart in Stately.

```json
{ "text": "flowchart LR\n  A[Order placed] --> B{In stock?}\n  B -->|Yes| C[Pack order]" }
```

![A Mermaid flowchart shown as an interactive Stately diagram](./_assets/packages/mcp/docs/images/chat-mermaid.png)

### `visualize_sequence`

Draws a sequence diagram from Mermaid `sequenceDiagram` text. You can add times
(`@1.2s A ->> B: label`) and JSON payloads after a message.

> Draw how the browser, our API, and Stripe talk during checkout.

```json
{
  "text": "sequenceDiagram\nBrowser ->> API: POST /checkout\nAPI ->> Stripe: Create payment\nStripe -->> API: Declined\nAPI -->> Browser: 402 Payment failed"
}
```

![A sequence diagram of the browser, API, and Stripe](./_assets/packages/mcp/docs/images/sequence-image.png)

### `export_machine_image`

Returns a PNG or SVG of a machine, for a document or a pull request.

> Give me a left-to-right PNG of the checkout flow.

```json
{ "source": { "format": "json", "content": "…" }, "imageFormat": "png", "direction": "right" }
```

![The exported checkout diagram](./_assets/packages/mcp/docs/images/export-image.png)

### `visualize_stately_machine`

Draws a machine that is saved in your Stately account. **Hosted.**

> Show me the saved checkout machine.

```json
{ "machineId": "<machine id>" }
```

### `manage_view_link`

Makes a **View in Stately** link private or public, or deletes it. You can only
change links you created. Private links need Pro. Links expire after 30 days.
**Hosted.**

> Delete that diagram link.

```json
{ "link": "https://editor.stately.ai/viz/s/<id>", "action": "delete" }
```

`action` is `delete`, `make_private`, or `make_public`.

## Find mistakes

### `check_machine`

Explores every state the machine can reach. Without rules, it reports dead ends
and states that nothing leads to.

> Can a shopper get stuck in this flow?

```json
{ "machine": { "id": "checkout", "…": "…" } }
```

With the `RETRY` event taken out of the checkout machine above, it answers:

```text
Structure: 1 problem (no rules were given; pass rules to check behavior).
- State "failed" is a dead end: no event leaves it and it is not a final state.
  Add the missing transition (retry, cancel, reset) or mark it type: 'final' if
  the flow is meant to end there.
```

Add rules to check that something always or never happens:

> Check that a shopper can reach "paid" and never gets stuck.

```json
{
  "machine": { "id": "checkout", "…": "…" },
  "rules": {
    "rules": [
      { "id": "CanBePaid", "kind": "reachable", "then": "in('paid')" },
      { "id": "NeverStuck", "kind": "no-dead-ends" }
    ]
  }
}
```

Rule kinds are `never`, `initially`, `eventually`, `eventually-always`,
`leads-to`, `no-dead-ends`, and `reachable`. A broken rule comes with the exact
steps that break it.

A rule that depends on a guard with no known result, such as `cartHasItems`
above, comes back as `not-checked`. The structural check still works. The
result describes the diagram, not your running app.

### `validate_machine`

Checks that a machine is written correctly: its syntax, its targets, and its
initial states. It doesn't run the machine.

> Is this machine config valid?

```json
{ "source": { "format": "json", "content": { "id": "checkout", "initial": "crat", "states": { "cart": {} } } } }
```

```json
{
  "ok": false,
  "issues": [{ "level": "error", "message": "Initial state \"crat\" is not a child of \"checkout\"." }]
}
```

## Try it out

### `simulate_machine`

Sends events to a machine and returns the state after each one. **Pro.**

> What happens if a payment is declined and the shopper retries?

```json
{
  "source": { "format": "xstate", "content": "…" },
  "events": [{ "type": "CHECKOUT" }, { "type": "PAYMENT_DECLINED" }, { "type": "RETRY" }]
}
```

The result lists `cart`, `payment`, `failed`, and `payment`, with the context at
each step. XState source runs in an isolated sandbox, so send the complete file
with its imports. A JSON config can't contain guard code: a config that names a
guard fails with `Guard 'cartHasItems' is not implemented`. Send XState source
instead.

### `generate_graph_paths`

Lists the ways through a machine, for example to plan tests. **Pro.**

> List every shortest path through checkout, so we can write a test for each.

```json
{ "source": { "format": "xstate", "content": "…" }, "kind": "shortest", "max": 10 }
```

```text
cart
payment  via CHECKOUT [cartHasItems]
paid     via CHECKOUT [cartHasItems] → PAYMENT_ACCEPTED
failed   via CHECKOUT [cartHasItems] → PAYMENT_DECLINED
```

Use `"kind": "simple"` for every path that doesn't repeat a state. When the
result has a `nextCursor`, send it as `cursor` to get the next page.

### `replay_session`

Runs a recorded session against a machine and reports the first step where they
disagree. Use it to find out why production didn't do what the diagram says.
**Pro.**

> Does this recorded session match our checkout machine?

```json
{
  "source": { "format": "xstate", "content": "…" },
  "session": {
    "format": "stately-session",
    "version": 1,
    "producer": { "name": "shop" },
    "actors": { "checkout": { "name": "Checkout", "kind": "machine" } },
    "items": [
      {
        "seq": 0,
        "actor": "checkout",
        "event": { "type": "CHECKOUT" },
        "snapshot": { "value": "payment", "status": "active" }
      }
    ]
  }
}
```

`verification.status` is `match`, `diverged` with the step and the two values,
or `unverified` when the session has nothing to compare.

### `read_live_inspection`

Reads a running app that sends its state to the Stately inspector, and lists its
actors, current states, and recent transitions. **Hosted.**

Run `npx statelyai inspect` in your app's folder to connect it, then
`npx statelyai inspect link` for a link. Each link works once.

> Here is the inspection link. What is my app doing right now?

```json
{ "link": "<inspection link>", "listenSeconds": 5 }
```

## Compare and change

### `visualize_machine_diff`

Draws two versions side by side. Added parts are green, removed parts are red,
and changed parts are yellow.

> Show me what this branch changes in the checkout flow.

```json
{
  "before": { "format": "json", "content": "…" },
  "after": { "format": "json", "content": "…" },
  "beforeLabel": "Today",
  "afterLabel": "Proposed",
  "title": "Cancel the order after three failed payments"
}
```

```text
Cancel the order after three failed payments: Today vs Proposed. 2 changes.
- State "cancelled" added
- Transition "payment → cancelled on PAYMENT_DECLINED" added
```

![Before and after diagrams with the added state in green](./_assets/packages/mcp/docs/images/diff-image.png)

In a chat that shows interactive views, both diagrams open side by side. The
button at the bottom right switches the view, swaps the sides and copies the
changes.

![The comparison in a chat, with the added state in green](./_assets/packages/mcp/docs/images/chat-diff.png)

### `diff_machines`

Returns the same comparison as data, for scripts and agents.

> List what changed between these two machines.

```json
{
  "base": { "format": "json", "content": "…" },
  "compare": { "format": "json", "content": "…" },
  "includePatches": true
}
```

With `includePatches`, the result has a `patches` list that you can send to
`apply_machine_patches`.

### `apply_machine_patches`

Applies a list of edits to a machine and returns the new version. It doesn't
change your files.

> Add a cancelled state to this machine, and let a failed payment be cancelled.

```json
{
  "source": { "format": "xstate", "content": "…" },
  "patches": [
    { "op": "createState", "parentId": "checkout", "id": "checkout.cancelled", "key": "cancelled", "type": "final" },
    {
      "op": "createTransition",
      "sourceId": "checkout.failed",
      "targetId": "checkout.cancelled",
      "eventType": "CANCEL"
    }
  ]
}
```

State IDs start with the machine ID, such as `checkout.failed`.

### `review_machine_implementation`

Compares finished code with the edits you agreed on. It lists what is missing
and what was added without being asked for, and returns a Markdown review with
both diagrams.

> Did you build exactly what we agreed?

```json
{
  "base": { "format": "xstate", "content": "<code before>" },
  "implementation": { "format": "xstate", "content": "<code after>" },
  "patches": [{ "op": "createState", "…": "…" }]
}
```

`ok` is `true` when the code matches. Writing the code for a guard or action
that the plan only names doesn't count as a difference. A delay that the
plan doesn't set does.

### `list_editor_actions`

Lists what the Stately editor can do without opening it, such as editing,
arranging, simulating, and exporting. Pass `names` to get the input each action
takes.

> What can you do in the Stately editor?

```json
{ "names": ["edit_graph", "control_simulation"] }
```

### `run_editor_actions`

Runs up to 50 editor actions in a row and returns the results. Nothing is saved.
To save the result, use [`edit_stately_model`](#edit_stately_model).

> Lay out this diagram and export it as Mermaid.

```json
{
  "source": { "format": "json", "content": "…" },
  "actions": [
    { "action": "layout_all", "input": {} },
    { "action": "export_source", "input": { "format": "mermaid" } }
  ]
}
```

## Convert

### `convert_machine`

Converts between XState, SCXML, Mermaid, D2, and Stately graphs. A JSON config
also works as input.

> Convert this machine to Mermaid.

```json
{ "source": { "format": "xstate", "content": "…" }, "to": "mermaid" }
```

```text
stateDiagram-v2
  [*] --> cart
  cart --> payment : CHECKOUT
  payment --> paid : PAYMENT_ACCEPTED
  payment --> failed : PAYMENT_DECLINED
  failed --> payment : RETRY
```

`to` is `xstate`, `scxml`, `mermaid`, `d2`, or `xgraph`. Read the `warnings` in
the result: they name details the target format can't hold, such as guards in
Mermaid.

### `extract_machines_from_code`

Finds the XState machines in JavaScript or TypeScript and returns their configs.
It doesn't run your code.

> Which machines are in this file?

```json
{ "code": "import { setup } from 'xstate'; …" }
```

### `list_machines`

Lists the files in your project that contain a machine. **Local.**

> Which state machines are in this repo?

```json
{ "glob": "src/**/*.ts" }
```

### `get_machine`

Reads one of those files. **Local.**

> Read the checkout machine.

```json
{ "path": "src/checkoutMachine.ts", "includeSourceText": true }
```

## Save flows and approve changes

These tools save to your Stately account. They also work with
[local storage](/docs/packages/mcp#keep-flows-in-your-repository), where they save files in your
project instead.

### `get_stately_flow_guidance`

Gives the agent its instructions for reading an app and drawing its flows. The
agent calls it before it saves anything.

> Draw the checkout flow in this app with Stately.

```json
{ "scope": "repository" }
```

Leave out `scope` for a single flow.

### `save_stately_models`

Saves up to 50 flows, with the source lines they come from, and returns one
link. It can also save the features, user stories, and requirements that the
flows belong to.

> Draw the checkout and refund flows in this app and save them.

```json
{
  "context": { "projectId": "<project id>", "workingDirectory": "corner-shop" },
  "machines": [{ "name": "Checkout", "source": { "format": "json", "content": "…" } }],
  "features": [
    {
      "name": "Pay for an order",
      "summary": "A shopper pays for the items in the cart.",
      "evidence": [{ "source": "src/payment.ts:14-46", "status": "observed" }]
    }
  ]
}
```

A flow's sources go on its states and transitions, as
`"meta": { "evidence": [{ "source": "src/cart.ts:12-28", "status": "observed" }] }`.
Without a `projectId`, the flows go to a project named after your repository.

To update a flow after a code change, send its `machineId` and `expectedRevision`
again. To confirm that code matches an approved proposal, also send
`proposalVersionId`. Updating a saved flow needs Pro.

### `create_stately_model`

An older tool that saves one flow. Use `save_stately_models` instead.

```json
{ "name": "Checkout", "graph": { "…": "…" } }
```

### `open_stately_editor`

Opens saved flows in the Stately editor, in the chat or as a link.

> Open the checkout flow in the editor.

```json
{ "machineId": "<machine id>" }
```

![The Stately editor in a chat](./_assets/packages/mcp/docs/images/chat-editor.png)

Pass `machineIds` to open several, or nothing to browse all your projects.

### `read_stately_model`

Reads a saved flow without opening the editor.

> What does our saved checkout flow do after a declined payment?

```json
{ "machineId": "<machine id>" }
```

### `edit_stately_model`

Changes a saved flow directly. Pass `edits`, or `actions` from
[`list_editor_actions`](#list_editor_actions). **Pro.**

> Color the failed state red in the saved checkout flow.

```json
{
  "machineId": "<machine id>",
  "expectedRevision": "<revision from read_stately_model>",
  "edits": [{ "op": "updateState", "stateId": "checkout.failed", "color": "red" }]
}
```

If someone else changed the flow first, nothing is saved, and the agent reads it
again.

### `propose_stately_change`

Saves a change as a proposal and leaves the flow and your code as they are.
**Pro.**

> When a payment fails three times, cancel the order. Save it as a proposal.

```json
{
  "machineId": "<machine id>",
  "revision": "<revision>",
  "graph": { "…": "…" },
  "intent": "Cancel the order after three failed payments"
}
```

```text
Proposed change "Cancel the order after three failed payments" (not implemented):
- Added state cancelled
- Added transition payment --PAYMENT_DECLINED--> cancelled
```

### `list_stately_pending_proposals`

Lists proposals that nobody has built yet.

> Apply my proposal.

```json
{ "projectId": "<project id>" }
```

### `get_stately_proposal`

Reads one proposal with the version it changes, so the agent can build it.
**Pro.**

> Build the checkout proposal.

```json
{ "machineId": "<machine id>", "versionId": "<version id>" }
```

### `check_stately_proposal_source`

Tells the agent whether your files changed since the flow was drawn. The agent
sends file hashes, never the files. **Pro.**

> Is that proposal still up to date with the code?

```json
{
  "machineId": "<machine id>",
  "versionId": "<version id>",
  "currentFiles": [{ "path": "src/payment.ts", "sha256": "<hash>" }],
  "workingDirectory": "corner-shop"
}
```

### `save_stately_check_result`

Saves the graph that `check_machine` returned, so the result shows in the
editor's **Checks** panel.

> Save that check so the team can see it.

```json
{ "name": "Checkout check", "graph": { "…": "…" }, "context": { "projectId": "<project id>" } }
```

### `get_stately_check_result`

Reads a saved check and says whether the flow changed since.

> Is our last checkout check still valid?

```json
{ "machineId": "<machine id>" }
```

### `get_stately_spec`

Reads your project's features, user stories, and requirements.

> Export the checkout feature as Gherkin.

```json
{ "projectId": "<project id>", "format": "gherkin", "query": "checkout" }
```

`format` is `markdown`, `gherkin`, or `json`.

### `get_stately_behavior_record`

Reads behavior records from an earlier version of Stately. New records can't be
created, so most projects have none.

> Show the old behavior records for checkout.

```json
{ "machineId": "<machine id>" }
```

### `reply_stately_comment`

Lets the agent answer a comment that you sent to the chat from the editor.
Available where comments are turned on for your account.

> Reply to that comment.

```json
{
  "machineId": "<machine id>",
  "threadId": "<thread id>",
  "input": { "text": "Fixed in the new proposal.", "…": "…" }
}
```

## Add screenshots of your app

An agent that can use a browser can walk through your running app and attach a
screenshot to each state. **Pro.**

> Open our shop on localhost, go through checkout, and add a screenshot to each
> state.

### `request_stately_capture_upload`

Returns one-time addresses to upload image files to. **Hosted.**

```json
{ "machineId": "<machine id>", "count": 4 }
```

### `upload_stately_capture_asset`

Stores the images privately: PNG, JPEG, or WebP, up to 512 KiB each. The project
also gets a machine named **Capture assets**, which holds them.

```json
{ "machineId": "<machine id>", "uploadId": "<upload id>" }
```

### `save_stately_capture_run`

Records which states and transitions the agent saw, with their screenshots.

```json
{
  "machineId": "<machine id>",
  "revision": "<revision>",
  "run": {
    "id": "run-1",
    "modelRevision": "<behaviorRevision from read_stately_model>",
    "startedAt": "2026-12-30T10:00:00Z",
    "completedAt": "2026-12-30T10:02:00Z",
    "status": "completed",
    "scenario": "Pay for an order",
    "appUrl": "http://localhost:3000",
    "viewport": { "width": 1280, "height": 800 },
    "plannedEdgeIds": ["<transition id>"],
    "executedEdgeIds": ["<transition id>"],
    "results": [
      {
        "entityId": "checkout.payment",
        "assertion": "Shows the payment form",
        "capturedAt": "2026-12-30T10:01:00Z",
        "outcome": "observed",
        "assetRef": { "…": "…" }
      }
    ]
  }
}
```

## Projects and saved machines

These tools manage your Stately account. All of them are **Hosted**.

### `list_stately_projects`

Lists your projects, newest first, 25 at a time. Search with `query`, and use
`limit` (up to 100) and `offset` for more.

> Find my shop projects in Stately.

```json
{ "query": "shop", "limit": 10 }
```

### `get_stately_project`

Reads one project.

> What is in the Corner shop project?

```json
{ "projectId": "<project id>" }
```

### `list_stately_project_machines`

Lists the machines in a project.

> List the machines in the Corner shop project.

```json
{ "projectId": "<project id>" }
```

### `create_stately_project`

Creates an empty project. Projects are private unless you say otherwise. Private
and unlisted projects need Pro. Anyone can find and view a public project.

> Create a public Stately project called Corner shop.

```json
{ "name": "Corner shop", "visibility": "public" }
```

### `update_stately_project`

Renames a project, or changes its description or who can see it.

> Rename the project to Corner shop web.

```json
{ "projectId": "<project id>", "name": "Corner shop web" }
```

### `delete_stately_project`

Deletes a project and every machine in it. The name must match the project's
current name.

> Delete the Corner shop web project.

```json
{ "projectId": "<project id>", "name": "Corner shop web" }
```

### `get_stately_machine`

Reads a saved machine and its definition.

> Get the saved checkout machine.

```json
{ "machineId": "<machine id>" }
```

### `update_stately_machine`

Renames a machine or moves it to another project. Send `name` or `projectId`,
not both.

> Move the checkout machine to the Payments project.

```json
{ "machineId": "<machine id>", "projectId": "<project id>" }
```

### `duplicate_stately_machine`

Copies a machine within its project.

> Make a copy of the checkout machine so I can experiment.

```json
{ "machineId": "<machine id>" }
```

### `delete_stately_machine`

Deletes a machine. The name must match the machine's current name.

> Delete the checkout copy.

```json
{ "machineId": "<machine id>", "name": "Checkout copy" }
```

## Send feedback

### `send_feedback`

Sends a message to the Stately team. **Hosted.**

> Tell Stately that the exported image cuts off our longest label.

```json
{ "tool": "export_machine_image", "category": "bug", "message": "The longest label is cut off." }
```
