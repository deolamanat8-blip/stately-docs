---
title: "Stately MCP"
description: "Draw, check, change, and simulate the flows in your app from Claude Code, Codex, Cursor, and other agents."
sourcePath: "packages/mcp/docs/index.md"
sourceUrl: "https://github.com/statelyai/docs/blob/main/external-docs/mcp/docs/index.md"
---

Stately MCP lets your coding agent draw the flows in your app, check them for
dead ends, and show you a change before it writes code. It works in Claude Code,
Codex, Cursor, VS Code, ChatGPT, and any other client that supports MCP. Your
app doesn't need to use XState.

![A chat where the agent shows a checkout flow as an interactive Stately diagram](./_assets/packages/mcp/docs/images/chat-visualize.png)

## Connect



Every setup uses the same address, `https://mcp.stately.ai/mcp`, and ends with a
Stately sign-in in your browser.

### Claude Code

```bash
claude mcp add --transport http stately https://mcp.stately.ai/mcp
```

Open Claude Code, run `/mcp`, and sign in to `stately`.

### Codex

```bash
codex mcp add stately --url https://mcp.stately.ai/mcp
codex mcp login stately
```

### Cursor

Open **Cursor Settings → MCP → Add new global MCP server** and add:

```json
{
  "mcpServers": {
    "stately": {
      "url": "https://mcp.stately.ai/mcp"
    }
  }
}
```

Sign in when Cursor connects. To share the server with your team, put the same
configuration in `.cursor/mcp.json` in your project.

### VS Code with GitHub Copilot

Create `.vscode/mcp.json` in your project:

```json
{
  "servers": {
    "stately": {
      "type": "http",
      "url": "https://mcp.stately.ai/mcp"
    }
  }
}
```

Open the Command Palette, run **MCP: List Servers**, start `stately`, and sign in.

### Other clients

Add a remote server that uses the Streamable HTTP transport, with the address
`https://mcp.stately.ai/mcp`.

## Try it on your app

Open your agent in the project you want to see and ask in plain words. The
examples below follow one checkout flow from start to finish.

### 1. Draw a flow from your code

> Draw the checkout flow in this app with Stately.

The agent reads your source, saves the flow, and answers with a link and an
outline that cites your code:

```text
Open in Stately: https://editor.stately.ai/mcp/app?machines=<id>

## Checkout
4 states, 4 transitions · 8/8 cited

1. **Cart** (start)
   - Checkout → **Payment** · only when cart has items · `src/cart.ts:20-28`
2. **Payment**
   - Payment accepted → **Paid** · `src/payment.ts:31-38`
   - Payment declined → **Failed** · `src/payment.ts:40-44`
3. **Paid** (end)
4. **Failed**
   - Retry → **Payment** · `src/PaymentFailed.tsx:18`
```

The citations are the agent's own reading of your source. Check them before you
rely on the diagram.

### 2. Look for dead ends

> Can a shopper get stuck in this flow?

The agent runs [`check_machine`](/docs/packages/mcp/tools#check_machine). If the failed payment
screen had no way out, the answer would be:

```text
State "failed" is a dead end: no event leaves it and it is not a final state.
Add the missing transition (retry, cancel, reset) or mark it type: 'final' if
the flow is meant to end there.
```

### 3. See a change before any code

> When a payment fails three times, cancel the order. Show me the change before
> you write any code.

![Before and after diagrams of the checkout flow, with the new cancelled state in green](./_assets/packages/mcp/docs/images/diff-image.png)

On a Pro plan, the agent can also save the change as a proposal with its own
link, so you or a teammate can review it later. On the free plan, you get the
before and after picture.

### 4. Build it

> Looks right. Build it.

The agent changes your code. When you worked from a saved proposal, it first
checks that the source hasn't changed since the diagram was drawn. Afterward it
draws the flow again from the new code and tells you whether the result matches
what you approved.

## Work in the editor from the chat

Ask the agent to open a saved flow. Clients that show MCP Apps, such as ChatGPT
and Codex, open the Stately editor in the conversation. In clients that show
only text, such as Claude Code in the terminal, open the link in the answer.

> Open the checkout flow in the editor.

![The Stately editor open in a chat with the checkout flow](./_assets/packages/mcp/docs/images/chat-editor.png)

## Free and Pro

| What you can do                                                      | Free | Pro |
| -------------------------------------------------------------------- | ---- | --- |
| Draw flows, save new ones, and view them                             | Yes  | Yes |
| Check for dead ends and check rules                                  | Yes  | Yes |
| Before and after pictures, conversion, and image export              | Yes  | Yes |
| Play a flow in the diagram                                           | Yes  | Yes |
| Public projects                                                      | Yes  | Yes |
| Private and unlisted projects                                        | No   | Yes |
| Change saved flows and save proposals                                | No   | Yes |
| Run machine code: simulation, generated paths, and replayed sessions | No   | Yes |
| Save screenshots of your running app to a flow                       | No   | Yes |

See [plans](/docs/studio-pro-plan).

## Run it on your computer

`npx @statelyai/mcp` runs the server on your computer. Use it to keep flows in
your repository, or to connect to your own Stately deployment. It needs Node.js.

Sign in once with `npx statelyai login`, then add this to your client's MCP
configuration:

```json
{
  "mcpServers": {
    "stately": {
      "command": "npx",
      "args": ["-y", "@statelyai/mcp"]
    }
  }
}
```

You can set `STATELY_API_KEY` or `STATELY_ACCESS_TOKEN` instead of signing in.

Without a sign-in, the local server can still list and read machines in your
project, convert between formats, and draw diagrams. The other tools ask you to
run `npx statelyai login`.

To use your own Stately deployment, add its address to the same entry:

```json
"env": { "STATELY_API_BASE_URL": "https://stately.example.com/api" }
```

### Keep flows in your repository



To save flows and proposals as files in your project instead of your Stately
account, add `statelyai.json` to the project root:

```json
{ "storage": "local" }
```

You can also pass `--storage local` to the server. Flows are saved in
`.statelyai/`, so you can commit them and review them with the code. Links open
a viewer that runs on your computer, where a proposal shows the current and
proposed diagrams side by side.

Saving works without a sign-in. The list of what changed between two versions
needs one, because Stately's API compares them.

## Prompts

Clients that support MCP prompts also list these:

| Prompt           | What it does                                                                |
| ---------------- | --------------------------------------------------------------------------- |
| `understand_app` | Finds your app's features and main flows, for someone new to the project.   |
| `map_flows`      | Draws the flows in your project.                                            |
| `explain_repo`   | Draws an overview of the whole project and its main flows. Takes a `focus`. |
| `maintain_app`   | Updates the saved flows and features after a code change.                   |

## Next steps

- [All tools](/docs/packages/mcp/tools), with an example for each
- [Skills for coding agents](/docs/skills)
- [Connection and access problems](/docs/stately-studio/mcp-support)
